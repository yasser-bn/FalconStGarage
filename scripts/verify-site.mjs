import { access } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";
import config from "../site.config.js";
import { CHECKER_COPY, SYMPTOMS } from "../src/content/symptoms.js";
import { SERVICE_PHOTOS } from "../src/content/photos.js";
import { withBase } from "../src/lib/base.js";
import { allRoutes, homePath, pagePath, parseRoute, servicePath } from "../src/lib/routes.js";
import { HOLD_MS, MOVE_MS, QUIET_MS } from "../src/lib/sceneSteps.js";
import { pool, withSite } from "./lib-preview.mjs";

await access("dist/404.html").catch(() => { throw new Error("Run `npm run build` first."); });
const MAIN_TEL = config.phones[0].tel;
// The data lists the services in the order the home page shows them.
const SERVICE_SLUGS = Object.keys(SERVICE_PHOTOS);
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };

// `npm run verify` checks everything. CI splits the work: `npm run verify -- en scenes` runs one part in one language.
const PARTS = ["pages", "openings", "checker", "home", "handover", "scenes", "steps", "services", "phones"];
const asked = process.argv.slice(2);
const unknown = asked.filter((word) => !["en", "ar", ...PARTS].includes(word));
if (unknown.length) throw new Error(`Unknown part: ${unknown.join(", ")}. Use en, ar, ${PARTS.join(", ")}.`);
const only = (all) => (all.some((word) => asked.includes(word)) ? all.filter((word) => asked.includes(word)) : all);
const LANGS = only(["en", "ar"]);
const RUN = only(PARTS);
const routes = (all) => all.filter((route) => LANGS.includes(parseRoute(route).lang));
const part = async (name, run) => {
  if (!RUN.includes(name)) return;
  const started = Date.now();
  await run();
  console.log(`${name}: ${Math.round((Date.now() - started) / 1000)}s`);
};

// How far each veil in a scene still covers its picture: 0 is fully lit. The wide gradient inside a
// veil is clear while it sits 1.95 panels back (leaving) or 1.95 panels on (arriving).
const shade = (scene) => scene.evaluate((node) => {
  const done = [...node.querySelectorAll(".veil")].filter((veil) => getComputedStyle(veil).display !== "none").map((veil) => {
    const moved = new DOMMatrix(getComputedStyle(veil, "::before").transform).m41 / veil.offsetWidth;
    return Math.max(0, veil.classList.contains("veil-out") ? (moved + 1.95) / 1.95 : (1.95 - moved) / 1.95);
  });
  const edges = [...node.querySelectorAll(".edge")].filter((edge) => getComputedStyle(edge).display !== "none").map((edge) => Number(getComputedStyle(edge).opacity));
  return Math.max(0, ...done, ...edges);
});
const frame = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const scrollTop = (page, top) => page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top).then(() => frame(page));
// Waits for a smooth scroll to end.
const settled = async (page) => {
  await page.waitForTimeout(400);
  for (let last = -1, y = await page.evaluate(() => window.scrollY); y !== last; y = await page.evaluate(() => window.scrollY)) {
    last = y;
    await page.waitForTimeout(300);
  }
};

