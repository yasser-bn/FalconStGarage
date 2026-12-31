function readOrigin(value = typeof process !== "undefined" ? process.env.SITE_URL : "") {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export const SITE_ORIGIN = readOrigin();

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return SITE_ORIGIN ? `${SITE_ORIGIN}${normalized}` : normalized;
}

export function isApprovedOrigin(value) {
  return readOrigin(value) !== null;
}
