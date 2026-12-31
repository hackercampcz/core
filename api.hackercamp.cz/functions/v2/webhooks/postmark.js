/**
 * Postmark webhook forwarder (HANDOVER-P1.md inc 3). The token check and the
 * `{ status: "ok" }` ack do not move; the PutItem to the DynamoDB `postmark`
 * table is replaced by a forward through the API_CORE service binding — the
 * worker sends the verbatim payload to the POSTMARK_LOG stream and folds
 * SubscriptionChange events into the CampDO opt-out inline (replacing the
 * DynamoDB-trigger Lambda). Failures propagate so Postmark retries; the
 * stream is append-only and the opt-out is a Set, so re-deliveries are safe.
 * @param {EventContext<Env>} context
 * @returns {Promise<Response>}
 */
export async function onRequestPost({ request, env }) {
  const token = request.headers.get("Authorization").split(" ").at(-1);

  if (token !== env.postmark_webhook_token) {
    return new Response(null, { status: 401 });
  }

  const res = await env.API_CORE.fetch("https://hc-api-core.internal/webhooks/postmark", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: request.body
  });
  if (!res.ok) {
    return new Response(null, { status: res.status });
  }

  return Response.json({ status: "ok" });
}
