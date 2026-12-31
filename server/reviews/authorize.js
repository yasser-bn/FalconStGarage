import { timingSafeEqual } from "node:crypto";

const matches = (given, expected) => {
  if (!given || !expected) return false;
  const [a, b] = [Buffer.from(given), Buffer.from(expected)];
  return a.length === b.length && timingSafeEqual(a, b);
};

/**
 * Vercel sends `Authorization: Bearer $CRON_SECRET` with scheduled calls.
 * The x-vercel-cron header is not proof of anything: any client can set it.
 */
export function isAuthorizedRefresh(headers, env = process.env) {
  const bearer = headers.authorization?.replace(/^Bearer\s+/i, "");
  return matches(bearer, env.CRON_SECRET) || matches(bearer, env.REVIEWS_REFRESH_SECRET);
}
