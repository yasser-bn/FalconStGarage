import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("CI runs every part of the site check in both languages", async () => {
  const script = await readFile("scripts/verify-site.mjs", "utf8");
  const workflow = await readFile(".github/workflows/ci.yml", "utf8");
  const listed = JSON.parse(script.match(/const PARTS = (\[.*\]);/)[1]);
  const defined = [...script.matchAll(/await part\("([a-z]+)"/g)].map(([, name]) => name);
  const inCi = [...workflow.match(/parts:\n((?: +- [a-z ]+\n)+)/)[1].matchAll(/- ([a-z ]+)/g)].flatMap(([, names]) => names.split(" "));
  assert.deepEqual(defined, listed);
  assert.deepEqual(inCi.sort(), [...listed].sort());
  assert.match(workflow, /lang: \[en, ar\]/);
});
