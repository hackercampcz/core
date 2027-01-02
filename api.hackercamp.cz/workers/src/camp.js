import { applyMigrations } from "./schema.js";

/**
 * CampDO — one Durable Object per camp, the year is its id
 * (`idFromName(year)`, MIGRATION-DESIGN.md §2.1).
 *
 * P1 scope: the KV interface only — the year's opt-outs list, one entry
 * (§2.4, D9). P2 (HANDOVER-P2.md inc 1): the SQLite schema — registrations,
 * volunteer_registrations, attendees, the FTS5 search table (D10) — applied
 * by the versioned in-object migration runner (design §5: schemas are code),
 * lazily on first access and memoized. The DO serializes its requests, so
 * the read–modify–write on the single KV entry cannot interleave; the Set
 * makes webhook re-deliveries idempotent.
 */
export class CampDO {
  /**
   * @param {DurableObjectState} state
   */
  constructor(state) {
    this.state = state;
  }

  #schemaVersion;

  /**
   * Applies the pending schema migrations before any SQL access (design §5).
   * Idempotent: a re-run applies nothing new. A DO has no async start hook,
   * so "on object start" is the first request that touches the object; the
   * result is memoized for the object's lifetime.
   * @returns {number} the current schema version
   */
  #ensureSchema() {
    if (this.#schemaVersion === undefined) {
      this.#schemaVersion = applyMigrations(this.state.storage.sql);
    }
    return this.#schemaVersion;
  }

  /**
   * @param {Request} request
   * @returns {Promise<Response>}
   */
  async fetch(request) {
    const { pathname } = new URL(request.url);

    // Schema diagnostic (P2 inc 1): version, applied objects, and an FTS5
    // round-trip probe — binding-only, like every CampDO route. The probe
    // proves FTS5 is compiled into this DO's SQLite (D10) and that the index
    // table round-trips: insert a fixed-rowid canary, MATCH it, delete it —
    // net zero. The canary delete runs first too, so an interrupted probe
    // leaves nothing behind.
    if (request.method === "GET" && pathname === "/schema") {
      const version = this.#ensureSchema();
      const sql = this.state.storage.sql;
      const objects = sql
        .exec(
          `SELECT name, type FROM sqlite_master WHERE type IN ('table', 'index') AND name NOT LIKE 'sqlite_%' ORDER BY name`
        )
        .toArray();
      sql.exec(`DELETE FROM search_index WHERE rowid = -1`);
      sql.exec(
        `INSERT INTO search_index(rowid, kind, key, year, email, name, company) VALUES (-1, '__probe__', '__probe__', '0', 'fts5-probe@example.com', 'probe roundtrip', 'probe company')`
      );
      let fts5 = "ok";
      try {
        const hits = sql
          .exec(`SELECT count(*) AS n FROM search_index WHERE search_index MATCH 'probe'`)
          .toArray()[0].n;
        if (hits < 1) throw new Error("FTS5 probe: no match for the canary row");
      } finally {
        sql.exec(`DELETE FROM search_index WHERE rowid = -1`);
      }
      return Response.json({ version, objects, fts5 });
    }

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

    // Bulk merge for the import lane (HANDOVER-P1.md inc 2): one
    // read–modify–write per year instead of one request per email. The Set
    // union makes the import idempotent by key — re-running converges.
    if (request.method === "POST" && pathname === "/merge") {
      const { emails } = await request.json();
      if (!Array.isArray(emails) || emails.some(email => !email)) {
        return Response.json({ error: "emails must be a non-empty-string array" }, { status: 400 });
      }
      const stored = await this.state.storage.get("optouts");
      const optouts = new Set(stored ?? []);
      for (const email of emails) {
        optouts.add(email);
      }
      await this.state.storage.put("optouts", Array.from(optouts));
      return Response.json({ status: "ok", count: optouts.size });
    }

    return new Response("Not found", { status: 404 });
  }
}
