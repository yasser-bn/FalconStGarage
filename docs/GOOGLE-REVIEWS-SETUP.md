# Google reviews setup

The integration is disabled by default. To show it, set `reviews: true` in `site.config.js` as well as the server values below. It uses the official Google Business Profile APIs, server-side OAuth and a short-lived cache. It does not use a public API key, a scraper, Places API, third-party widget or visitor login.

## Owner access and eligibility

The owner should confirm that the Google Business Profile is verified, active and managed by the authorized account. Invite an authorized manager through Google's Business Profile access controls instead of sharing a password. Recheck Google's current API prerequisites and approval requirements before applying.

The implemented read scope is `business.manage`. This scope can grant broader management capability than review reading. The application only calls the read-only reviews listing operation, but the OAuth consent and credential access should be reviewed by the owner.

## One-time local authorization

1. Create or use an approved Google Cloud project and OAuth web/desktop client as required by Google's current Business Profile OAuth process.
2. Add the loopback callback `http://127.0.0.1:8765/oauth2/callback` to the OAuth client.
3. In a secure local shell, set `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET`.
4. Run `node scripts/google-reviews-auth.mjs`, open the printed URL, and authorize the managed account.
5. Copy the printed refresh token directly into protected server configuration. Do not put it in `.env` committed to git, `VITE_*` variables, a URL, HTML, a client bundle or logs.
6. Run `node scripts/google-reviews-locations.mjs` and explicitly choose the correct `GBP_ACCOUNT_ID` and `GBP_LOCATION_ID`. Never select the first result silently.

## Server configuration

Set these as server-only values:

```text
REVIEWS_ENABLED=true
GOOGLE_OAUTH_CLIENT_ID=
GOOGLE_OAUTH_CLIENT_SECRET=
GOOGLE_OAUTH_REFRESH_TOKEN=
GBP_ACCOUNT_ID=
GBP_LOCATION_ID=
REVIEWS_CACHE_DRIVER=memory
REVIEWS_CACHE_URL=
REVIEWS_CACHE_TOKEN=
CRON_SECRET=
REVIEWS_REFRESH_SECRET=
```

Memory cache is suitable for local testing only and is not durable on serverless hosting. For production, configure the `redis` adapter against an approved REST cache and protect its URL/token. The Vercel cron calls `/api/reviews/refresh` daily and authenticates with `CRON_SECRET`. For a manual refresh, send `Authorization: Bearer <REVIEWS_REFRESH_SECRET>`.

The public endpoint is cache-only and contains rating, count, fetch timestamp, reviewer display name, star value, review date and comment text. Review comments are rendered as text. Cache freshness is one week; data is hard-expired after 30 days to respect the provider's retention rules. Revocation or a credential change should be followed by a cache purge.

## Verification

Before enabling the integration, test with synthetic fixtures only. Verify disabled, missing configuration, unauthorized, timeout, rate limit, zero-review, stale and expired states. Confirm that no refresh token, client secret, raw provider response or personal form data appears in HTML, bundles, API responses or logs.

Official references:

- [Business Profile API prerequisites](https://developers.google.com/my-business/content/prereqs)
- [Business Profile OAuth](https://developers.google.com/my-business/content/implement-oauth)
- [Reviews list](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list)
- [Business Profile policies](https://developers.google.com/my-business/content/policies)
