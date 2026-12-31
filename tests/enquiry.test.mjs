import test from "node:test";
import assert from "node:assert/strict";
import { buildWhatsAppMessage, normalizePhone, validateEnquiry, whatsAppUrl } from "../src/lib/enquiry.js";

const messages = {
  formRequiredName: "name required",
  formInvalidName: "name invalid",
  formRequiredPhone: "phone required",
  formInvalidPhone: "phone invalid",
  formTooLong: "too long",
};

test("normalizes international and Arabic phone digits", () => {
  assert.equal(normalizePhone("٠٥٥ (١٢٣) ٤٥٦٧"), "0551234567");
  assert.equal(normalizePhone("+44 20 1234 5678"), "+442012345678");
  assert.equal(normalizePhone("0049-30-123456"), "004930123456");
});

test("rejects whitespace-only required fields and accepts realistic phone formats", () => {
  const invalid = validateEnquiry({ name: "  ", phone: "abc", vehicle: "", service: "", suburb: "", problem: "" }, messages);
  assert.equal(invalid.valid, false);
  const valid = validateEnquiry({ name: "سارة", phone: "+1 202 555 0143", vehicle: "", service: "", suburb: "", problem: "" }, messages);
  assert.equal(valid.valid, true);
});

test("builds an encoded message without empty rows", () => {
  const message = buildWhatsAppMessage({ lang: "ar", form: { name: "سارة", phone: "+1 202 555 0143", vehicle: "", service: "x", suburb: "الشامخة", problem: "صوت & اهتزاز" }, serviceLabel: "إصلاح المكابح" });
  assert.match(message, /سارة/);
  assert.match(message, /إصلاح المكابح/);
  assert.doesNotMatch(message, /undefined|Vehicle:/);
  assert.match(whatsAppUrl("12025550143", message), /%D8/);
});
