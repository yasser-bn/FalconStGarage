/** How long the pointer must rest on a name before its picture follows. */
export const INTENT_MS = 80;

/**
 * Which one to show, when the last thing asked for always wins. `ready(key)` resolves
 * when it can be shown, `show(key)` shows it: a slower, older request is dropped.
 */
export function createChooser({ ready, show }) {
  let wanted;
  let timer;
  const choose = async (key) => {
    clearTimeout(timer);
    wanted = key;
    await ready(key).catch(() => {});
    if (wanted === key) show(key);
  };
  return {
    choose,
    hover(key) {
      clearTimeout(timer);
      wanted = key;
      timer = setTimeout(choose, INTENT_MS, key);
    },
    cancel() {
      clearTimeout(timer);
      wanted = undefined;
    },
  };
}
