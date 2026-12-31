// Saves full-page screenshots to screenshots/, README pictures to docs/images/
// and the social card to public/images/og.jpg.
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { withBase } from "../src/lib/base.js";
import { pool, withSite } from "./lib-preview.mjs";

const ROUTES = { home: "/", check: "/check/", service: "/services/brake-repairs/", contact: "/contact/" };
const SIZES = { desktop: [1440, 900], tablet: [900, 900], mobile: [390, 844] };

await mkdir("screenshots", { recursive: true });
await withSite(process.env.SCREENSHOT_URL, async (base) => {
  const browser = await chromium.launch();
  const open = async (path, [width, height]) => {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    await page.goto(new URL(withBase(path), base).href, { waitUntil: "load" });
    // Bring lazy images into view before a full-page capture.
    await page.evaluate(async () => {
      for (const image of document.images) image.loading = "eager";
      await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
      await document.fonts.ready;
    });
    await page.waitForTimeout(200);
    return page;
  };
  try {
    const jobs = Object.entries(ROUTES).flatMap(([name, route]) => Object.entries(SIZES).flatMap(([size, viewport]) => ["en", "ar"].map((lang) => ({ name, route, size, viewport, lang }))));
    await pool(jobs, async ({ name, route, size, viewport, lang }) => {
      const page = await open(lang === "ar" ? `/ar${route}` : route, viewport);
      await page.screenshot({ path: `screenshots/${name}-${size}-${lang}.png`, fullPage: true });
      await page.close();
    });
    // README pictures: the checker with a serious sign picked.
    await mkdir("docs/images", { recursive: true });
    for (const [file, path, viewport] of [["checker-en", "/check/", SIZES.desktop], ["checker-ar", "/ar/check/", SIZES.desktop], ["checker-mobile", "/check/", SIZES.mobile]]) {
      const page = await open(path, viewport);
      for (const id of ["soft-pedal", "pulls"]) await page.locator(`.ws-check input[value="${id}"]`).check();
      if (viewport === SIZES.desktop) await page.locator("#check").evaluate((section) => window.scrollTo({ top: section.offsetTop - 40, behavior: "instant" }));
      await page.waitForTimeout(300);
      await page.screenshot({ path: `docs/images/${file}.png` });
      await page.close();
    }
    const card = await open("/", [1200, 630]);
    await card.addStyleTag({ content: ".scene .btn, .opening-status, .header-actions { visibility: hidden }" });
    await card.screenshot({ path: "public/images/og.jpg", type: "jpeg", quality: 86 });
  } finally {
    await browser.close();
  }
});
console.log("Saved screenshots/ and public/images/og.jpg");