await withSite(process.env.VERIFY_URL, async (base) => {
  const browser = await chromium.launch();
  try {
    // A blank page that reads screenshots, and the photograph addresses already fetched.
    const lens = await browser.newPage();
    const fetched = new Map();
    const photograph = (url) => {
      if (!fetched.has(url)) fetched.set(url, fetch(new URL(url, base)).then((response) => response.ok && response.headers.get("content-type")?.startsWith("image/")));
      return fetched.get(url);
    };

    // Words on an opening keep 4.5:1 against the brightest pixel behind them. Buttons carry their own ground.
    const readable = async (page, at) => {
      const words = await page.evaluate(() => [...document.querySelectorAll(".page-text :is(h1, p, a:not(.btn))")].flatMap((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        const ink = getComputedStyle(node).color.match(/[\d.]+/g).slice(0, 3).map(Number);
        return [...range.getClientRects()].filter((box) => box.width > 1).map((box) => ({ ink, name: node.textContent.slice(0, 30), clip: { x: box.x, y: box.y + window.scrollY, width: box.width, height: box.height } }));
      }));
      if (!words.length) return;
      const hidden = await page.addStyleTag({ content: ".page-text *:not(.btn) { color: transparent !important; text-decoration-color: transparent !important; }" });
      for (const { ink, name, clip } of words) {
        const png = await page.screenshot({ clip, fullPage: true });
        const ratio = await lens.evaluate(async ([data, color]) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
          const context = new OffscreenCanvas(image.width, image.height).getContext("2d");
          context.drawImage(image, 0, 0);
          const pixels = context.getImageData(0, 0, image.width, image.height).data;
          const light = (rgb) => rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
          let behind = 0;
          for (let i = 0; i < pixels.length; i += 4) behind = Math.max(behind, light([pixels[i], pixels[i + 1], pixels[i + 2]]));
          return (light(color) + 0.05) / (behind + 0.05);
        }, [png.toString("base64"), ink]);
        check(ratio >= 4.5, `${at}: "${name}" is only ${ratio.toFixed(2)}:1 over its photograph`);
      }
      await hidden.evaluate((node) => node.remove());
    };

    await part("pages", async () => {
      // Every page, both sizes: loads, right language, no errors, no sideways scroll, accessible.
      const jobs = routes([...allRoutes(), withBase("/404.html")]).flatMap((route) => [{ route, width: 1280 }, { route, width: 390 }]);
      await pool(jobs, async ({ route, width }) => {
        const at = `${route} at ${width}px`;
        const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
        const page = await context.newPage();
        page.on("pageerror", (error) => problems.push(`${at}: ${error.message}`));
        page.on("console", (message) => { if (message.type() === "error") problems.push(`${at}: ${message.text()}`); });
        const response = await page.goto(new URL(route, base).href, { waitUntil: "load" });
        await page.waitForTimeout(150);
        const isAr = parseRoute(route).lang === "ar";
        check(response.ok(), `${at}: status ${response.status()}`);
        const html = page.locator("html");
        check(await html.getAttribute("lang") === (isAr ? "ar" : "en") && await html.getAttribute("dir") === (isAr ? "rtl" : "ltr"), `${at}: wrong lang or dir`);
        check(await page.locator("h1").count() === 1, `${at}: needs exactly one h1`);
        check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${at}: scrolls sideways`);
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        for (const { id, nodes } of violations) problems.push(`${at}: axe ${id} on ${nodes.slice(0, 3).map(({ target }) => target.join(" ")).join(" | ")}`);

        // Only the real photographs, in every address the page can ask for, and none broken.
        const addresses = await page.evaluate(() => [...document.querySelectorAll("img, source, link[rel='preload'][as='image']")].flatMap((node) => [node.getAttribute("src"), ...["srcset", "imagesrcset"].flatMap((name) => (node.getAttribute(name) || "").split(",").map((part) => part.trim().split(/\s+/)[0]))]).filter(Boolean));
        for (const url of new Set(addresses)) check(url.startsWith(withBase("/images/home/")) && await photograph(url), `${at}: ${url} is not a working home photograph`);
        const broken = await page.evaluate(() => Promise.all([...document.images].filter((image) => image.getAttribute("src")).map((image) => {
          image.loading = "eager";
          return image.decode().then(() => null, () => image.getAttribute("src"));
        })).then((all) => all.filter(Boolean)));
        check(!broken.length, `${at}: broken pictures ${broken.join(", ")}`);
        // No bronze panel anywhere, and brass only on the main button, the logo and the skip link.
        const bronze = await page.evaluate(() => [...document.querySelectorAll("body, body *")].filter((node) => [null, "::before", "::after"].some((pseudo) => {
          const style = getComputedStyle(node, pseudo);
          const paint = `${style.backgroundColor} ${style.backgroundImage}`;
          return /rgba?\((192, 161, 127|211, 186, 157)\b/.test(paint) || (/rgb\(227, 185, 136\)/.test(paint) && !node.matches(".btn-primary, .wordmark-logo, .skip-link"));
        })).map((node) => `${node.tagName}.${node.getAttribute("class")}`));
        check(!bronze.length, `${at}: bronze background on ${bronze.slice(0, 3).join(", ")}`);
        await readable(page, at);
        await context.close();
      });
    });

    await part("openings", async () => {
      // The openings again on a tablet on its side and a short laptop, where picture and words sit closest.
      await pool(routes(allRoutes()).flatMap((route) => [[1024, 768], [1366, 641]].map((size) => ({ route, size }))), async ({ route, size: [width, height] }) => {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
        await page.goto(new URL(route, base).href, { waitUntil: "load" });
        await page.evaluate(() => Promise.all([...document.querySelectorAll(".page-media img")].map((image) => image.decode().catch(() => {}))));
        await readable(page, `${route} at ${width}x${height}`);
        await page.close();
      });
    });

    await part("checker", async () => {
      for (const lang of LANGS) {
        const t = CHECKER_COPY[lang];
        const page = await browser.newPage();
        await page.goto(new URL(pagePath(lang, "check"), base).href);
        const verdict = page.locator(".ws-check-verdict h3");
        for (const [id, level] of [["ac-warm", "plan"], ["pulls", "soon"], ["soft-pedal", "stop"]]) {
          await page.locator(`.ws-check input[value="${id}"]`).check();
          check(await verdict.textContent() === t.levels[level].title, `${lang} checker: ${id} should give "${level}"`);
        }
        const message = new URL(await page.locator('.ws-check-actions [data-kind="whatsapp"]').getAttribute("href")).searchParams.get("text");
        check(message.includes(t.levels.stop.title) && message.split("\n- ").length === 4, `${lang} checker: WhatsApp message is incomplete`);
        check(await page.locator(".ws-check-actions > :first-child").getAttribute("data-kind") === "call", `${lang} checker: calling should come first when the car should not be driven`);
        await page.close();
      }

      // On a phone the options are taller than the screen, so the verdict must follow.
      const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
      await phone.goto(new URL(pagePath("en", "check"), base).href);
      await phone.locator('.ws-check input[value="oil-light"]').check();
      const peek = await phone.locator(".ws-check-peek").boundingBox();
      check(peek && peek.y >= 0 && peek.y + peek.height <= 844 - 56, "Phone checker: the verdict is not visible after picking the first sign");
      await phone.close();

      // The three signs on the home page arrive at the checker already picked.
      for (const lang of LANGS) {
        const home = homePath(lang);
        for (const [id, level] of [["oil-light", "stop"], ["engine-light", "soon"], ["service-due", "plan"]]) {
          const page = await browser.newPage();
          await page.goto(new URL(home, base).href);
          await page.locator(`a[data-sign="${id}"]`).click();
          await page.waitForURL((url) => url.pathname === `${home}check/` && url.searchParams.get("sign") === id);
          await page.locator(`.ws-check input[value="${id}"]:checked`).waitFor({ timeout: 5000 }).catch(() => problems.push(`${lang} home: the ${id} link did not pick its sign`));
          check(await page.locator(".ws-check input:checked").count() === 1, `${lang} home: ${id} should be the only sign picked`);
          check(await page.locator(".ws-check-verdict h3").textContent() === CHECKER_COPY[lang].levels[level].title, `${lang} home: ${id} should give "${level}"`);
          await page.close();
        }

        // Name and phone are enough, with the car details still folded.
        const page = await browser.newPage();
        await page.addInitScript(() => { window.open = (url) => { window.openedUrl = url; return null; }; });
        await page.goto(new URL(home, base).href);
        await page.locator("#quote input[name='name']").fill("Test Driver");
        await page.locator("#quote input[name='phone']").fill("+971 50 000 0000");
        await page.locator("#quote button[type='submit']").click();
        check(!await page.locator("#quote details").evaluate((node) => node.open), `${lang} form: car details should stay closed`);
        const sent = await page.evaluate(() => window.openedUrl || "");
        check(sent.startsWith("https://wa.me/") && new URL(sent).searchParams.get("text").includes("Test Driver"), `${lang} form: name and phone did not reach WhatsApp`);
        await page.close();
      }
    });

    await part("home", async () => {
      for (const lang of LANGS) {
        const home = homePath(lang);
        const url = new URL(home, base).href;

        // Reduced motion: the still page, nothing running and no held scenes.
        const still = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
        await still.goto(url);
        for (const y of [0, 1350]) {
          await still.evaluate((top) => window.scrollTo(0, top), y);
          await still.waitForTimeout(150);
          check(await still.evaluate(() => document.getAnimations().length) === 0, `${lang} home, reduced motion: something is animating at ${y}px`);
        }
        check(await still.locator(".scene").evaluateAll((nodes) => nodes.every((node) => getComputedStyle(node).position !== "sticky")), `${lang} home, reduced motion: a scene is sticky`);
        // Each featured sign shows the checker's own verdict.
        for (const [id, level] of [["oil-light", "stop"], ["engine-light", "soon"], ["service-due", "plan"]]) {
          const verdict = still.locator(`a[data-sign="${id}"]`).getByText(CHECKER_COPY[lang].levels[level].title);
          check(await verdict.isVisible(), `${lang} home: ${id} should show the "${level}" verdict`);
        }
        await still.close();

        // Anchors land with their section at the top, from the address and from further down.
        for (const [anchor, target] of [["services", ".scene-services"], ["quote", "#quote"], ["top", ".scene-opening"]]) {
          const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
          const landed = async (how) => {
            await page.waitForTimeout(1500);
            const ok = await page.locator(target).evaluate((node) => Math.abs(node.getBoundingClientRect().top) <= 2 && node.contains(document.elementFromPoint(window.innerWidth / 2, 300)));
            check(ok, `${lang} home: #${anchor} ${how} does not land on its section`);
            if (anchor !== "quote") check(await shade(page.locator(target)) < 0.01, `${lang} home: #${anchor} ${how} is not fully lit`);
          };
          await page.goto(`${url}#${anchor}`);
          await landed("in the address");
          await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
          await page.evaluate((id) => { window.location.hash = ""; window.location.hash = id; }, anchor);
          await landed("from the page end");
          await page.close();
        }

        // Tabbing forward and back never leaves focus on a covered or faded control.
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        await page.goto(url, { waitUntil: "load" });
        for (const key of ["Tab", "Shift+Tab"]) {
          let steps = 0;
          for (; steps < 100; steps += 1) {
            await page.keyboard.press(key);
            await page.waitForTimeout(steps ? 120 : 400);
            // Wait out the smooth scroll to the focused control.
            await page.waitForFunction(() => new Promise((done) => { const y = window.scrollY; setTimeout(() => done(window.scrollY === y), 250); }));
            const state = await page.evaluate(() => {
              const node = document.activeElement;
              if (!node || node === document.body) return null;
              const box = node.getClientRects()[0];
              const hit = box && document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
              let faded = false;
              for (let part = node; part; part = part.parentElement) faded ||= Number(getComputedStyle(part).opacity) < 0.95;
              return { ok: Boolean(hit && node.contains(hit)) && !faded, name: `${node.tagName} "${(node.textContent || node.name || "").trim().slice(0, 40)}"` };
            });
            if (!state) break;
            check(state.ok, `${lang} home, ${key}: ${state.name} is covered`);
          }
          check(steps > 20 && steps < 100, `${lang} home, ${key}: tabbing stopped after ${steps} controls`);
        }
        await page.close();
      }
    });

    await part("handover", async () => {
      // The checker hands its signs to the enquiry form, and a "stop" verdict travels with them.
      for (const lang of LANGS) {
        const t = CHECKER_COPY[lang];
        const home = homePath(lang);
        for (const [ids, stop] of [[["soft-pedal", "ac-warm"], true], [["pulls", "ac-warm"], false]]) {
          const at = `${lang} handover (${ids[0]})`;
          const page = await browser.newPage();
          await page.addInitScript(() => { window.open = (url) => { window.openedUrl = url; return null; }; });
          await page.goto(new URL(`${home}check/`, base).href);
          for (const id of ids) await page.locator(`.ws-check input[value="${id}"]`).check();
          check(await page.locator(".ws-check-actions > :first-child").getAttribute("data-kind") === (stop ? "call" : "whatsapp"), `${at}: wrong first action`);
          await page.locator(".ws-check-carry").click();
          await page.waitForURL((url) => url.pathname === home && url.hash === "#quote");
          const box = page.locator("#quote textarea[name='problem']");
          await page.waitForFunction(() => document.querySelector("#quote textarea").value !== "", null, { timeout: 5000 }).catch(() => problems.push(`${at}: the signs did not reach the form`));
          const text = await box.inputValue();
          const words = ids.map((id) => SYMPTOMS.find((sign) => sign.id === id)[lang]);
          check(text === words.join("\n"), `${at}: wrong text "${text}"`);
          check(await page.locator("#quote select[name='service']").inputValue() === (stop ? "brake-repairs" : "tyres-wheels"), `${at}: service not preselected`);
          const notice = page.locator(".booking-stop");
          check(await notice.count() === (stop ? 1 : 0), `${at}: stop notice is wrong`);
          if (stop) {
            check((await notice.textContent()).includes(t.levels.stop.title) && (await notice.textContent()).includes(t.levels.stop.body), `${at}: stop wording missing`);
            check(await page.locator("#quote :is(a, button, input, select, textarea, summary)").first().getAttribute("href") === `tel:${MAIN_TEL}`, `${at}: calling should be the first action`);
            check(await page.locator("#quote .btn-primary").count() === 1, `${at}: only calling should be the main action`);
          }
          await box.fill(`${text}\nedited`);
          await page.locator("#quote input[name='name']").fill("Test Driver");
          await page.locator("#quote input[name='phone']").fill("+971 50 000 0000");
          await page.locator("#quote button[type='submit']").click();
          const sent = await page.evaluate(() => window.openedUrl || "");
          const message = sent ? new URL(sent).searchParams.get("text") : "";
          check(words.every((word) => message.includes(word)) && message.includes("edited"), `${at}: WhatsApp message is incomplete`);
          await page.close();
        }

        // A long garage name hides rather than pushing Menu or the language link out.
        for (const width of [320, 390, 1440]) {
          for (const long of [false, true]) {
            const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
            await page.goto(new URL(home, base).href);
            if (long) await page.locator(".header .wordmark-name").evaluate((node, html) => { node.innerHTML = html; }, lang === "ar" ? "مركز النخبة المتقدم <span>لصيانة وإصلاح السيارات</span>" : "Al Noor Automotive <span>Engineering Works</span>");
            const state = await page.evaluate(() => {
              const inside = (node) => { const box = node.getBoundingClientRect(); return box.left >= 0 && box.right <= window.innerWidth; };
              const logo = document.querySelector(".header .wordmark-logo").getBoundingClientRect();
              const name = document.querySelector(".header .wordmark-name").getBoundingClientRect();
              const mark = document.querySelector(".header .wordmark").getBoundingClientRect();
              const actions = document.querySelector(".header-actions").getBoundingClientRect();
              const hidden = name.top >= mark.bottom - 1;
              return {
                actions: [...document.querySelectorAll(".header-lang, .header-menu")].every(inside),
                name: hidden || (name.left >= mark.left - 1 && name.right <= mark.right + 1 && Math.abs(name.top - logo.top) < 8 && (name.right <= actions.left || name.left >= actions.right)),
                hidden,
                wide: document.documentElement.scrollWidth > window.innerWidth + 1,
              };
            });
            const at = `${lang} header at ${width}px, ${long ? "long" : "own"} name`;
            check(state.actions && state.name && !state.wide, `${at}: ${JSON.stringify(state)}`);
            if (!long && width >= 390) check(!state.hidden, `${at}: the name should show`);
            await page.close();
          }
        }

        // The open line arrives after the page does, without moving anything.
        for (const width of [320, 390, 1440]) {
          const places = [];
          for (const scripts of [false, true]) {
            const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce", javaScriptEnabled: scripts });
            const page = await context.newPage();
            // A Thursday evening: "closed, opens Saturday" is the longest line.
            if (scripts) await page.clock.setFixedTime(new Date("2026-12-31T16:00:00Z"));
            await page.goto(new URL(home, base).href);
            await page.evaluate(() => document.fonts.ready);
            if (scripts) await page.locator(".opening-status [data-open='false']").waitFor();
            places.push(await page.locator(".scene-opening :is(h1, p, .btn, .opening-status)").evaluateAll((nodes) => nodes.map((node) => { const box = node.getBoundingClientRect(); return [Math.round(box.top), Math.round(box.height)]; })));
            await context.close();
          }
          check(JSON.stringify(places[0]) === JSON.stringify(places[1]), `${lang} open line at ${width}px: layout moved ${JSON.stringify(places)}`);
        }
      }
    });

    await part("scenes", async () => {
      // Scrolling: rest, lights down, lights up.
      const reader = await browser.newPage();
      const brightest = (png) => reader.evaluate(async (data) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
        const context = new OffscreenCanvas(image.width, image.height).getContext("2d");
        context.drawImage(image, 0, 0);
        const pixels = context.getImageData(0, 0, image.width, image.height).data;
        let max = 0;
        for (let index = 0; index < pixels.length; index += 4) max = Math.max(max, pixels[index], pixels[index + 1], pixels[index + 2]);
        return max;
      }, png.toString("base64"));
      for (const lang of LANGS) {
        const url = new URL(homePath(lang), base).href;
        for (const [width, height] of [[1440, 900], [1366, 768], [1280, 720]]) {
          const page = await browser.newPage({ viewport: { width, height } });
          await page.goto(url, { waitUntil: "load" });
          await page.waitForTimeout(2100);
          const tracks = await page.locator(".track").evaluateAll((nodes) => nodes.map((node) => ({ name: node.classList[1], top: node.offsetTop, height: node.offsetHeight, panel: node.firstElementChild.offsetHeight })));
          const at = `${lang} home at ${width}x${height}`;
          check(tracks.every(({ panel }) => panel === height), `${at}: a scene does not fit the screen`);
          for (const [index, share] of [[0, 0.12], [2, 0.3], [3, 0.3]]) {
            const { name, top } = tracks[index];
            const scene = page.locator(`.${name} .scene`);
            for (const part of [0, share]) {
              await scrollTop(page, top + part * height);
              const box = await scene.boundingBox();
              check(Math.abs(box.y) <= 1 && await shade(scene) < 0.01, `${at}: ${name} should rest fully lit at ${part} of a screen`);
            }
          }
          for (let index = 0; index < tracks.length - 1; index += 1) {
            const from = tracks[index];
            for (const step of [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95]) {
              await scrollTop(page, from.top + from.height - height + step * height);
              const seam = Math.round((1 - step) * height);
              const clip = { x: 0, y: Math.max(0, seam - 40), width, height: Math.min(height, seam + 40) - Math.max(0, seam - 40) };
              const light = await brightest(await page.screenshot({ clip }));
              check(light <= 24, `${at}: the seam after ${from.name} shows at ${step} (brightest ${light})`);
              const dim = await page.locator(".scene-text, .scene-text *:not(.lamp, .lamp *)").evaluateAll((nodes) => nodes.some((node) => Number(getComputedStyle(node).opacity) < 1));
              check(!dim, `${at}: scene text is faded at ${step} after ${from.name}`);
            }
            // Halfway, both pictures are dark.
            await scrollTop(page, from.top + from.height - height / 2);
            for (const name of [from.name, tracks[index + 1].name]) check(await shade(page.locator(`.${name} .scene`)) > 0.95, `${at}: ${name} should be dark halfway`);
          }
          await page.close();
        }

        // The booking button and the menu record history; Back and Forward return to the right place.
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        await page.goto(url, { waitUntil: "load" });
        const top = (selector) => page.locator(selector).evaluate((node) => Math.abs(node.getBoundingClientRect().top));
        // The open line appears once the page has taken over from the prerendered one.
        await page.locator(".opening-status [data-open]:not([data-open='unknown'])").waitFor();
        await page.locator(".scene-opening .btn").click();
        await settled(page);
        check(page.url() === `${url}#quote` && await top("#quote") <= 2, `${lang} home: the booking button should land on #quote`);
        check(await page.evaluate(() => document.activeElement?.id) === "quote-name", `${lang} home: the booking button should focus the name field`);
        await page.goBack();
        await settled(page);
        check(page.url() === url && await page.evaluate(() => window.scrollY) <= 2, `${lang} home: Back from #quote should return to the top`);
        await page.goForward();
        await settled(page);
        check(page.url() === `${url}#quote` && await top("#quote") <= 2, `${lang} home: Forward should return to #quote`);
        await page.goBack();
        await settled(page);
        const menu = page.locator(".header-menu");
        const drawn = () => menu.evaluate((node) => [node.textContent, node.querySelectorAll("svg path, svg line").length, node.getAttribute("aria-expanded")].join());
        check(await drawn() === ",3,false" && await menu.getAttribute("aria-label"), `${lang} home: the closed menu button should be three lines with a name`);
        await menu.click();
        check(await drawn() === ",2,true", `${lang} home: the open menu button should be a cross`);
        await page.locator("#site-menu a[href='#services']").click();
        await settled(page);
        const services = page.locator(".scene-services");
        check(page.url() === `${url}#services` && await top(".scene-services") <= 2 && await shade(services) < 0.01, `${lang} home: the menu should land on lit services`);
        await page.goBack();
        await settled(page);
        check(await page.evaluate(() => window.scrollY) <= 2, `${lang} home: Back from #services should return to the top`);
        await page.goForward();
        await settled(page);
        check(await top(".scene-services") <= 2 && await shade(services) < 0.01, `${lang} home: Forward should return to lit services`);
        await page.close();

        // Without view timelines, with reduced motion or on a short screen: plain sections, no empty track.
        for (const [name, options, strip] of [["reduced motion", { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" }], ["a short screen", { viewport: { width: 1440, height: 640 } }], ["no view timelines", { viewport: { width: 1440, height: 900 } }, true]]) {
          const context = await browser.newContext(options);
          const page = await context.newPage();
          // Stands in for an older browser: the feature query no longer matches.
          if (strip) await page.route("**/*.css", async (route) => {
            const response = await route.fetch();
            await route.fulfill({ response, body: (await response.text()).replace(/animation-timeline:\s*view\(\)\)/g, "animation-timeline:none-such())") });
          });
          await page.goto(url, { waitUntil: "load" });
          const plain = await page.locator(".track").evaluateAll((nodes) => nodes.every((node) => {
            const scene = node.firstElementChild;
            return Math.abs(node.offsetHeight - scene.offsetHeight) <= 1 && getComputedStyle(scene).position !== "sticky" && [...node.querySelectorAll(".veil, .edge")].every((layer) => getComputedStyle(layer).display === "none");
          }));
          check(plain, `${lang} home, ${name}: scenes should be plain sections with no empty track`);
          await context.close();
        }
      }
      await reader.close();
    });

    await part("steps", async () => {
      // One gesture, one scene: real wheel and key input.
      for (const lang of LANGS) {
        const url = new URL(homePath(lang), base).href;
        const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
        const at = `${lang} home steps`;
        const open = async () => {
          await page.goto("about:blank");
          await page.goto(url, { waitUntil: "load" });
          await page.locator(".opening-status [data-open]:not([data-open='unknown'])").waitFor();
          await page.mouse.move(400, 400);
        };
        const y = () => page.evaluate(() => window.scrollY);
        const tops = () => page.locator(".track").evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top + window.scrollY)));
        const rest = () => page.waitForTimeout(MOVE_MS + HOLD_MS + QUIET_MS + 150);
        const lands = async (index, how) => {
          const want = (await tops())[index];
          check(Math.abs(await y() - want) <= 1, `${at}: ${how} should land on scene ${index + 1} at ${want}, is at ${await y()}`);
        };
        const lit = async (name, how) => check(await shade(page.locator(`.scene-${name}`)) < 0.01, `${at}: ${how} is not fully lit`);

        await open();
        // Sent without waiting for each answer: waiting stretches the 0.4 second spin to more than 1.5 seconds.
        const spin = [];
        for (let notch = 0; notch < 25; notch += 1) {
          spin.push(page.mouse.wheel(0, 120));
          await page.waitForTimeout(16);
        }
        await Promise.all(spin);
        await rest();
        await lands(1, "25 fast notches");
        await lit("found", "25 fast notches");
        await page.mouse.wheel(0, 120);
        await rest();
        await lands(2, "a new gesture");
        await lit("services", "a new gesture");

        // All eight names are on the screen. The services checks below read each line and picture.
        const rows = await page.locator(".scene-services .service-name").evaluateAll((nodes) => nodes.filter((node) => {
          const box = node.getBoundingClientRect();
          return node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && box.height > 0 && box.top >= 0 && box.bottom <= window.innerHeight && box.left >= 0 && box.right <= window.innerWidth;
        }).length);
        check(rows === 8, `${at}: ${rows} of 8 service names are on the screen at 1366x768`);
        check(await page.locator(".scene-services").evaluate((node) => node.offsetHeight === window.innerHeight), `${at}: services does not fit 1366x768`);

        await open();
        // Sent without waiting for each answer, so the 60 events really take about 1.2 seconds.
        const tail = [];
        for (let event = 0, delta = 120; event < 60; event += 1, delta *= 0.93) {
          tail.push(page.mouse.wheel(0, Math.max(1, Math.round(delta))));
          await page.waitForTimeout(20);
        }
        await Promise.all(tail);
        await rest();
        await lands(1, "long momentum");

        // One notch during the hold is remembered: nobody has to scroll again.
        await open();
        await page.mouse.wheel(0, 120);
        await page.waitForTimeout(MOVE_MS + 200);
        await page.mouse.wheel(0, 120);
        await page.waitForTimeout(HOLD_MS + MOVE_MS + 150);
        await lands(2, "a notch during the hold");

        // Somebody who simply keeps scrolling reaches the form without stopping, seeing every scene on the way.
        await open();
        const seen = new Set();
        const all = await tops();
        const started = Date.now();
        while (Date.now() - started < 9000 && await y() <= all[4] + 100) {
          await page.mouse.wheel(0, 120);
          await page.waitForTimeout(200);
          const now = await y();
          all.forEach((top, index) => { if (Math.abs(now - top) <= 1) seen.add(index); });
        }
        check(await y() > all[4] + 100, `${at}: steady scrolling did not reach the form in 9 seconds`);
        check([1, 2, 3, 4].every((index) => seen.has(index)), `${at}: steady scrolling skipped a scene, saw ${[...seen]}`);

        // Reversal during the hold goes back at once.
        await open();
        await page.mouse.wheel(0, 120);
        await page.waitForTimeout(MOVE_MS + 250);
        await lands(1, "one notch");
        await page.mouse.wheel(0, -120);
        await page.waitForTimeout(MOVE_MS + 250);
        await lands(0, "a reversal during the hold");

        // Four steps reach the keys, the fifth gesture enters the form, which scrolls freely.
        await open();
        for (let index = 1; index <= 4; index += 1) {
          await page.mouse.wheel(0, 120);
          await rest();
          await lands(index, `gesture ${index}`);
        }
        const keys = (await tops())[4];
        await page.mouse.wheel(0, 300);
        await page.waitForTimeout(600);
        check(Math.abs(await y() - keys - 300) <= 2, `${at}: the fifth gesture should scroll plainly into the form, moved ${await y() - keys}`);
        await page.mouse.wheel(0, 250);
        await page.waitForTimeout(600);
        check(Math.abs(await y() - keys - 550) <= 2, `${at}: the form does not scroll freely down`);
        await page.mouse.wheel(0, -200);
        await page.waitForTimeout(600);
        check(Math.abs(await y() - keys - 350) <= 2, `${at}: the form does not scroll freely up`);
        await page.mouse.wheel(0, -500);
        await rest();
        await lands(4, "coming up out of the form");
        await page.mouse.wheel(0, -120);
        await rest();
        await lands(3, "up from the keys");

        // Up is as smooth as down: every scene in turn, no dead travel, and never a rest between two scenes.
        await page.evaluate((top) => window.scrollTo({ top: top + 900, behavior: "instant" }), keys);
        await page.evaluate(() => {
          window.frames = [];
          const note = () => {
            window.frames.push([performance.now(), ...[...document.querySelectorAll(".scene")].map((node) => node.getBoundingClientRect().top)]);
            requestAnimationFrame(note);
          };
          note();
        });
        const up = Date.now();
        while (Date.now() - up < 9000 && await y() > 2) {
          await page.mouse.wheel(0, -120);
          await page.waitForTimeout(120);
        }
        const climb = await page.evaluate(() => {
          const height = window.innerHeight;
          const whole = new Set();
          let still = 0;
          let stuck = 0;
          window.frames.forEach((frame, index) => {
            const tops = frame.slice(1);
            tops.forEach((top, scene) => { if (Math.abs(top) <= 1) whole.add(scene); });
            if (!index) return;
            const before = window.frames[index - 1];
            const moved = tops.some((top, scene) => Math.abs(top - before[scene + 1]) > 0.05 && Math.abs(top) < height);
            const between = tops.filter((top) => Math.abs(top) < height - 2).length > 1;
            still = moved || !between ? 0 : still + frame[0] - before[0];
            stuck = Math.max(stuck, still);
          });
          return { whole: whole.size, stuck: Math.round(stuck) };
        });
        check(await y() <= 2 && climb.whole === 5, `${at}: scrolling up steadily should show all five scenes and reach the top, saw ${climb.whole}, is at ${await y()}`);
        check(climb.stuck < 150, `${at}: scrolling up rested ${climb.stuck}ms between two scenes`);

        // The browser may still be easing its own scroll when the last scene takes over.
        await page.evaluate((top) => {
          window.scrollTo({ top: top + 500, behavior: "instant" });
          window.scrollTo({ top: top - 200, behavior: "smooth" });
        }, keys);
        await page.mouse.wheel(0, -200);
        await rest();
        await lands(4, "coming up while the browser is still scrolling");

        // Zoom is never touched.
        await open();
        await page.evaluate(() => window.addEventListener("wheel", (event) => { window.prevented = event.defaultPrevented; }));
        await page.keyboard.down("Control");
        await page.mouse.wheel(0, 120);
        await page.waitForFunction(() => window.prevented !== undefined);
        await page.keyboard.up("Control");
        await page.waitForTimeout(MOVE_MS);
        // Without a real zoom the browser may scroll by the notch itself, but never to the next scene.
        check(await page.evaluate(() => window.prevented === false) && await y() <= 120, `${at}: ctrl+wheel was taken over`);

        // Page keys and Space step; arrows stay native; history still works.
        await open();
        for (const [key, index] of [["PageDown", 1], ["Space", 2], ["Shift+Space", 1], ["PageUp", 0]]) {
          await page.keyboard.press(key);
          await rest();
          await lands(index, key);
        }
        await page.keyboard.press("ArrowDown");
        await page.waitForTimeout(700);
        const nudged = await y();
        check(nudged > 0 && nudged < 120, `${at}: ArrowDown should scroll natively, is at ${nudged}`);
        await open();
        await page.locator(".scene-opening .btn").click();
        await settled(page);
        await page.goBack();
        await settled(page);
        check(await y() <= 2, `${at}: Back should return to the top`);
        await page.mouse.wheel(0, 120);
        await rest();
        await lands(1, "a gesture after Back");
        await page.close();

        // On a phone the last row clears the call bar.
        const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
        await phone.goto(url, { waitUntil: "load" });
        await phone.locator(".scene-services").evaluate((node) => window.scrollTo({ top: node.getBoundingClientRect().bottom + window.scrollY - window.innerHeight, behavior: "instant" }));
        const clear = await phone.evaluate(() => document.querySelector(".scene-column li:last-child").getBoundingClientRect().bottom <= document.querySelector(".sticky-bar").getBoundingClientRect().top);
        check(clear, `${at}: the last service is under the call bar`);
        await phone.close();
      }
    });

    await part("services", async () => {
      // Services, with a mouse on a wide screen: each name brings its own line and photograph.
      for (const lang of LANGS) {
        const url = new URL(`${homePath(lang)}#services`, base).href;
        const slugs = SERVICE_SLUGS;
        for (const [width, height] of [[1366, 768], [1280, 720], [1366, 641], [1280, 580]]) {
          const at = `${lang} services at ${width}x${height}`;
          const context = await browser.newContext({ viewport: { width, height } });
          const page = await context.newPage();
          await page.goto(url, { waitUntil: "load" });
          await settled(page);
          const links = page.locator(".scene-services li a");
          check(await links.count() === 8, `${at}: needs eight links`);
          await page.waitForFunction(() => [...document.querySelectorAll(".service-shot img")].every((img) => img.complete && img.naturalWidth > 0), null, { timeout: 10000 }).catch(() => problems.push(`${at}: the photographs were not fetched ahead of a choice`));
          // What a visitor sees: every name on screen, one help line inked, one photograph on top.
          const seen = () => page.locator(".scene-services").evaluate((scene) => {
            const inside = (node) => { const box = node.getBoundingClientRect(); return box.height > 0 && box.top >= 0 && box.bottom <= window.innerHeight && box.left >= 0 && box.right <= window.innerWidth; };
            const inked = (node) => !/(, 0\)|\/ 0\))$/.test(getComputedStyle(node).color);
            const helps = [...scene.querySelectorAll(".service-help")];
            const shots = [...scene.querySelectorAll(".service-shot")];
            // Painted order: whatever is not clear, highest layer first, then later in the page.
            const layer = (node) => Number(getComputedStyle(node).zIndex) || 0;
            const top = shots.filter((node) => Number(getComputedStyle(node).opacity) > 0).sort((a, b) => layer(a) - layer(b)).at(-1);
            const img = top?.querySelector("img");
            return {
              names: [...scene.querySelectorAll(".service-name")].filter(inside).length,
              rows: Math.min(...[...scene.querySelectorAll("li a")].map((node) => node.getBoundingClientRect().height)),
              help: helps.map((node, index) => (inked(node) && inside(node) ? index : -1)).filter((index) => index >= 0),
              photo: top?.dataset.service,
              solid: Boolean(top) && getComputedStyle(top).opacity === "1" && getComputedStyle(top).backgroundColor === "rgb(7, 7, 8)",
              loaded: Boolean(img?.complete && img.naturalWidth > 0 && img.currentSrc.includes(`/${top.dataset.service}-`)),
              wide: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });
          const shows = async (index, how) => {
            await page.waitForTimeout(500);
            const state = await seen();
            check(state.names === 8 && state.rows >= 44 && !state.wide, `${at}, ${how}: ${JSON.stringify(state)}`);
            check(state.help.length === 1 && state.help[0] === index, `${at}, ${how}: help lines shown ${JSON.stringify(state.help)}, want ${index}`);
            check(state.photo === slugs[index] && state.solid && state.loaded, `${at}, ${how}: photograph is ${state.photo}, want ${slugs[index]} loaded and whole`);
          };
          await shows(0, "at first");
          for (let index = 7; index >= 0; index -= 1) {
            await links.nth(index).hover();
            await shows(index, `hover ${slugs[index]}`);
          }
          for (const index of [1, 2, 3, 4, 5, 6, 7, 0]) await links.nth(index).hover();
          await links.nth(5).hover();
          await shows(5, "after crossing the names quickly");
          await page.mouse.move(lang === "ar" ? 100 : width - 100, height / 2);
          await shows(5, "after leaving the list");
          await links.first().focus();
          await page.keyboard.press("Tab");
          await page.keyboard.press("Shift+Tab");
          for (let index = 0; index < 8; index += 1) {
            if (index) await page.keyboard.press("Tab");
            await shows(index, `keyboard focus on ${slugs[index]}`);
            check(await links.nth(index).evaluate((node) => node.matches(":focus-visible") && getComputedStyle(node).outlineStyle !== "none"), `${at}: no focus ring on ${slugs[index]}`);
          }
          const { violations } = await new AxeBuilder({ page }).include(".scene-services").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
          for (const { id, nodes } of violations) problems.push(`${at}: axe ${id} on ${nodes.slice(0, 3).map(({ target }) => target.join(" ")).join(" | ")}`);
          for (const index of width === 1366 ? slugs.keys() : []) {
            await page.goto(url, { waitUntil: "load" });
            await settled(page);
            await links.nth(index).click();
            await page.waitForURL((now) => now.pathname === servicePath(lang, slugs[index]), { timeout: 5000 }).catch(() => problems.push(`${at}: one click on ${slugs[index]} did not open its page`));
          }
          await context.close();
        }

        // Reduced motion: the change is there at the next frame, with nothing running.
        const still = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" });
        await still.goto(url, { waitUntil: "load" });
        await still.waitForFunction(() => [...document.querySelectorAll(".service-shot img")].every((img) => img.complete && img.naturalWidth > 0));
        await still.locator(".scene-services li a").nth(3).focus();
        await still.waitForFunction(() => document.querySelector(".service-shot.is-chosen").dataset.service === "oil-change");
        check(await still.evaluate(() => document.getAnimations().length) === 0, `${lang} services, reduced motion: the change is animated`);
        await still.close();

        // Phones and touch tablets: eight photographs, names and lines, no choosing step.
        for (const [width, height, scripts] of [[390, 844, true], [1024, 768, true], [390, 844, false], [1366, 768, false]]) {
          const at = `${lang} service grid at ${width}x${height}${scripts ? "" : " without JavaScript"}`;
          const context = await browser.newContext({ viewport: { width, height }, javaScriptEnabled: scripts, hasTouch: scripts, isMobile: scripts });
          const page = await context.newPage();
          await page.goto(url, { waitUntil: "load" });
          const tiles = page.locator(".scene-services li");
          for (let index = 0; index < 8; index += 1) {
            const tile = tiles.nth(index);
            await tile.scrollIntoViewIfNeeded();
            const image = tile.locator("img");
            await image.evaluate((img) => img.decode()).catch(() => problems.push(`${at}: photograph ${index + 1} did not load`));
            check(await image.isVisible() && await tile.locator(".service-name").isVisible(), `${at}: tile ${index + 1} is not shown`);
            check(await tile.locator(".service-help").evaluate((node) => node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && !/(, 0\)|\/ 0\))$/.test(getComputedStyle(node).color)), `${at}: help line ${index + 1} is not shown`);
            check(await tile.locator("a").getAttribute("href") === servicePath(lang, slugs[index]), `${at}: tile ${index + 1} links elsewhere`);
          }
          check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${at}: scrolls sideways`);
          if (width === 1024) check(await page.locator(".scene-services").evaluate((node) => node.offsetHeight <= window.innerHeight + 1), `${at}: the grid does not fit one screen`);
          await context.close();
        }
      }
    });

    await part("phones", async () => {
      // Short phones: the open line is left out rather than put under the call bar.
      for (const lang of LANGS) {
        for (const [width, height] of [[320, 640], [360, 640], [390, 664], [320, 690], [360, 690], [360, 740], [390, 844]]) {
          const page = await browser.newPage({ viewport: { width, height } });
          await page.goto(new URL(homePath(lang), base).href);
          await page.waitForTimeout(200);
          const clear = await page.evaluate(() => {
            const line = document.querySelector(".opening-status").getBoundingClientRect();
            return !line.height || line.bottom <= document.querySelector(".sticky-bar").getBoundingClientRect().top + 1;
          });
          check(clear, `${lang} home at ${width}x${height}: the open line is under the call bar`);
          await page.close();
        }
      }

      const page = await browser.newPage();
      await page.goto(new URL(withBase("/?service=brake-repairs#quote"), base).href);
      await page.waitForTimeout(150);
      check(await page.locator("#quote select[name='service']").inputValue() === "brake-repairs", "Service link did not preselect the enquiry form");
      check(await page.locator("#quote details").evaluate((node) => node.open), "Service link did not open the car details");
      await page.goto(new URL(withBase("/no-such-page/"), base).href);
      check(await page.getByText("Page not found").count() > 0, "Unknown address did not show the 404 page");
    });
  } finally {
    await browser.close();
  }
});

if (problems.length) {
  console.error([...new Set(problems)].join("\n"));
  process.exitCode = 1;
} else if (asked.length) {
  console.log(`Verified ${RUN.join(", ")} in ${LANGS.join(" and ")}.`);
} else {
  console.log(`Verified ${allRoutes().length} pages at two sizes, the checker in both languages, the home sign links and verdicts, the checker to form handover, the header name, the open line, the scroll between scenes, history, one scene per gesture, the services list, reduced motion, anchors, keyboard focus, and the enquiry form.`);
}
