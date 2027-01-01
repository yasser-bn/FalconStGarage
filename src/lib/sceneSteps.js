/*
 * One gesture, one scene. Only the decisions live here: no DOM, and the clock is passed in.
 * src/lib/useSceneSteps.js reads the page and does the moving.
 */

/**
 * How long a scene holds after it lands, in milliseconds.
 * Owner: raise it for a longer pause (1000), lower it for a quicker page (300).
 * Keep it below CAP_MS.
 */
export const HOLD_MS = 500;
/** How long the move from one scene to the next takes. */
export const MOVE_MS = 800;
/** Going back up is over ground already seen, so it is quicker and hardly waits. */
export const HOLD_UP_MS = 200;
export const MOVE_UP_MS = 650;
/** A silence this long between wheel events ends a gesture. Trackpad momentum is denser. */
export const QUIET_MS = 160;
/** This long after landing any input counts as new, so nobody is ever stuck. */
export const CAP_MS = 1600;
/** A mouse wheel sends the same large number for every notch; momentum shrinks. */
const NOTCH_PX = 50;
const NOTCHES = 3;
/** A jump this big inside one stream of events is a new swipe on top of old momentum. */
const SURGE = 1.5;
/** Wheel travel the other way that clearly means "go back". */
export const REVERSE_PX = 24;
/** Smaller movements than this are a finger resting on a trackpad. */
export const START_PX = 4;

/**
 * Each call answers "pass" (leave it to the browser), "swallow", "step" (move one scene) or
 * "queue" (still scrolling during the hold: ask `due` when the hold ends, then step).
 * `canStep(direction)` says whether there is a scene that way; 1 is down, -1 is up.
 */
export function createStepper() {
  let mode = "idle"; // idle, moving, landed, or native for a gesture left to the browser
  let direction = 0;
  let landedAt = 0;
  let lastAt = -Infinity;
  let travel = 0; // waiting to reach START_PX or REVERSE_PX
  let lastSize = 0;
  let usualGap = QUIET_MS; // the shortest time between two events of this gesture
  let same = 0; // equal notches in a row
  let queued = false; // the visitor kept scrolling during the hold

  const step = (next) => {
    mode = "moving";
    direction = next;
    travel = 0;
    same = 0;
    queued = false;
    return "step";
  };
  /** Is somebody still scrolling, or is this only momentum running out? */
  const pushing = (size, gap, quiet) => {
    same = !quiet && size >= NOTCH_PX && size === lastSize ? same + 1 : 1;
    // A busy browser adds up the events it missed: twice the time may bring twice the travel.
    usualGap = quiet ? QUIET_MS : Math.max(1, Math.min(usualGap, gap));
    const missed = quiet ? 1 : Math.min(3, gap / usualGap);
    const surge = size >= START_PX * 2 && size >= lastSize * SURGE * missed;
    lastSize = size;
    return (quiet && size >= START_PX) || surge || same >= NOTCHES;
  };

  const hold = () => (direction < 0 ? HOLD_UP_MS : HOLD_MS);

  return {
    wheel(dy, now, canStep) {
      const next = Math.sign(dy);
      const gap = now - lastAt;
      const quiet = gap >= QUIET_MS;
      lastAt = now;
      const push = pushing(Math.abs(dy), gap, quiet);
      if (mode === "native") {
        if (!quiet && next === direction) return "pass";
        mode = "idle";
      }
      if (mode === "landed" && now - landedAt >= hold() && (push || quiet || now - landedAt >= CAP_MS)) {
        mode = "idle";
        travel = 0;
      }
      if (mode !== "idle") {
        if (next === direction) {
          travel = 0;
          if (mode !== "landed" || !push || !canStep(next)) return "swallow";
          queued = true;
          return "queue";
        }
        queued = false;
        travel += Math.abs(dy);
        if (travel < REVERSE_PX) return "swallow";
        if (canStep(next)) return step(next);
        mode = "native";
        direction = next;
        return "pass";
      }
      if (!canStep(next)) {
        mode = "native";
        direction = next;
        travel = 0;
        return "pass";
      }
      if (quiet || next !== direction) travel = 0;
      direction = next;
      travel += Math.abs(dy);
      return travel < START_PX ? "swallow" : step(next);
    },
    /** Page Up, Page Down and Space. A held key repeats, which is treated like momentum. */
    key(next, now, repeat, canStep) {
      if (mode === "moving") return next === direction ? "swallow" : step(next);
      if (mode === "landed" && next === direction && now - landedAt < (repeat ? CAP_MS : hold())) return "swallow";
      mode = "idle";
      return canStep(next) ? step(next) : "pass";
    },
    /** The hold is over: returns the way to go if the visitor kept scrolling, otherwise 0. */
    due(now, canStep) {
      if (mode !== "landed" || !queued || now - landedAt < hold()) return 0;
      queued = false;
      if (!canStep(direction)) return 0;
      step(direction);
      return direction;
    },
    /** The move ended: the hold starts. */
    land(now) {
      same = 0;
      queued = false;
      mode = "landed";
      landedAt = now;
      travel = 0;
    },
    /** A move that starts outside the scenes: coming up out of the form. */
    begin(next, now) {
      step(next);
      lastAt = now;
    },
    reset() {
      mode = "idle";
      travel = 0;
      same = 0;
      queued = false;
      lastAt = -Infinity;
    },
    get hold() {
      return hold();
    },
    get moving() {
      return mode === "moving";
    },
  };
}
