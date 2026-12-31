import test from "node:test";
import assert from "node:assert/strict";

process.env.BASE_PATH = "/garage/";
const { cleanBase, withBase, withoutBase } = await import("../src/lib/base.js");
const { allRoutes, alternatePath, homePath, parseRoute, servicePath } = await import("../src/lib/routes.js");
const { quoteHref } = await import("../src/lib/quote.js");
const { homePhoto } = await import("../src/content/photos.js");

test("reads the base path with or without slashes", () => {
  assert.deepEqual(["", "/", "garage", "/garage", "/garage/", undefined].map(cleanBase), ["", "", "/garage", "/garage", "/garage", ""]);
  assert.equal(withBase("/images/logo.svg"), "/garage/images/logo.svg");
  assert.equal(withoutBase("/garage/ar/"), "/ar/");
  assert.equal(withoutBase("/garage"), "/");
  assert.equal(withoutBase("/garages/"), "/garages/");
});

test("links and routes stay inside the base path", () => {
  assert.equal(homePath("ar"), "/garage/ar/");
  assert.equal(servicePath("en", "oil-change"), "/garage/services/oil-change/");
  assert.deepEqual(parseRoute("/garage/ar/services/oil-change/"), { lang: "ar", pageType: "service", slug: "oil-change", known: true, pathname: "/garage/ar/services/oil-change/" });
  assert.equal(parseRoute("/garage/").pageType, "home");
  assert.equal(alternatePath("/garage/ar/check/"), "/garage/check/");
  assert.equal(quoteHref({ lang: "en", pathname: "/garage/" }), "#quote");
  assert.equal(quoteHref({ lang: "ar", pathname: "/garage/ar/about/" }), "/garage/ar/#quote");
  assert.ok(allRoutes().every((route) => route.startsWith("/garage/")));
  assert.ok(homePhoto("opening").src.startsWith("/garage/images/"));
});
