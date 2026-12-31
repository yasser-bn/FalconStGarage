import { SERVICE_SLUGS, homePath } from "./routes.js";

export function isKnownServiceSlug(value) {
  return typeof value === "string" && SERVICE_SLUGS.includes(value);
}

export function readRequestedService(search = "") {
  const value = new URLSearchParams(search).get("service");
  return isKnownServiceSlug(value) ? value : "";
}

export function quoteHref({ lang = "en", pathname = "/", serviceSlug = "" } = {}) {
  const current = pathname.split("?")[0].replace(/\/+$/, "") || "/";
  const isHome = current === "/" || current === "/ar";
  if (isHome) return serviceSlug && isKnownServiceSlug(serviceSlug) ? `?service=${encodeURIComponent(serviceSlug)}#quote` : "#quote";
  const query = serviceSlug && isKnownServiceSlug(serviceSlug) ? `?service=${encodeURIComponent(serviceSlug)}` : "";
  return `${homePath(lang)}${query}#quote`;
}
