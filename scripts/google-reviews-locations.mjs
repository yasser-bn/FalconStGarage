import { accessToken } from "../server/reviews/googleClient.js";
import { isConfigured, reviewsConfig } from "../server/reviews/config.js";

const config = reviewsConfig();
if (!isConfigured(config)) throw new Error("Set REVIEWS_ENABLED=true, OAuth credentials, and a client id/secret before listing locations.");

const token = await accessToken(config);
const response = await fetch("https://mybusinessaccountmanagement.googleapis.com/v1/accounts", {
  headers: { Authorization: `Bearer ${token}` },
});
if (!response.ok) throw new Error(`Account listing failed (${response.status})`);
const accounts = await response.json();
for (const account of accounts.accounts || []) {
  console.log(`${account.name}\t${account.accountName || ""}`);
  const locationsResponse = await fetch(`https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?readMask=name,title,storeCode`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!locationsResponse.ok) continue;
  const locations = await locationsResponse.json();
  for (const location of locations.locations || []) {
    console.log(`  ${location.name}\t${location.title || ""}\t${location.storeCode || ""}`);
  }
}
