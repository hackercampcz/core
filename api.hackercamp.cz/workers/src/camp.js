/**
 * CampDO — one Durable Object per camp, the year is its id
 * (`idFromName(year)`, MIGRATION-DESIGN.md §2.1).
 *
 * P1 scope: the KV interface only — the year's opt-outs list, one entry
 * (§2.4, D9). SQLite storage backend from day one: the backend is immutable
 * per object and P2 adds SQL tables to this same object. The DO serializes
 * its requests, so the read–modify–write on the single entry cannot
 * interleave; the Set makes webhook re-deliveries idempotent.
 */
export class CampDO {
  /**
   * @param {DurableObjectState} state
   */
  constructor(state) {
    this.state = state;
  }

  /**
   * @param {Request} request
   * @returns {Promise<Response>}
   */
  async fetch(request) {
    const { pathname } = new URL(request.url);

    if (request.method === "POST" && pathname === "/optout") {
      const { email } = await request.json();
      if (!email) {
        return Response.json({ error: "email is required" }, { status: 400 });
      }
      const optouts = new Set(await this.state.storage.get("optouts"));
      optouts.add(email);
      await this.state.storage.put("optouts", Array.from(optouts));
      return Response.json({ status: "ok" });
    }

    if (request.method === "GET" && pathname === "/optouts") {
      const stored = await this.state.storage.get("optouts");
      return Response.json({ emails: stored === undefined ? [] : Array.from(stored) });
    }

    return new Response("Not found", { status: 404 });
  }
}
