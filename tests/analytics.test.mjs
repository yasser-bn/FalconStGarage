import test from "node:test";
import assert from "node:assert/strict";
import { track } from "../src/lib/analytics.js";

test("analytics is a no-op without an installed sink and strips personal metadata", () => {
  const payload = track("enquiry_validated", { lang: "en", name: "private", phone: "+971", serviceId: "brake-repairs" });
  assert.deepEqual(payload, { event: "enquiry_validated", lang: "en", serviceId: "brake-repairs" });
  assert.equal(track("booking_confirmed", { lang: "en" }), null);
});
