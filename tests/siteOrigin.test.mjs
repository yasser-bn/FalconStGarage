import test from "node:test";
import assert from "node:assert/strict";
import { absoluteUrl, isApprovedOrigin } from "../src/lib/siteOrigin.js";

test("accepts only approved HTTPS origins", () => {
  assert.equal(isApprovedOrigin("https://example.test"), true);
  assert.equal(isApprovedOrigin("http://example.test"), false);
  assert.equal(isApprovedOrigin("https://example.test/path"), false);
  assert.equal(isApprovedOrigin("example.test"), false);
});

test("keeps URLs root-relative when no origin is configured", () => {
  assert.equal(absoluteUrl("/services/brake-repairs/").startsWith("https://"), false);
});
