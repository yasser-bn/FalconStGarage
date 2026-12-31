const bool = (value) => value === "1" || value === "true" || value === "yes";

export function reviewsConfig(env = process.env) {
  return {
    enabled: bool(env.REVIEWS_ENABLED),
    clientId: env.GOOGLE_OAUTH_CLIENT_ID || "",
    clientSecret: env.GOOGLE_OAUTH_CLIENT_SECRET || "",
    refreshToken: env.GOOGLE_OAUTH_REFRESH_TOKEN || "",
    accountId: env.GBP_ACCOUNT_ID || "",
    locationId: env.GBP_LOCATION_ID || "",
    cacheDriver: env.REVIEWS_CACHE_DRIVER || "memory",
    cacheUrl: env.REVIEWS_CACHE_URL || "",
    cacheToken: env.REVIEWS_CACHE_TOKEN || "",
    refreshSecret: env.REVIEWS_REFRESH_SECRET || "",
  };
}

export function isConfigured(config) {
  return Boolean(config.enabled && config.clientId && config.clientSecret && config.refreshToken && config.accountId && config.locationId);
}
