import config from "../site.config.js";
import { checkConfig } from "../src/lib/config.js";
import { isApprovedOrigin } from "../src/lib/siteOrigin.js";

// `--build` runs before every build: demo details are fine until SITE_URL is
// set, because without it the site is built with noindex.
const building = process.argv.includes("--build");
const siteUrl = process.env.SITE_URL;
const { errors, demo } = checkConfig(config);
if (siteUrl && !isApprovedOrigin(siteUrl)) errors.push(`SITE_URL "${siteUrl}" must be an https origin with no path, for example https://example.com`);

for (const message of errors) console.error(`error  ${message}`);
if (!building || siteUrl) for (const message of demo) console.warn(`demo   ${message}`);

if (errors.length || (siteUrl && demo.length)) {
  if (!errors.length) console.error("\nSITE_URL is set, so this is a public build. Replace the demo details in site.config.js first.");
  process.exitCode = 1;
} else if (!building) {
  console.log(demo.length ? "\nThe config is valid. Replace the demo details before you set SITE_URL." : "The config is ready to publish.");
}
