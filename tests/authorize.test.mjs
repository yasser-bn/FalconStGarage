import test from "node:test";
import assert from "node:assert/strict";
import { isAuthorizedRefresh } from "../server/reviews/authorize.js";

test("only a matching secret can refresh reviews", () => {
  const env = { CRON_SECRET: "cron", REVIEWS_REFRESH_SECRET: "manual" };
  assert.equal(isAuthorizedRefresh({ authorization: "Bearer cron" }, env), true);
  assert.equal(isAuthorizedRefresh({ authorization: "Bearer manual" }, env), true);
  assert.equal(isAuthorizedRefresh({ authorization: "Bearer wrong" }, env), false);
  assert.equal(isAuthorizedRefresh({ "x-vercel-cron": "1" }, env), false);
  assert.equal(isAuthorizedRefresh({ authorization: "Bearer " }, {}), false);
});
