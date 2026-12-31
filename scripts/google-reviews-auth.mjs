import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { URL } from "node:url";

const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
if (!clientId || !clientSecret) throw new Error("Set GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET in the local shell first.");

const state = randomBytes(24).toString("hex");
const redirectUri = "http://127.0.0.1:8765/oauth2/callback";
const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
authUrl.search = new URLSearchParams({
  client_id: clientId,
  redirect_uri: redirectUri,
  response_type: "code",
  access_type: "offline",
  prompt: "consent",
  scope: "https://www.googleapis.com/auth/business.manage",
  state,
}).toString();

const server = createServer(async (request, response) => {
  const url = new URL(request.url, redirectUri);
  if (url.pathname !== "/oauth2/callback") return response.end("Open the Google authorization URL printed in your terminal.");
  if (url.searchParams.get("state") !== state) {
    response.statusCode = 400;
    return response.end("OAuth state mismatch.");
  }
  const code = url.searchParams.get("code");
  if (!code) {
    response.statusCode = 400;
    return response.end("Google authorization did not return a code.");
  }
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }),
  });
  const token = await tokenResponse.json();
  response.end("Authorization complete. You can close this tab and return to the terminal.");
  console.log(`GOOGLE_OAUTH_REFRESH_TOKEN=${token.refresh_token || ""}`);
  server.close();
});

server.listen(8765, "127.0.0.1", () => {
  console.log("Open this URL in a browser owned by the authorized account:\n");
  console.log(authUrl.toString());
});
