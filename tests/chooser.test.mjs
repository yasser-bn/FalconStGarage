import assert from "node:assert/strict";
import { test } from "node:test";
import { createChooser, INTENT_MS } from "../src/lib/chooser.js";

const settle = () => new Promise((done) => setImmediate(done));

function setup() {
  const shown = [];
  const loading = {};
  const chooser = createChooser({
    ready: (key) => new Promise((resolve, reject) => { loading[key] = { resolve, reject }; }),
    show: (key) => shown.push(key),
  });
  return { chooser, shown, loading };
}

test("hover waits for intent, and crossing names keeps only the last", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { chooser, shown, loading } = setup();
  chooser.hover("a");
  t.mock.timers.tick(INTENT_MS - 1);
  chooser.hover("b");
  t.mock.timers.tick(INTENT_MS - 1);
  assert.deepEqual(Object.keys(loading), []);
  t.mock.timers.tick(1);
  loading.b.resolve();
  await settle();
  assert.deepEqual(shown, ["b"]);
});

test("a slow older picture never replaces a newer choice", async () => {
  const { chooser, shown, loading } = setup();
  chooser.choose("a");
  chooser.choose("b");
  loading.b.resolve();
  loading.a.resolve();
  await settle();
  assert.deepEqual(shown, ["b"]);
});

test("a picture that fails to load still takes its turn", async () => {
  const { chooser, shown, loading } = setup();
  chooser.choose("a");
  loading.a.reject(new Error("offline"));
  await settle();
  assert.deepEqual(shown, ["a"]);
});

test("cancel drops what is queued", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { chooser, shown, loading } = setup();
  chooser.hover("a");
  chooser.cancel();
  t.mock.timers.tick(INTENT_MS);
  await settle();
  assert.deepEqual([Object.keys(loading), shown], [[], []]);
});
