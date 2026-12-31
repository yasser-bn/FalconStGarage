import test from "node:test";
import assert from "node:assert/strict";
import config from "../site.config.js";
import { checkConfig } from "../src/lib/config.js";
import { FAQ, T, WHY_US } from "../src/content/copy.js";
import { COLLECTION_CONTENT } from "../src/content/collection.js";

const errorsFor = (change) => checkConfig({ ...config, ...change }).errors.join("\n");

test("the shipped config is valid", () => assert.deepEqual(checkConfig(config).errors, []));

test("catches the mistakes people make", () => {
  assert.match(errorsFor({ whatsapp: "055 430" }), /must look like/);
  assert.match(errorsFor({ timezone: "Dubai" }), /IANA/);
  assert.match(errorsFor({ hours: { ...config.hours, mon: ["8:00", "18:00"] } }), /hours\.mon/);
  assert.match(errorsFor({ hours: { ...config.hours, mon: ["18:00", "02:00"] } }), /same day/);
  assert.match(errorsFor({ location: { lat: 24.4, lng: null } }), /both lat and lng/);
  assert.match(errorsFor({ name: { en: "Garage", ar: "" } }), /name\.ar/);
});

test("flags demo details so they cannot go live", () => {
  const demo = checkConfig({ ...config, name: { en: "Test Motors", ar: "ورشة الاختبار" } }).demo.join("\n");
  for (const key of ["wordmark", "city", "area", "collectionAreas", "phone"]) assert.match(demo, new RegExp(key));
  assert.doesNotMatch(demo, /^name/m);
});

test("every {token} in the copy is filled", () => {
  assert.doesNotMatch(JSON.stringify([T, FAQ, WHY_US, COLLECTION_CONTENT]), /\{(name|city|area|areas|hours)\}/);
});

test("English and Arabic have the same interface strings", () => {
  assert.deepEqual(Object.keys(T.en).sort(), Object.keys(T.ar).sort());
});
