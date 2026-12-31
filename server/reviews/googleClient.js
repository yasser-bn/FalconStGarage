const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API_ROOT = "https://mybusiness.googleapis.com/v4";

async function fetchJson(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`Google request failed (${response.status})`);
    return body;
  } finally {
    clearTimeout(timer);
  }
}

export async function accessToken(config) {
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    refresh_token: config.refreshToken,
    grant_type: "refresh_token",
  });
  const result = await fetchJson(TOKEN_URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  if (!result.access_token) throw new Error("Google did not return an access token");
  return result.access_token;
}

export async function fetchGoogleReviews(config) {
  const token = await accessToken(config);
  const url = `${API_ROOT}/accounts/${encodeURIComponent(config.accountId)}/locations/${encodeURIComponent(config.locationId)}/reviews?pageSize=50&orderBy=updateTime%20desc`;
  return fetchJson(url, { headers: { Authorization: `Bearer ${token}` } });
}
