import { Rollbar } from "@triptech/cloudflare-worker-rollbar";

/**
 * Report an error to Rollbar. Never throws into the request path: without a
 * server token it logs a warning and returns; a failing report is logged.
 * @param {import("./env").Env} env
 * @param {unknown} err
 */
export async function reportError(env, err) {
  if (!env.ROLLBAR_SERVER_TOKEN) {
    console.warn("rollbar: ROLLBAR_SERVER_TOKEN not set, skipping report");
    return;
  }
  const rollbar = new Rollbar({
    accessToken: env.ROLLBAR_SERVER_TOKEN,
    environment: "production"
  });
  try {
    await rollbar.error(err instanceof Error ? err : new Error(String(err)));
  } catch (cause) {
    console.error("rollbar: report failed", cause);
  }
}
