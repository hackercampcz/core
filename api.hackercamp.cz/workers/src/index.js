/** @typedef {import("./env").Env} Env */

import { reportError } from "./rollbar.js";

export { CampDO } from "./camp.js";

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
