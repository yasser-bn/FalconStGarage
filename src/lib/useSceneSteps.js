import { useEffect } from "react";
import { createStepper, MOVE_MS, MOVE_UP_MS } from "./sceneSteps";

const STEP_KEYS = { PageDown: 1, PageUp: -1, " ": 1 };
const NATIVE_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "Tab"];
const CONTROLS = "a, button, input, select, textarea, summary, details, [contenteditable]";

/** Coming up out of the form, the last scene takes over once it fills this much of the screen. */
const CATCH = 0.55;
/** A browser may still be easing its own scroll when a move starts. For this long the move wins. */
const SETTLE_MS = 200;

const menuOpen = () => Boolean(document.querySelector(".header.is-open"));
// A box between the pointer and the page that can scroll on its own keeps its wheel.
function scrollsItself(node) {
  for (; node && node !== document.body; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY)) return true;
  }
  return false;
}

/**
 * While the scenes are held (motion.css decides) a wheel gesture or Page key moves exactly one scene.
 * Touch, scrollbar, anchors, history, find and the other keys stay with the browser.
 */
export function useSceneSteps(ref) {
  useEffect(() => {
    const wrapper = ref.current;
    // The header lies over the first scene. The form follows the last one: coming up, the pointer
    // is still on the form when the scene takes over.
    const surfaces = [wrapper, document.querySelector(".header-over"), document.querySelector("#quote")].filter(Boolean);
    const scenes = [...wrapper.querySelectorAll(".scene")];
    const stepper = createStepper();
    let frame = 0;
    let timer = 0;
    let landedAt = 0;
    let attached = false;

    // A scene looks the same from `top` to `rest`: its track is longer than the screen. So a move
    // starts at the near end of that stretch and lands at the near end of the next one, and every
    // move is one visible screen, down and up alike.
    const stops = () => scenes.map((scene) => {
      const box = scene.parentElement.getBoundingClientRect();
      const top = Math.round(box.top + window.scrollY);
      return { top, rest: Math.max(top, Math.round(top + box.height - window.innerHeight)) };
    });
    const lastTop = () => stops().at(-1).top;
    /** Where a move starts, where it ends, and where the page then rests. */
    const plan = (direction) => {
      const all = stops();
      const y = window.scrollY;
      if (y > all.at(-1).top + 2) return undefined;
      const here = all.find(({ top, rest }) => y >= top - 2 && y <= rest + 2);
      if (direction > 0) {
        const next = all.find(({ top }) => top > (here ? here.rest : y) + 2);
        return next && { from: here ? here.rest : y, to: next.top, settle: next.top };
      }
      const next = all.findLast(({ rest }) => rest < (here ? here.top : y) - 2);
      return next && { from: here ? here.top : y, to: next.rest, settle: next.top };
    };
    const canStep = (direction) => plan(direction) !== undefined;

    const cancel = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      stepper.reset();
    };
    const move = ({ from, to, settle }) => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      const full = to < from ? MOVE_UP_MS : MOVE_MS;
      // A move that starts part of the way there takes less time, at much the same speed.
      const time = Math.max(250, full * Math.min(1, Math.sqrt(Math.abs(to - from) / window.innerHeight)));
      const start = performance.now();
      window.scrollTo({ top: from, behavior: "instant" });
      let expected = window.scrollY;
      const tick = () => {
        const passed = performance.now() - start;
        // Something else moved the page (scrollbar, find, an anchor): let it have it.
        if (passed > SETTLE_MS && Math.abs(window.scrollY - expected) > 2) return cancel();
        const part = Math.min(1, passed / time);
        window.scrollTo({ top: part < 1 ? from + (to - from) * (1 - Math.cos(Math.PI * part)) / 2 : settle, behavior: "instant" });
        expected = window.scrollY;
        if (part < 1) frame = requestAnimationFrame(tick);
        else {
          landedAt = performance.now();
          stepper.land(landedAt);
        }
        return undefined;
      };
      frame = requestAnimationFrame(tick);
    };
    /** From the top of the form back to the last scene, if `dy` would reach it. */
    const comeUp = (dy) => {
      const last = lastTop();
      const y = window.scrollY;
      if (dy >= 0 || y <= last + 2 || y + dy > last + window.innerHeight * (1 - CATCH)) return false;
      stepper.begin(-1, performance.now());
      move({ from: y, to: last, settle: last });
      return true;
    };

    // Someone who keeps scrolling is not stopped: the next scene follows when the hold ends.
    const follow = () => {
      const y = window.scrollY;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (Math.abs(window.scrollY - y) > 2) return;
        const direction = stepper.due(performance.now(), canStep);
        if (direction) move(plan(direction));
      }, Math.max(0, landedAt + stepper.hold - performance.now()) + 5);
    };

    const onWheel = (event) => {
      const { deltaX, deltaY, deltaMode, ctrlKey, metaKey, shiftKey } = event;
      if (!event.cancelable || event.defaultPrevented || ctrlKey || metaKey || shiftKey || !deltaY || Math.abs(deltaX) > Math.abs(deltaY)) return;
      if (menuOpen() || scrollsItself(event.target)) return;
      const dy = deltaY * [1, 16, window.innerHeight][deltaMode];
      if (!stepper.moving && comeUp(dy)) {
        event.preventDefault();
        return;
      }
      // When the wheel turned, not when a busy page got round to it: a slow moment is not a pause.
      const answer = stepper.wheel(dy, event.timeStamp, canStep);
      if (answer === "pass") return;
      event.preventDefault();
      if (answer === "step") move(plan(Math.sign(dy)));
      if (answer === "queue") follow();
    };
    const onKey = (event) => {
      if (NATIVE_KEYS.includes(event.key)) return cancel();
      let direction = STEP_KEYS[event.key];
      if (!direction || event.defaultPrevented) return undefined;
      if (event.ctrlKey || event.metaKey || event.altKey || menuOpen() || event.target.closest?.(CONTROLS)) return cancel();
      if (event.shiftKey) {
        if (event.key !== " ") return cancel();
        direction = -1;
      }
      if (window.scrollY > lastTop() + 2) {
        if (!stepper.moving && direction < 0 && comeUp(-window.innerHeight * 0.9)) event.preventDefault();
        else if (!stepper.moving) cancel();
        return undefined;
      }
      const answer = stepper.key(direction, performance.now(), event.repeat, canStep);
      if (answer === "pass") return undefined;
      event.preventDefault();
      if (answer === "step") move(plan(direction));
      return undefined;
    };
    // A press on the scrollbar, a link or a button takes over.
    const onPointer = (event) => {
      if (event.clientX >= document.documentElement.clientWidth || event.target.closest?.("a, button")) cancel();
    };

    const listen = (on) => {
      if (on === attached) return;
      attached = on;
      const method = on ? "addEventListener" : "removeEventListener";
      for (const surface of surfaces) surface[method]("wheel", onWheel, { passive: false });
      window[method]("keydown", onKey);
      window[method]("pointerdown", onPointer);
      window[method]("popstate", cancel);
      window[method]("hashchange", cancel);
      if (!on) cancel();
    };
    // Held scenes that fit the screen, or ordinary scrolling.
    const sync = () => listen(scenes.every((scene) => getComputedStyle(scene).position === "sticky" && scene.offsetHeight <= window.innerHeight + 1));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onResize = () => { cancel(); sync(); };
    window.addEventListener("resize", onResize);
    window.addEventListener("load", sync);
    motion.addEventListener("change", sync);
    document.fonts.ready.then(() => wrapper.isConnected && ref.current === wrapper && sync());
    sync();
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", sync);
      motion.removeEventListener("change", sync);
      listen(false);
    };
  }, [ref]);
}
