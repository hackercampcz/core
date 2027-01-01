/**
 * Admin forwarder to hc-api-core (HANDOVER-P1.md inc 4). Role auth rides the
 * admin middleware (functions/v2/admin/_middleware.js → roleAuthorization
 * ("admin")); the worker itself has no public HTTP surface, so this is the
 * only way in.
 *
 *   POST /v2/admin/import/postmark  → replay postmark NDJSON through the stream
 *
 * The request body is the export of the `postmark` table — one verbatim webhook
 * payload per line. The replay is exactly-once per invocation: the stream is
 * append-only and Iceberg does not dedupe, so a second run doubles rows. The
 * Basin SQL per-record-type reconcile is the safety net, not a resume.
 * @param {EventContext<Env>} context
 * @returns {Promise<Response>}
 */
export async function onRequestPost({ request, env }) {
  return env.API_CORE.fetch("https://hc-api-core.internal/admin/import/postmark", {
    method: "POST",
    headers: { "content-type": request.headers.get("content-type") ?? "application/x-ndjson" },
    body: request.body
  });
}
