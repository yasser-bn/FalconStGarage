import { renderToString } from "react-dom/server";
import App from "./App";
import { BUSINESS, CONFIG } from "./content/copy";
import { pageMeta } from "./lib/meta";
import { withBase } from "./lib/base";
import { alternatePath, parseRoute } from "./lib/routes";
import { absoluteUrl, SITE_ORIGIN } from "./lib/siteOrigin";

export function render(pathname) {
  const route = parseRoute(pathname);
  const { lang } = route;
  const other = alternatePath(pathname);
  const absolute = (path) => (SITE_ORIGIN && route.known ? absoluteUrl(path) : null);
  return {
    appHtml: renderToString(<App initialPath={pathname} />),
    ...pageMeta(route),
    lang,
    dir: lang === "ar" ? "rtl" : "ltr",
    siteName: BUSINESS[lang],
    ogLocale: `${lang}_${CONFIG.countryCode}`,
    canonical: absolute(route.pathname),
    alternate: { en: absolute(lang === "en" ? route.pathname : other), ar: absolute(lang === "ar" ? route.pathname : other) },
    ogUrl: absolute(route.pathname),
    ogImage: SITE_ORIGIN ? absoluteUrl(withBase("/images/og.jpg")) : null,
    noindex: !SITE_ORIGIN || !route.known,
  };
}
