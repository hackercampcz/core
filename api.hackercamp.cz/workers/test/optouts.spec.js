import { env, SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

const call = (path, init) => SELF.fetch(new Request(`https://api-core.test${path}`, init));

const add = (email, year) =>
  call("/optouts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, year })
  });

const list = async year => (await call(`/optouts?year=${year}`)).json();

describe("opt-outs via CampDO (P1 increment 1)", () => {
  it("adds and lists an opt-out (round-trip)", async () => {
    expect((await add("roundtrip@example.com", "2026")).status).toBe(200);
    expect(await list("2026")).toEqual({ emails: ["roundtrip@example.com"] });
  });

  it("re-adding the same email is idempotent (Set semantics)", async () => {
    await add("dup@example.com", "2025");
    await add("dup@example.com", "2025");
    expect(await list("2025")).toEqual({ emails: ["dup@example.com"] });
  });

  it("routes different years to different CampDO instances", async () => {
    await add("a@example.com", "2024");
    await add("b@example.com", "2023");
    expect(await list("2024")).toEqual({ emails: ["a@example.com"] });
    expect(await list("2023")).toEqual({ emails: ["b@example.com"] });
  });

  it("lists an empty set for a year without opt-outs", async () => {
    expect(await list("1999")).toEqual({ emails: [] });
  });

  it("rejects a payload without email or year", async () => {
    expect((await add(undefined, "2026")).status).toBe(400);
    expect((await add("missing-year@example.com", undefined)).status).toBe(400);
    expect((await call("/optouts")).status).toBe(400);
  });

  it("validates email at the CampDO seam itself", async () => {
    const camp = env.CAMPS.get(env.CAMPS.idFromName("2022"));
    const res = await camp.fetch("https://camp.internal/optout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({})
    });
    expect(res.status).toBe(400);
  });

  it("500s a malformed JSON body (reported to Rollbar, not silently accepted)", async () => {
    const res = await call("/optouts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{not json"
    });
    expect(res.status).toBe(500);
  });
});
