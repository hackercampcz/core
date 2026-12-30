import { afterEach, describe, expect, it, vi } from "vitest";

import { reportError } from "../src/rollbar.js";

const envWithToken = { ROLLBAR_SERVER_TOKEN: "server-token" };

describe("reportError", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts the exception to the Rollbar API", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ err: 0, result: {} }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await reportError(envWithToken, new Error("boom"));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.rollbar.com/api/1/item/");
    const body = JSON.parse(init.body);
    expect(body.access_token).toBe("server-token");
    expect(body.data.body.trace.exception).toMatchObject({ class: "Error", message: "boom" });
  });

  it("skips reporting without a server token", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await reportError({}, new Error("boom"));

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("swallows a failing report", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );

    await expect(reportError(envWithToken, new Error("boom"))).resolves.toBeUndefined();
  });
});
