import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { MIGRATIONS } from "../src/schema.js";

const camp = year => env.CAMPS.get(env.CAMPS.idFromName(String(year)));
const getSchema = async year => (await camp(year).fetch("https://camp.internal/schema")).json();

const latest = MIGRATIONS[MIGRATIONS.length - 1].version;

describe("CampDO schema — versioned migration runner (P2 increment 1)", () => {
  it("applies the pending migrations on first access and reports the version", async () => {
    const schema = await getSchema("2091");
    expect(schema.version).toBe(latest);
  });

  it("is idempotent — re-running applies nothing new", async () => {
    const first = await getSchema("2090");
    const second = await getSchema("2090");
    expect(second.version).toBe(first.version);
    expect(second.objects).toEqual(first.objects);
  });

  it("keeps the migration list ordered and stable", () => {
    let previous = 0;
    for (const migration of MIGRATIONS) {
      expect(migration.version).toBeGreaterThan(previous);
      expect(migration.sql.trim().length).toBeGreaterThan(0);
      previous = migration.version;
    }
  });

  it("creates the design's tables, the GSI-replacement indexes and the FTS5 table", async () => {
    const { objects } = await getSchema("2089");
    const names = objects.map(object => object.name);
    // Tables (MIGRATION-DESIGN.md §2.1 + the FTS5 virtual table, D10).
    for (
      const table of [
        "schema_version",
        "registrations",
        "volunteer_registrations",
        "attendees",
        "search_index"
      ]
    ) {
      expect(names).toContain(table);
    }
    // GSI replacements: registrations-by-id → unique on id;
    // registrations-by-invoice-id → index (NOT unique — one Fakturoid invoice
    // can cover several registrations, the webhook loops the query results);
    // attendees-by-email → unique on (email, year).
    for (
      const index of [
        "registrations_id",
        "registrations_invoice_id",
        "attendees_email_year"
      ]
    ) {
      expect(names).toContain(index);
    }
    // The (year, email) invariant's DB-level half: one LIVE row per email
    // (trash generations coexist as deleted rows, D5), and trash rows unique
    // by (email, deleted) exactly as the old trash table keyed them.
    for (
      const index of [
        "registrations_email_live",
        "registrations_email_trashed",
        "volunteer_registrations_email_live",
        "volunteer_registrations_email_trashed"
      ]
    ) {
      expect(names).toContain(index);
    }
  });

  it("passes the FTS5 round-trip probe (module compiled into DO SQLite, D10)", async () => {
    const { fts5 } = await getSchema("2088");
    expect(fts5).toBe("ok");
  });

  it("leaves the KV opt-outs entry coexisting with the SQL schema", async () => {
    const target = camp("2087");
    const added = await target.fetch("https://camp.internal/optout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "coexist@example.com" })
    });
    expect(added.status).toBe(200);

    const schema = await getSchema("2087");
    expect(schema.version).toBe(latest);
    expect(schema.objects.map(object => object.name)).toContain("registrations");

    const { emails } = await (await target.fetch("https://camp.internal/optouts")).json();
    expect(emails).toContain("coexist@example.com");
  });
});
