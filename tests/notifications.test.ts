import assert from "node:assert/strict";
import { test } from "node:test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { deliverEnquiryNotifications } from "@/lib/enquiries/notifications";

test("notification delivery survives provider and database failures without external email", async (t) => {
  const original = { ...process.env };
  const fetchBefore = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = fetchBefore;
    for (const key of [
      "RESEND_API_KEY",
      "RESEND_FROM_EMAIL",
      "NOTIFICATION_EMAIL",
    ]) {
      if (original[key] === undefined) delete process.env[key];
      else process.env[key] = original[key];
    }
  });
  process.env.RESEND_API_KEY = "re_isolated_test_only";
  process.env.RESEND_FROM_EMAIL = "alerts@example.test";
  process.env.NOTIFICATION_EMAIL = "sales@example.test";

  for (const mode of [
    "success",
    "429",
    "500",
    "timeout",
    "malformed",
    "missing-id",
    "finish-throws",
    "finish-error",
    "missing-enquiry",
    "claim-error",
    "disabled",
  ] as const) {
    await t.test(mode, async () => {
      process.env.RESEND_API_KEY =
        mode === "disabled" ? "" : "re_isolated_test_only";
      const finishes: boolean[] = [];
      let requests = 0;
      globalThis.fetch = async (input, init) => {
        requests++;
        assert.equal(input, "https://api.resend.com/emails");
        assert.ok(init?.signal);
        const message = JSON.parse(String(init?.body));
        assert.deepEqual(message.to, ["sales@example.test"]);
        assert.equal(message.reply_to, "buyer@example.test");
        assert.equal(
          new Headers(init?.headers).get("Idempotency-Key"),
          "enquiry-job-" + requests,
        );
        if (mode === "timeout")
          throw new DOMException("Timeout", "TimeoutError");
        return new Response(
          mode === "malformed"
            ? "invalid"
            : JSON.stringify(mode === "missing-id" ? {} : { id: "synthetic" }),
          {
            status: mode === "429" ? 429 : mode === "500" ? 500 : 200,
          },
        );
      };
      const client = {
        async rpc(name: string, data: Record<string, unknown>) {
          if (name === "claim_enquiry_notifications")
            return {
              data: [
                { job_id: "job-1", enquiry_id: "1" },
                { job_id: "job-2", enquiry_id: "2" },
              ],
              error: mode === "claim-error" ? { message: "unavailable" } : null,
            };
          finishes.push(Boolean(data.p_succeeded));
          if (mode === "finish-throws")
            throw Error("Database transport failure");
          return {
            error: mode === "finish-error" ? { message: "write failed" } : null,
          };
        },
        from() {
          return {
            select() {
              return {
                eq() {
                  return {
                    async single() {
                      return {
                        data:
                          mode === "missing-enquiry"
                            ? null
                            : {
                                enquiry_id: "ENQ-test",
                                email: "buyer@example.test",
                                message: "Synthetic enquiry",
                              },
                        error: null,
                      };
                    },
                  };
                },
              };
            },
          };
        },
      } as unknown as SupabaseClient;
      const result = await deliverEnquiryNotifications(client);
      assert.deepEqual(result, {
        configured: mode !== "disabled",
        sent: mode === "success" ? 2 : 0,
        failed:
          mode === "disabled" || mode === "success"
            ? 0
            : mode === "claim-error"
              ? 1
              : 2,
      });
      assert.equal(
        finishes.length,
        mode === "disabled" || mode === "claim-error" ? 0 : 2,
      );
      assert.equal(
        requests,
        ["disabled", "claim-error", "missing-enquiry"].includes(mode) ? 0 : 2,
      );
    });
  }
});
