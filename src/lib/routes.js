import { withBase, withoutBase } from "./base.js";

export const SERVICE_SLUGS = [
  "oil-change",
  "brake-repairs",
  "engine-diagnostics",
  "battery-replacement",
  "tyres-wheels",
  "suspension",
  "roadworthy",
  "air-conditioning",
];

export const ROUTES = {
  home: "/",
  about: "/about/",
  contact: "/contact/",
  check: "/check/",
  collection: "/collection-and-repair/",
  privacy: "/privacy/",
  terms: "/terms/",
};

const PAGE_TYPES = new Set(["home", "about", "contact", "check", "collection", "privacy", "terms", "service"]);

function normalizePath(pathname = "/") {
  const path = pathname.split("?")[0].split("#")[0] || "/";
  if (path === "/") return "/";
  return `/${path.replace(/^\/+|\/+$/g, "")}/`;
}

export function homePath(lang = "en") {
  return withBase(lang === "ar" ? "/ar/" : "/");
}

export function pagePath(lang, page) {
  const path = ROUTES[page] || ROUTES.home;
  return withBase(lang === "ar" ? `/ar${path}` : path);
}

export function servicePath(lang, slug) {
  return withBase(`${lang === "ar" ? "/ar" : ""}/services/${slug}/`);
}

export function parseRoute(pathname = "/") {
  const normalized = normalizePath(withoutBase(pathname));
  const isAr = normalized === "/ar/" || normalized.startsWith("/ar/");
  const localPath = isAr ? normalized.slice(3) || "/" : normalized;
  let pageType = "home";
  let slug = null;

  if (localPath === "/about/") pageType = "about";
  else if (localPath === "/contact/") pageType = "contact";
  else if (localPath === "/check/") pageType = "check";
  else if (localPath === "/collection-and-repair/") pageType = "collection";
  else if (localPath === "/privacy/") pageType = "privacy";
  else if (localPath === "/terms/") pageType = "terms";
  else if (localPath.startsWith("/services/")) {
    pageType = "service";
    slug = localPath.split("/")[2] || null;
  } else if (localPath !== "/") {
    pageType = "unknown";
  }

  const known = pageType !== "unknown" && PAGE_TYPES.has(pageType) && (pageType !== "service" || SERVICE_SLUGS.includes(slug));
  return { lang: isAr ? "ar" : "en", pageType, slug, known, pathname: withBase(normalized) };
}

export function alternatePath(pathname = "/") {
  const route = parseRoute(pathname);
  const nextLang = route.lang === "ar" ? "en" : "ar";
  if (route.pageType === "service" && route.slug) return servicePath(nextLang, route.slug);
  if (route.pageType === "home") return homePath(nextLang);
  if (ROUTES[route.pageType]) return pagePath(nextLang, route.pageType);
  return homePath(nextLang);
}

export function allRoutes() {
  return [
    pagePath("en", "home"),
    pagePath("ar", "home"),
    ...["about", "contact", "check", "collection", "privacy", "terms"].flatMap((page) => [pagePath("en", page), pagePath("ar", page)]),
    ...SERVICE_SLUGS.flatMap((slug) => [servicePath("en", slug), servicePath("ar", slug)]),
  ];
}
