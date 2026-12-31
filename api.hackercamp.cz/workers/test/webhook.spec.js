import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index.js";

// The pipelines binding has no local emulator (see vitest.config.mjs): the
// suite passes env explicitly and stubs POSTMARK_LOG (HANDOVER-P1.md inc 3).
// Each test pins its own camp year so the inline opt-out writes land in
// isolated CampDO instances.
const webhook = (payload, { postmarkLog, year = "2036" } = {}) =>
  worker.fetch(
    new Request("https://api-core.test/webhooks/postmark", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    }),
    { ...env, year, POSTMARK_LOG: postmarkLog }
  );

const optoutList = year => worker.fetch(new Request(`https://api-core.test/optouts?year=${year}`), { ...env });

const noOpLog = { send: async () => {} };

describe("Postmark webhook forward (P1 increment 3)", () => {
  it("sends the verbatim payload to the stream and acks", async () => {
    const sent = [];
    const payload = { RecordType: "Delivery", Recipient: "a@example.com", MessageID: "m1" };
    const res = await webhook(payload, { postmarkLog: { send: async records => sent.push(...records) } });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
    expect(sent).toEqual([payload]);
  });

  it("writes the opt-out inline on SubscriptionChange", async () => {
    const payload = { RecordType: "SubscriptionChange", Recipient: "unsub@example.com" };
    const res = await webhook(payload, { postmarkLog: noOpLog, year: "2036" });
    expect(res.status).toBe(200);
    const { emails } = await (await optoutList("2036")).json();
    expect(emails).toContain("unsub@example.com");
  });

  it("sends to the stream only for other record types", async () => {
    const sent = [];
    const payload = { RecordType: "Open", Recipient: "opener@example.com" };
    const res = await webhook(payload, {
      postmarkLog: { send: async records => sent.push(...records) },
      year: "2037"
    });
    expect(res.status).toBe(200);
    expect(sent).toEqual([payload]);
    const { emails } = await (await optoutList("2037")).json();
    expect(emails).not.toContain("opener@example.com");
  });

  it("is idempotent on re-delivery (Set semantics)", async () => {
    const payload = { RecordType: "SubscriptionChange", Recipient: "dup@example.com" };
    await webhook(payload, { postmarkLog: noOpLog, year: "2038" });
    await webhook(payload, { postmarkLog: noOpLog, year: "2038" });
    const { emails } = await (await optoutList("2038")).json();
    expect(emails.filter(email => email === "dup@example.com")).toHaveLength(1);
  });

  it("surfaces a stream-send failure as 500 (Rollbar lane, Postmark retry)", async () => {
    const payload = { RecordType: "Delivery", Recipient: "b@example.com" };
    const res = await webhook(payload, {
      postmarkLog: {
        send: async () => {
          throw new Error("stream down");
        }
      }
    });
    expect(res.status).toBe(500);
  });

  it("surfaces a failed opt-out write as 500 instead of acking silently", async () => {
    // SubscriptionChange without a Recipient: the CampDO rejects the write,
    // and the webhook must not ack an opt-out that never landed.
    const payload = { RecordType: "SubscriptionChange" };
    const res = await webhook(payload, { postmarkLog: noOpLog, year: "2039" });
    expect(res.status).toBe(500);
  });
});
