import { describe, expect, it } from "vitest";

import worker from "../src/index.js";

const call = path => worker.fetch(new Request(`https://api-core.test${path}`, {}));

describe("hc-api-core", () => {
  it("boots and answers the health check", async () => {
    const res = await call("/healthz");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("404s unknown routes", async () => {
    const res = await call("/nope");
    expect(res.status).toBe(404);
  });
});
