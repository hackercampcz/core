/** @typedef {import("./env").Env} Env */

import { reportError } from "./rollbar.js";

export default {
  /**
   * @param {Request} request
   * @param {Env} env
   * @returns {Promise<Response>}
   */
  async fetch(request, env) {
    try {
      const { pathname } = new URL(request.url);
      if (pathname === "/healthz") {
        return Response.json({ status: "ok" });
      }
      return new Response("Not found", { status: 404 });
    } catch (err) {
      await reportError(env, err);
      return new Response("Internal error", { status: 500 });
    }
  }
};
