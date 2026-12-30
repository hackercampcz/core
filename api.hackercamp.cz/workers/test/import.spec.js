import { env, SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

const call = (path, init) => SELF.fetch(new Request(`https://api-core.test${path}`, init));

const importNdjson = text =>
  call("/admin/import/optouts", {
    method: "POST",
    headers: { "content-type": "application/x-ndjson" },
    body: text
  });

const report = years => call(`/admin/import/optouts/report?years=${years}`);

const rows = years => {
  const body = years.flatMap(([year, emails]) =>
    emails.map(email => JSON.stringify({ email, year, timestamp: "2026-01-01T00:00:00.000Z" }))
  );
  return `${body.join("\n")}\n`;
};

describe("opt-out import (P1 increment 2)", () => {
  it("groups NDJSON rows by year into the per-year CampDOs", async () => {
    const res = await importNdjson(rows([
      [2031, ["one@example.com", "two@example.com"]],
      [2032, ["three@example.com"]]
    ]));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      total: 3,
      years: {
        "2031": { sent: 2, stored: 2 },
        "2032": { sent: 1, stored: 1 }
      }
    });
  });

  it("drops timestamps on import (D9: membership only)", async () => {
    await importNdjson(rows([[2031, ["one@example.com", "two@example.com"]]]));
    const body = await (await report("2031")).json();
    expect(body.years["2031"]).toEqual({ count: 2, emails: ["one@example.com", "two@example.com"] });
  });

  it("re-running the same import converges instead of duplicating", async () => {
    const ndjson = rows([[2033, ["dup@example.com", "other@example.com"]]]);
    await importNdjson(ndjson);
    await importNdjson(ndjson);
    expect((await (await report("2033")).json()).years["2033"].count).toBe(2);

    // a delta run adds exactly the new email
    await importNdjson(`${ndjson}${JSON.stringify({ email: "new@example.com", year: 2033 })}\n`);
    expect((await (await report("2033")).json()).years["2033"]).toEqual({
      count: 3,
      emails: ["dup@example.com", "other@example.com", "new@example.com"]
    });
  });

  it("reports an empty list for a year without opt-outs", async () => {
    expect(await (await report("1998")).json()).toEqual({ years: { "1998": { count: 0, emails: [] } }, total: 0 });
  });

  it("rejects malformed NDJSON lines with the line number", async () => {
    const res = await importNdjson("{\"email\":\"a@example.com\",\"year\":2034}\n{bad json\n");
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: "line 2: invalid JSON" });
  });

  it("rejects rows missing email or year", async () => {
    expect((await importNdjson("{\"year\":2034}\n")).status).toBe(400);
    expect((await importNdjson("{\"email\":\"a@example.com\"}\n")).status).toBe(400);
  });

  it("rejects a report without years", async () => {
    expect((await call("/admin/import/optouts/report")).status).toBe(400);
  });

  it("imports an empty body as a no-op", async () => {
    const res = await importNdjson("\n\n");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ total: 0, years: {} });
  });

  it("validates the merge seam directly (the import relies on it)", async () => {
    const camp = env.CAMPS.get(env.CAMPS.idFromName("2035"));
    const merge = body =>
      camp.fetch("https://camp.internal/merge", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body
      });
    expect((await merge(JSON.stringify({ emails: "not-an-array" }))).status).toBe(400);
    expect((await merge(JSON.stringify({ emails: ["ok@example.com", ""] }))).status).toBe(400);
  });
});
