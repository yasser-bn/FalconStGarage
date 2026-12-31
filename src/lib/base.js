/** "/garage/" or "garage" becomes "/garage". A site at the start of its domain has no base path. */
export function cleanBase(value) {
  const path = String(value || "").replace(/^\/+|\/+$/g, "");
  return path ? `/${path}` : "";
}

/** The folder the site is served from. Vite knows it in the browser, BASE_PATH sets it for the scripts. */
export const BASE_PATH = cleanBase(import.meta.env ? import.meta.env.BASE_URL : process.env.BASE_PATH);

export const withBase = (path) => `${BASE_PATH}${path}`;

export function withoutBase(path) {
  return BASE_PATH && (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) ? path.slice(BASE_PATH.length) || "/" : path;
}
