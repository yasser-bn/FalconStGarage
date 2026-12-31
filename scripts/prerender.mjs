import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";
import { withBase, withoutBase } from "../src/lib/base.js";
import { homePhoto, UPRIGHT } from "../src/content/photos.js";
import { allRoutes } from "../src/lib/routes.js";
import { SITE_ORIGIN } from "../src/lib/siteOrigin.js";

const escape = (value) => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const named = (name, content) => content && `<meta name="${name}" content="${escape(content)}" />`;
const property = (name, content) => content && `<meta property="${name}" content="${escape(content)}" />`;
const link = (attributes, href) => href && `<link ${attributes} href="${escape(href)}" />`;

const FONTS = { en: ["stix-two-text-regular", "epilogue-variable"], ar: ["noto-naskh-arabic", "ibm-plex-sans-arabic-400"] };
// Only the opening photograph is fetched early.
function openingPreloads() {
  const { srcSet, sources: [phone] } = homePhoto("opening");
  return [[UPRIGHT, phone.srcSet, "100vw"], ["(min-width: 64.01rem), (min-width: 40.01rem) and (orientation: landscape)", srcSet, "122vh"]]
    .map(([media, set, sizes]) => `<link rel="preload" as="image" media="${media}" imagesrcset="${set}" imagesizes="${sizes}" fetchpriority="high" />`);
}

function headTags(route, page) {
  const isHome = withoutBase(route) === "/" || withoutBase(route) === "/ar/";
  return [
    `<title>${escape(page.title)}</title>`,
    named("description", page.description),
    page.noindex && named("robots", "noindex, follow"),
    link('rel="canonical"', page.canonical),
    link('rel="alternate" hreflang="en"', page.alternate.en),
    link('rel="alternate" hreflang="ar"', page.alternate.ar),
    link('rel="alternate" hreflang="x-default"', page.alternate.en),
    property("og:type", "website"),
    property("og:site_name", page.siteName),
    property("og:locale", page.ogLocale),
    property("og:title", page.title),
    property("og:description", page.description),
    property("og:url", page.ogUrl),
    property("og:image", page.ogImage),
    named("twitter:card", "summary_large_image"),
    ...FONTS[page.lang].map((font) => `<link rel="preload" href="${withBase(`/fonts/${font}.woff2`)}" as="font" type="font/woff2" crossorigin />`),
    ...(isHome ? openingPreloads() : []),
  ].filter(Boolean).join("\n    ");
}

// Replacer functions keep "$&" and similar sequences in the copy literal.
const renderDocument = (template, route, page) => template
  .replace(/<html\b[^>]*>/i, () => `<html lang="${page.lang}" dir="${page.dir}">`)
  .replace(/<!--meta-->[\s\S]*<!--\/meta-->/, () => headTags(route, page))
  .replace('<div id="root"></div>', () => `<div id="root">${page.appHtml}</div>`);

try {
  const routes = allRoutes();
  const template = await readFile("dist/index.html", "utf8");
  if (!template.includes("<!--meta-->")) throw new Error("dist/index.html has no <!--meta--> block. Run `vite build` first.");
  const vite = await createServer({ appType: "custom", logLevel: "error", server: { middlewareMode: true, ws: false } });
  try {
    const { render } = await vite.ssrLoadModule("/src/entry-server.jsx");
    for (const route of routes) {
      const folder = `dist${withoutBase(route)}`;
      await mkdir(folder, { recursive: true });
      await writeFile(`${folder}index.html`, renderDocument(template, route, render(route)));
    }
    await writeFile("dist/404.html", renderDocument(template, "/404/", render(withBase("/404/"))));
  } finally {
    await vite.close();
  }

  if (SITE_ORIGIN) {
    const robots = await readFile("dist/robots.txt", "utf8");
    await writeFile("dist/robots.txt", `${robots.trim()}\n\nSitemap: ${SITE_ORIGIN}${withBase("/sitemap.xml")}\n`);
    const urls = routes.map((route) => `  <url><loc>${SITE_ORIGIN}${route}</loc></url>`).join("\n");
    await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  } else {
    console.warn("SITE_URL is not set: pages are marked noindex and no sitemap was written.");
  }
  console.log(`Prerendered ${routes.length} pages.`);
} catch (error) {
  console.error(`Prerender failed: ${error.message}`);
  process.exitCode = 1;
}
