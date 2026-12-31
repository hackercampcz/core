/** @typedef {import("./env").Env} Env */

import { reportError } from "./rollbar.js";

export { CampDO } from "./camp.js";

/**
 * Import opt-outs from an NDJSON body into the per-year CampDOs. Each line is
 * `{ email, year, timestamp? }`; the timestamp is dropped (D9: membership
 * only). Rows are grouped by year and merged into each CampDO's single KV
 * entry — the Set union makes the import idempotent by key, so re-running
 * converges instead of duplicating. Returns per-year `{ sent, stored }` counts
 * for the reconcile report.
 * @param {Request} request
 * @param {Env} env
 * @returns {Promise<Response>}
 */
async function importOptouts(request, env) {
  const text = await request.text();
  const byYear = new Map();
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      return Response.json({ error: `line ${i + 1}: invalid JSON` }, { status: 400 });
    }
    if (!row.email || row.year === undefined || row.year === null) {
      return Response.json({ error: `line ${i + 1}: email and year are required` }, { status: 400 });
    }
    const year = String(row.year);
    if (!byYear.has(year)) byYear.set(year, new Set());
    byYear.get(year).add(String(row.email));
  }

  const years = {};
  let total = 0;
  for (const [year, emails] of byYear) {
    const camp = env.CAMPS.get(env.CAMPS.idFromName(year));
    const res = await camp.fetch("https://camp.internal/merge", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ emails: Array.from(emails) })
    });
    const { count } = await res.json();
    years[year] = { sent: emails.size, stored: count };
    total += emails.size;
  }
  return Response.json({ total, years });
}

/**
 * Reconcile report: the current per-year opt-out state held in the CampDOs,
 * for the years given in `?years=`. The exported-vs-imported diff is computed
 * against the export NDJSON offline — the CampDO holds membership only (D9),
 * so this is the "imported" side of the reconcile.
 * @param {URL} url
 * @param {Env} env
 * @returns {Promise<Response>}
 */
async function reportOptouts(url, env) {
  const yearsParam = url.searchParams.get("years");
  if (!yearsParam) {
    return Response.json({ error: "years is required" }, { status: 400 });
  }
  const years = {};
  let total = 0;
  for (const year of yearsParam.split(",").map(y => y.trim()).filter(Boolean)) {
    const camp = env.CAMPS.get(env.CAMPS.idFromName(year));
    const { emails } = await (await camp.fetch("https://camp.internal/optouts")).json();
    years[year] = { count: emails.length, emails };
    total += emails.length;
  }
  return Response.json({ years, total });
}

/**
 * Postmark webhook forward (P1 inc 3). The Pages webhook function forwards
 * the verbatim payload here after its token check (the token stays
 * Pages-side). The worker is the only ingestion path into the POSTMARK_LOG
 * stream: the payload is sent as-is (webhook-verbatim schema), and a
 * SubscriptionChange also writes the opt-out inline to
 * CampDO(idFromName(env.year)) — replacing the DynamoDB-trigger Lambda.
 * Failures propagate to the outer catch (Rollbar + 500) so Postmark retries;
 * the stream is append-only and opt-outs are a Set, so re-deliveries are safe.
 * @param {Request} request
 * @param {Env} env
 * @returns {Promise<Response>}
 */
async function postmarkWebhook(request, env) {
  const payload = await request.json();
  await env.POSTMARK_LOG.send([payload]);
  if (payload.RecordType === "SubscriptionChange") {
    const camp = env.CAMPS.get(env.CAMPS.idFromName(env.year));
    const res = await camp.fetch("https://camp.internal/optout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: payload.Recipient })
    });
    if (!res.ok) {
      throw new Error(`opt-out write failed: ${res.status}`);
    }
  }
  return Response.json({ status: "ok" });
}

export default {
  /**
   * @param {Request} request
   * @param {Env} env
   * @returns {Promise<Response>}
   */
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const { pathname } = url;
      if (pathname === "/healthz") {
        return Response.json({ status: "ok" });
      }

      // Import lane (P1 inc 2): reachable only through the API_CORE service
      // binding from a role-authorized Pages admin function — the worker has
      // no public HTTP surface. NDJSON in, per-year CampDO merge out.
      if (pathname === "/admin/import/optouts" && request.method === "POST") {
        return importOptouts(request, env);
      }
      if (pathname === "/admin/import/optouts/report" && request.method === "GET") {
        return reportOptouts(url, env);
      }

      // Postmark webhook forward (P1 inc 3): the Pages webhook function
      // forwards the verbatim payload here after its token check. The worker
      // is the only ingestion path into the POSTMARK_LOG stream and writes
      // the SubscriptionChange opt-out inline.
      if (pathname === "/webhooks/postmark" && request.method === "POST") {
        // await so a stream-send or opt-out-write failure reaches the catch
        // below (Rollbar report + 500) instead of escaping the handler.
        return await postmarkWebhook(request, env);
      }

      // Opt-out routes (P1): reachable only through the API_CORE service
      // binding from Pages — the worker has no public HTTP surface.
      if (pathname === "/optouts") {
        if (request.method === "POST") {
          const { email, year } = await request.json();
          if (!email || !year) {
            return Response.json({ error: "email and year are required" }, { status: 400 });
          }
          const camp = env.CAMPS.get(env.CAMPS.idFromName(String(year)));
          return camp.fetch("https://camp.internal/optout", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ email })
          });
        }
        if (request.method === "GET") {
          const year = url.searchParams.get("year");
          if (!year) {
            return Response.json({ error: "year is required" }, { status: 400 });
          }
          const camp = env.CAMPS.get(env.CAMPS.idFromName(String(year)));
          return camp.fetch("https://camp.internal/optouts");
        }
      }

      return new Response("Not found", { status: 404 });
    } catch (err) {
      await reportError(env, err);
      return new Response("Internal error", { status: 500 });
    }
  }
};
