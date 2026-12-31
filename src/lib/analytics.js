const EVENT_PREFIX = "garage:";
const EVENT_NAMES = new Set([
  "quote_cta_clicked",
  "enquiry_form_started",
  "enquiry_validation_failed",
  "enquiry_validated",
  "whatsapp_handoff_clicked",
  "direct_whatsapp_clicked",
  "call_clicked",
  "google_reviews_clicked",
]);
const META_KEYS = new Set(["lang", "pageType", "serviceId", "placement"]);
const recentEvents = new Set();

export function track(name, details = {}) {
  if (!EVENT_NAMES.has(name)) return null;
  const meta = Object.fromEntries(Object.entries(details).filter(([key, value]) => META_KEYS.has(key) && value));
  const payload = {
    event: name,
    ...meta,
  };

  if (typeof window === "undefined" || typeof window.__garageAnalyticsSink !== "function") return payload;
  const dedupeKey = `${name}:${JSON.stringify(meta)}`;
  if (recentEvents.has(dedupeKey)) return payload;
  recentEvents.add(dedupeKey);
  window.__garageAnalyticsSink(payload);
  window.dispatchEvent(new CustomEvent(`${EVENT_PREFIX}${name}`, { detail: payload }));
  return payload;
}

