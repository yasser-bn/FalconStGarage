import { CHECKER_COPY, LEVELS, SYMPTOMS } from "../content/symptoms.js";
import { homePath } from "./routes.js";

/**
 * Turns picked signs into one result. The most serious sign sets the level,
 * and services are ordered by their most serious sign, then by how many signs
 * point to them. `lamps` holds the most serious level per service. Unknown ids are ignored. Returns null when nothing is picked.
 */
export function assess(ids) {
  const picked = SYMPTOMS.filter(({ id }) => ids.includes(id));
  if (!picked.length) return null;
  const rank = (level) => LEVELS.indexOf(level);
  const services = new Map();
  for (const { service, level } of picked) {
    const entry = services.get(service) || { service, rank: rank(level), count: 0 };
    entry.rank = Math.min(entry.rank, rank(level));
    entry.count += 1;
    services.set(service, entry);
  }
  return {
    level: LEVELS[Math.min(...picked.map(({ level }) => rank(level)))],
    signs: picked.sort((a, b) => rank(a.level) - rank(b.level)),
    lamps: Object.fromEntries([...services.values()].map(({ service, rank: worst }) => [service, LEVELS[worst]])),
    services: [...services.values()].sort((a, b) => a.rank - b.rank || b.count - a.count).map(({ service }) => service),
  };
}

export function buildCheckMessage({ lang = "en", result, serviceTitle }) {
  const t = CHECKER_COPY[lang];
  return [
    t.messageHeading,
    `${t.messageUrgency}: ${t.levels[result.level].title}`,
    `${t.messageService}: ${serviceTitle}`,
    `${t.messageSigns}:`,
    ...result.signs.map((sign) => `- ${sign[lang]}`),
  ].join("\n");
}

/** The sign named by /check/?sign=<id>, or "" for none or an unknown one. */
export function readRequestedSign(search = "") {
  const value = new URLSearchParams(search).get("sign");
  return SYMPTOMS.some(({ id }) => id === value) ? value : "";
}

/** The home enquiry form, carrying the leading service and every picked sign. */
export function enquiryHref({ lang = "en", result }) {
  const query = new URLSearchParams([["service", result.services[0]], ...result.signs.map(({ id }) => ["sign", id])]);
  return `${homePath(lang)}?${query}#quote`;
}

/** Every known sign in the address, once each. */
export function readRequestedSigns(search = "") {
  const known = new URLSearchParams(search).getAll("sign").filter((value) => SYMPTOMS.some(({ id }) => id === value));
  return [...new Set(known)];
}

/** The signs in the visitor's words, most urgent first, whole lines up to the field's limit. */
export function describeSigns(ids, lang = "en", limit = 500) {
  let text = "";
  for (const sign of assess(ids)?.signs ?? []) {
    const next = text ? `${text}\n${sign[lang]}` : sign[lang];
    if (next.length <= limit) text = next;
  }
  return text;
}
