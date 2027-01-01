import assert from "node:assert/strict";
import { test } from "node:test";
import { CAP_MS, HOLD_MS, HOLD_UP_MS, QUIET_MS, createStepper } from "../src/lib/sceneSteps.js";

const yes = () => true;
/** A stepper that has just stepped down and landed at 1000ms. */
const landed = () => {
  const stepper = createStepper();
  assert.equal(stepper.wheel(100, 0, yes), "step");
  stepper.land(1000);
  return stepper;
};

test("one burst of notches is one step, however long it lasts", () => {
  const stepper = createStepper();
  const answers = Array.from({ length: 25 }, (_, i) => stepper.wheel(120, i * 16, yes));
  assert.deepEqual(answers, ["step", ...Array(24).fill("swallow")]);
});

test("a fresh notch during the hold waits, then moves on without another one", () => {
  const stepper = landed();
  assert.equal(stepper.wheel(120, 1200, yes), "queue");
  assert.equal(stepper.due(1000 + HOLD_MS - 1, yes), 0);
  assert.equal(stepper.due(1000 + HOLD_MS, yes), 1);
  assert.equal(stepper.moving, true);
  assert.equal(stepper.due(1000 + HOLD_MS + 1, yes), 0);
});

test("a spin that goes on after landing carries on, one that ended does not", () => {
  const spinning = createStepper();
  for (let at = 0; at < 1000; at += 16) spinning.wheel(120, at, yes);
  spinning.land(1000);
  assert.deepEqual([1008, 1024, 1040].map((at) => spinning.wheel(120, at, yes)), ["swallow", "swallow", "queue"]);
  assert.equal(landed().due(1000 + HOLD_MS, yes), 0);
});

test("fading momentum never moves on, a new swipe on top of it does", () => {
  const stepper = createStepper();
  let size = 160;
  let at = 0;
  for (; at < 1000; at += 16, size *= 0.97) stepper.wheel(size, at, yes);
  stepper.land(at);
  const end = at + HOLD_MS + 300;
  for (; at < end; at += 16, size *= 0.97) assert.equal(stepper.wheel(size, at, yes), "swallow");
  assert.equal(stepper.wheel(40, at, yes), "step");
});

test("momentum that a busy browser delivers in lumps is not a new swipe", () => {
  const stepper = createStepper();
  let size = 120;
  let at = 0;
  for (; at < 800; at += 20, size *= 0.97) stepper.wheel(size, at, yes);
  stepper.land(at);
  // Two events arrive as one: twice the travel after twice the time.
  for (let lump = 0; lump < 5; lump += 1) {
    at += 20;
    assert.equal(stepper.wheel(size, at, yes), "swallow");
    at += 40;
    assert.equal(stepper.wheel(size * 2, at, yes), "swallow");
    size *= 0.9;
  }
  assert.equal(stepper.wheel(100, at + 20, yes), "queue");
});

test("turning back forgets the scene that was waiting", () => {
  const stepper = landed();
  assert.equal(stepper.wheel(120, 1200, yes), "queue");
  assert.equal(stepper.wheel(-10, 1300, yes), "swallow");
  assert.equal(stepper.due(1000 + HOLD_MS, yes), 0);
});

test("momentum stays swallowed past the hold until it goes quiet", () => {
  const stepper = createStepper();
  let at = 0;
  // The same stream runs on from the swipe, through the move and past the landing.
  for (; at < 1000; at += 40) stepper.wheel(8, at, yes);
  stepper.land(1000);
  for (; at < 1000 + HOLD_MS + 600; at += 40) assert.equal(stepper.wheel(8, at, yes), "swallow");
  assert.equal(stepper.wheel(8, at + QUIET_MS, yes), "step");
});

test("after the cap any input is new, so nobody is stuck", () => {
  const stepper = createStepper();
  let at = 0;
  // The same stream runs on from the swipe, through the move and past the landing.
  for (; at < 1000; at += 40) stepper.wheel(8, at, yes);
  stepper.land(1000);
  for (; at < 1000 + CAP_MS; at += 40) assert.equal(stepper.wheel(8, at, yes), "swallow");
  assert.equal(stepper.wheel(8, at, yes), "step");
});

test("a clear reversal goes back at once, a twitch does not", () => {
  const stepper = landed();
  assert.equal(stepper.wheel(-10, 1100, yes), "swallow");
  assert.equal(stepper.wheel(-10, 1116, yes), "swallow");
  assert.equal(stepper.wheel(-10, 1132, yes), "step");
  const moving = createStepper();
  moving.wheel(100, 0, yes);
  assert.equal(moving.wheel(-30, 200, yes), "step");
});

test("where there is no scene the whole gesture stays with the browser", () => {
  const stepper = createStepper();
  assert.equal(stepper.wheel(100, 0, () => false), "pass");
  assert.equal(stepper.wheel(-0 + 100, 50, yes), "pass");
  assert.equal(stepper.wheel(100, 50 + QUIET_MS, yes), "step");
});

test("a resting finger moves nothing", () => {
  const stepper = createStepper();
  assert.equal(stepper.wheel(1, 0, yes), "swallow");
  assert.equal(stepper.wheel(1, 500, yes), "swallow");
  assert.equal(stepper.wheel(3, 516, yes), "step");
});

test("keys step once, repeats wait like momentum", () => {
  const stepper = createStepper();
  assert.equal(stepper.key(1, 0, false, yes), "step");
  assert.equal(stepper.key(1, 30, true, yes), "swallow");
  stepper.land(900);
  assert.equal(stepper.key(1, 900 + HOLD_MS + 1, true, yes), "swallow");
  assert.equal(stepper.key(1, 900 + HOLD_MS + 1, false, yes), "step");
});

test("going up hardly waits, going down holds longer", () => {
  const any = () => true;
  const stepper = createStepper();
  assert.equal(stepper.wheel(-120, 0, any), "step");
  stepper.land(650);
  assert.equal(stepper.hold, HOLD_UP_MS);
  assert.equal(stepper.wheel(-120, 650 + HOLD_UP_MS - 20, any), "queue");
  assert.equal(stepper.due(650 + HOLD_UP_MS, any), -1);
  assert.ok(HOLD_UP_MS < HOLD_MS);
});

test("coming up out of the form is one move, and momentum does not carry past the last scene", () => {
  const any = () => true;
  const stepper = createStepper();
  stepper.begin(-1, 0);
  assert.ok(stepper.moving);
  assert.equal(stepper.wheel(-90, 20, any), "swallow");
  stepper.land(400);
  let size = 80;
  for (let at = 416; at < 1200; at += 16) {
    size *= 0.93;
    assert.notEqual(stepper.wheel(-size, at, any), "step");
  }
});
