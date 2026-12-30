/**
 * Admin forwarder to hc-api-core (HANDOVER-P1.md inc 2). Role auth rides the
 * admin middleware (functions/v2/admin/_middleware.js → roleAuthorization
 * ("admin")); the worker itself has no public HTTP surface, so this is the
 * only way in. The method picks the operation:
 *
 *   POST /v2/admin/import/optouts        → import NDJSON { email, year }[]
 *   GET  /v2/admin/import/optouts?years= → reconcile report (per-year state)
 *
 * The import is idempotent by key (CampDO Set union), so re-running converges.
 * @param {EventContext<Env>} context
 * @returns {Promise<Response>}
 */
export async function onRequestPost({ request, env }) {
  return env.API_CORE.fetch("https://hc-api-core.internal/admin/import/optouts", {
    method: "POST",
    headers: { "content-type": request.headers.get("content-type") ?? "application/x-ndjson" },
    body: request.body
  });
}

export async function onRequestGet({ request, env }) {
  const { search } = new URL(request.url);
  return env.API_CORE.fetch(`https://hc-api-core.internal/admin/import/optouts/report${search}`);
}
