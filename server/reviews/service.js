import { isConfigured, reviewsConfig } from "./config.js";
import { createCache, FRESHNESS_MS } from "./cache.js";
import { fetchGoogleReviews } from "./googleClient.js";
import { mapReviews } from "./mapReviews.js";

const cacheByConfig = new Map();

function cacheFor(config) {
  const key = `${config.cacheDriver}:${config.cacheUrl}`;
  if (!cacheByConfig.has(key)) cacheByConfig.set(key, createCache(config));
  return cacheByConfig.get(key);
}

export async function publicReviews(env = process.env) {
  const config = reviewsConfig(env);
  if (!isConfigured(config)) return { status: "disabled", rating: null, count: 0, reviews: [], fetchedAt: null };
  const cached = await cacheFor(config).get();
  if (!cached) return { status: "error", rating: null, count: 0, reviews: [], fetchedAt: null };
  return { status: Date.now() - Date.parse(cached.fetchedAt) > FRESHNESS_MS ? "stale" : "ok", ...cached };
}

export async function refreshReviews(env = process.env) {
  const config = reviewsConfig(env);
  if (!isConfigured(config)) return { status: "disabled", rating: null, count: 0, reviews: [], fetchedAt: null };
  const data = mapReviews(await fetchGoogleReviews(config));
  await cacheFor(config).set(data);
  return { status: "ok", ...data };
}

export async function clearReviews(env = process.env) {
  const config = reviewsConfig(env);
  await cacheFor(config).clear();
}
