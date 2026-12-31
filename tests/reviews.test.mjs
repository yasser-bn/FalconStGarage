import test from "node:test";
import assert from "node:assert/strict";
import { mapReviews } from "../server/reviews/mapReviews.js";
import { isExpired } from "../server/reviews/cache.js";
import { isConfigured, reviewsConfig } from "../server/reviews/config.js";

test("maps Google review payloads to safe display fields", () => {
  const result = mapReviews({
    averageRating: 4.8,
    totalReviewCount: 12,
    reviews: [{ reviewer: { displayName: "Test Reviewer" }, starRating: "FIVE", createTime: "2026-01-01T00:00:00Z", comment: "<not html>" }],
  }, "2026-01-02T00:00:00Z");
  assert.deepEqual(result.reviews[0], {
    name: "Test Reviewer",
    initials: "TR",
    stars: 5,
    date: "2026-01-01T00:00:00Z",
    comment: "<not html>",
  });
  assert.equal(result.rating, 4.8);
});

test("expires review cache after the provider retention ceiling", () => {
  assert.equal(isExpired({ fetchedAt: "2026-01-01T00:00:00Z" }, Date.parse("2026-02-01T00:00:00Z")), true);
  assert.equal(isExpired({ fetchedAt: "2026-01-25T00:00:00Z" }, Date.parse("2026-02-01T00:00:00Z")), false);
});

test("reviews stay disabled unless every server setting is present", () => {
  assert.equal(isConfigured(reviewsConfig({ REVIEWS_ENABLED: "true" })), false);
  assert.equal(isConfigured(reviewsConfig({ REVIEWS_ENABLED: "true", GOOGLE_OAUTH_CLIENT_ID: "id", GOOGLE_OAUTH_CLIENT_SECRET: "secret", GOOGLE_OAUTH_REFRESH_TOKEN: "token", GBP_ACCOUNT_ID: "a", GBP_LOCATION_ID: "l" })), true);
});
