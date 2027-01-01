import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker, { chunkLinesByBytes } from "../src/index.js";

// The pipelines binding has no local emulator (see vitest.config.mjs): the
// suite passes env explicitly and stubs POSTMARK_LOG (HANDOVER-P1.md inc 4).
// The replay writes no opt-outs, so the CampDO binding is unused here.
const replay = (ndjson, postmarkLog) =>
  worker.fetch(
    new Request("https://api-core.test/admin/import/postmark", {
      method: "POST",
      headers: { "content-type": "application/x-ndjson" },
      body: ndjson
    }),
    { ...env, POSTMARK_LOG: postmarkLog }
  );

const ndjsonOf = payloads => `${payloads.map(payload => JSON.stringify(payload)).join("\n")}\n`;

describe("postmark history replay (P1 increment 4)", () => {
  it("sends every row through the stream verbatim and in order", async () => {
    const sent = [];
    const payloads = [
      { RecordType: "Delivery", MessageID: "m1", Recipient: "a@example.com" },
      { RecordType: "Open", MessageID: "m2", Recipient: "b@example.com" },
      { RecordType: "SubscriptionChange", MessageID: "m3", Recipient: "c@example.com" }
    ];
    const res = await replay(ndjsonOf(payloads), { send: async records => sent.push(...records) });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ total: 3, sent: 3, batches: 1 });
    expect(sent).toEqual(payloads);
  });

  it("chunks lines by UTF-8 byte size so no batch exceeds the budget", () => {
    const lines = ["x".repeat(40), "y".repeat(40), "z".repeat(40)];
    const batches = chunkLinesByBytes(lines, 100);
    expect(batches).toHaveLength(2);
    expect(batches[0]).toEqual([lines[0], lines[1]]);
    expect(batches[1]).toEqual([lines[2]]);
  });

  it("keeps an oversized line in its own batch", () => {
    const lines = ["x".repeat(500), "y"];
    expect(chunkLinesByBytes(lines, 100)).toEqual([[lines[0]], [lines[1]]]);
  });

  it("splits a replay over the batch budget into sequential sends", async () => {
    // The first deployment parsed the whole export up front and died on the
    // isolate memory limit (1101); the replay must hold one batch at a time.
    const calls = [];
    const big = { RecordType: "Delivery", MessageID: "big", Blob: "x".repeat(4_100_000) };
    const smalls = [
      { RecordType: "Open", MessageID: "m2", Recipient: "b@example.com" },
      { RecordType: "Click", MessageID: "m3", Recipient: "c@example.com" }
    ];
    const res = await replay(ndjsonOf([big, ...smalls]), {
      send: async records => calls.push(...records)
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ total: 3, sent: 3, batches: 2 });
    expect(calls).toEqual([big, ...smalls]);
  });

  it("surfaces a stream-send failure as 500 (Rollbar lane)", async () => {
    const res = await replay(ndjsonOf([{ RecordType: "Delivery", MessageID: "m1" }]), {
      send: async () => {
        throw new Error("stream down");
      }
    });
    expect(res.status).toBe(500);
  });

  it("rejects malformed NDJSON with the line number, sending nothing", async () => {
    let calls = 0;
    const res = await replay("{\"RecordType\":\"Delivery\"}\n{bad}\n", {
      send: async () => {
        calls++;
      }
    });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: "line 2: invalid JSON" });
    // The whole file is validated before the first send (exactly-once: a
    // malformed line must never leave a partially replayed file in the stream).
    expect(calls).toBe(0);
  });

  it("rejects a line that is not a JSON object", async () => {
    const res = await replay("[1,2]\n", { send: async () => {} });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: "line 1: expected a JSON object" });
  });

  it("imports an empty body as a no-op", async () => {
    let calls = 0;
    const res = await replay("\n\n", {
      send: async () => {
        calls++;
      }
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ total: 0, sent: 0, batches: 0 });
    expect(calls).toBe(0);
  });
});
