import test from "node:test";
import assert from "node:assert/strict";
import { CHECKER_COPY, LEVELS, SYMPTOM_GROUPS, SYMPTOMS } from "../src/content/symptoms.js";
import { assess, buildCheckMessage, describeSigns, enquiryHref, readRequestedSign, readRequestedSigns } from "../src/lib/checker.js";
import { readRequestedService } from "../src/lib/quote.js";
import { SERVICE_PHOTOS } from "../src/content/photos.js";
import { SERVICE_SLUGS } from "../src/lib/routes.js";

test("every sign is complete and points to a real group and service", () => {
  assert.equal(new Set(SYMPTOMS.map(({ id }) => id)).size, SYMPTOMS.length);
  for (const sign of SYMPTOMS) {
    assert.ok(sign.en && sign.ar, sign.id);
    assert.ok(LEVELS.includes(sign.level), sign.id);
    assert.ok(SERVICE_SLUGS.includes(sign.service), sign.id);
    assert.ok(SYMPTOM_GROUPS.some(({ id }) => id === sign.group), sign.id);
  }
});

test("dangerous signs always say stop, whatever else is picked", () => {
  const everything = SYMPTOMS.map(({ id }) => id);
  assert.equal(assess(everything).level, "stop");
  for (const id of ["oil-light", "overheating", "brake-light", "soft-pedal", "brake-grinding", "loose-steering", "tyre-damage", "fuel-smell"]) {
    assert.equal(assess(["ac-warm", "service-due", "pulls", id]).level, "stop", id);
  }
});

test("the most urgent service leads, even when others have more signs", () => {
  assert.equal(assess(["ac-warm", "ac-smell", "soft-pedal"]).services[0], "brake-repairs");
  assert.equal(assess(["clunk", "pulls", "speed-shake"]).services[0], "tyres-wheels");
});

test("each service lamp shows its own most serious sign", () => {
  assert.deepEqual(assess(["brake-squeal", "soft-pedal", "ac-warm"]).lamps, { "brake-repairs": "stop", "air-conditioning": "plan" });
});

test("ignores unknown signs", () => {
  assert.equal(assess([]), null);
  assert.equal(assess(["nope"]), null);
});

test("writes the WhatsApp message in the page's language", () => {
  const message = buildCheckMessage({ lang: "ar", result: assess(["soft-pedal", "ac-warm"]), serviceTitle: "إصلاح المكابح" });
  assert.ok(message.includes(CHECKER_COPY.ar.levels.stop.title));
  assert.doesNotMatch(message, /[A-Za-z]|undefined/);
});

test("every service has a photograph", () => {
  assert.deepEqual(Object.keys(SERVICE_PHOTOS).sort(), [...SERVICE_SLUGS].sort());
});

test("reads a known sign from the address and nothing else", () => {
  assert.equal(readRequestedSign("?sign=oil-light"), "oil-light");
  assert.equal(readRequestedSign("?lang=en&sign=service-due"), "service-due");
  for (const search of ["", "?sign=", "?sign=nope", "?sign=../../x", "?service=brake-repairs"]) assert.equal(readRequestedSign(search), "", search);
});

test("builds the enquiry link with the leading service and every sign", () => {
  for (const [lang, path] of [["en", "/"], ["ar", "/ar/"]]) {
    const url = new URL(enquiryHref({ lang, result: assess(["ac-warm", "soft-pedal", "pulls"]) }), "https://example.test");
    assert.equal(url.pathname, path);
    assert.equal(url.hash, "#quote");
    assert.equal(readRequestedService(url.search), "brake-repairs");
    assert.deepEqual(readRequestedSigns(url.search), ["soft-pedal", "pulls", "ac-warm"]);
  }
});

test("reads several signs and ignores rubbish", () => {
  assert.deepEqual(readRequestedSigns("?sign=pulls&sign=nope&sign=&sign=%3Cscript%3E&sign=pulls&sign=ac-warm"), ["pulls", "ac-warm"]);
  for (const search of ["", "?", "?sign=nope", "?%E0%A4%A=1", "garbage&&&="]) assert.deepEqual(readRequestedSigns(search), [], search);
});

test("describes signs in the page's language, most urgent first, within the field", () => {
  const sign = (id) => SYMPTOMS.find((item) => item.id === id);
  assert.equal(describeSigns(["ac-warm", "soft-pedal"], "ar"), `${sign("soft-pedal").ar}\n${sign("ac-warm").ar}`);
  assert.equal(describeSigns(["nope"]), "");
  for (const lang of ["en", "ar"]) {
    const all = describeSigns(SYMPTOMS.map(({ id }) => id), lang);
    assert.ok(all.length > 0 && all.length <= 500);
    assert.ok(all.split("\n").every((line) => SYMPTOMS.some((item) => item[lang] === line)));
  }
});
