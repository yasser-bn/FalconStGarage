import test from "node:test";
import assert from "node:assert/strict";
import { alternatePath, allRoutes, parseRoute, servicePath } from "../src/lib/routes.js";
import { quoteHref, readRequestedService } from "../src/lib/quote.js";

test("parses all supported page families and rejects unknown services", () => {
  assert.deepEqual(parseRoute("/ar/services/brake-repairs/"), { lang: "ar", pageType: "service", slug: "brake-repairs", known: true, pathname: "/ar/services/brake-repairs/" });
  assert.equal(parseRoute("/services/not-a-service/").known, false);
  assert.equal(parseRoute("/collection-and-repair/").pageType, "collection");
});

test("language alternates preserve equivalent pages", () => {
  assert.equal(alternatePath("/services/brake-repairs/"), "/ar/services/brake-repairs/");
  assert.equal(alternatePath("/ar/collection-and-repair/"), "/collection-and-repair/");
  assert.equal(servicePath("en", "oil-change"), "/services/oil-change/");
});

test("quote links validate service ids and deep-link parsing", () => {
  assert.equal(quoteHref({ lang: "en", pathname: "/services/brake-repairs/", serviceSlug: "brake-repairs" }), "/?service=brake-repairs#quote");
  assert.equal(quoteHref({ lang: "ar", pathname: "/ar/", serviceSlug: "wrong" }), "#quote");
  assert.equal(readRequestedService("?service=brake-repairs"), "brake-repairs");
  assert.equal(readRequestedService("?service=../../phone"), "");
  assert.equal(allRoutes().length, 30);
});
