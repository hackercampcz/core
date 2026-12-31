import { getPayload } from "#lib/request.js";

/**
 * Public opt-out endpoint (HANDOVER-P1.md inc 3). The contract does not move:
 * getPayload (JSON or form) → { email, year } → 202. The PutItem to the
 * DynamoDB `optouts` table is replaced by an add through the API_CORE service
 * binding; the worker merges the email into that year's CampDO (Set union —
 * idempotent). The timestamp is deliberately dropped (D9: membership only).
 * The payload's `year` routes the CampDO, so an admin can target any camp
 * year.
 * @param {EventContext<Env>} context
 * @returns {Promise<Response>}
 */
export async function onRequestPost({ request, env }) {
  const data = await getPayload(request);
  const { email, year } = data;

  const res = await env.API_CORE.fetch("https://hc-api-core.internal/optouts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, year })
  });
  if (!res.ok) {
    return new Response(null, { status: res.status });
  }

  return new Response(null, { status: 202 });
}
