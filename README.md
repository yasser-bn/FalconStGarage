# Falcon Street Garage

An open-source website template for car repair garages, in English and Arabic. Falcon Street Garage and its details are fictional: replace them with your own.

**[See the live demo](https://yasser-bn.github.io/FalconStGarage/)**

Drivers pick what their car is doing, see whether it is safe to drive, and send the result to the garage on WhatsApp.

![The warning-sign checker saying "Do not drive it" after a soft brake pedal is picked](docs/images/checker-en.png)

| Arabic, fully mirrored | On a phone |
|---|---|
| ![The checker in Arabic](docs/images/checker-ar.png) | <img src="docs/images/checker-mobile.png" alt="The checker on a phone, with the verdict pinned to the bottom" width="260" /> |

## What it does

- **Warning-sign checker.** 24 signs, three answers: do not drive it, book it in soon, or no rush. The verdict lights in red, amber or green, and signs that have a dashboard lamp show it. The rules are plain data in [`src/content/symptoms.js`](src/content/symptoms.js).
- **WhatsApp booking without a backend.** The checker and the enquiry form write the message and the driver sends it. The site stores nothing. Phone numbers typed in Arabic digits work.
- **English and Arabic as equals.** Every page exists in both languages with its own address, right-to-left layout and `hreflang` tags.
- **Live opening status.** "Closed now, opens Saturday at 8:00 AM", worked out on the garage's clock and not the visitor's.
- **Real black and white photographs.** Each service has its own, on the home page and on its page. None are generated.
- **One config file.** Name, phones, address, hours, areas and car makes live in [`site.config.js`](site.config.js). They fill the pages, the legal text and the structured data.
- **Static pages.** 30 prerendered HTML pages, with a sitemap and `AutoRepair` structured data once you set a domain.
- **Optional Google reviews** through the official Business Profile API. See the [setup guide](docs/GOOGLE-REVIEWS-SETUP.md).

## Start

You need Node.js 22.12 or newer.

Download or clone the repository, then:

```bash
cd FalconStGarage
npm install
npm run dev
```

## Make it yours

1. Edit `site.config.js`, then run `npm run doctor`. It lists mistakes and any demo details that are left.
2. Replace `public/images/logo.svg` and `public/favicon.svg`. The SVG logo is a one-colour mask. The favicon uses a simplified mark on a solid tile so it reads in light and dark tabs.
3. Colours, type and warning lamp colours live in `src/styles/tokens.css`. Change `--color-accent`, `--color-accent-hover`, `--color-accent-pressed` and `--color-accent-ink` together.
4. Replace the photographs:
   - Put your originals in `assets/photos/home` and `assets/photos/home/services`, keeping the file names. Black and white, already edited: the site shows them as they are.
   - In `src/content/photos.js`, set each picture's size, phone crop, tile square and focus point.
   - Run `npm run images` (needs [ImageMagick](https://imagemagick.org/)). It only resizes and crops, and never enlarges.
   - Update the credits in `src/content/credits.js` and `docs/PHOTO_CREDITS.md`.
5. Run `npm run build && npm run screenshots` to redraw the social card (`public/images/og.jpg`) and the pictures in this file, then build again.
6. Read the services, FAQ and legal pages in `src/content` and `src/pages/LegalPage.jsx`. They make promises on your behalf, such as agreeing the price before work starts, so remove any that are not true for you.
7. Ask a mechanic to read the checker rules.

## Publish

```bash
SITE_URL=https://your-garage.example npm run build
```

Upload `dist/` to any static host. `vercel.json` is included for Vercel, and Google reviews need its serverless functions.

Without `SITE_URL` every page is marked `noindex`, so previews stay out of search results. With it, the build stops if demo details are still in the config.

### GitHub Pages

`.github/workflows/pages.yml` tests, builds and publishes the site on every push to `main`. In your repository, open **Settings → Pages**, choose **GitHub Actions** as the source, then run the workflow once from the **Actions** tab. It works out the folder in the address (`BASE_PATH`) by itself.

For any other host that serves the site from a folder, set it yourself: `BASE_PATH=/garage npm run build`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run doctor` | Checks `site.config.js` |
| `npm run build` | Builds and prerenders into `dist/` |
| `npm test` | Unit tests |
| `npm run verify` | Opens every built page in Chromium and checks for errors, overflow, accessibility, readable openings and broken pictures. All of it takes about 8 minutes; `npm run verify -- en services` runs one part in one language |
| `npm run screenshots` | Saves screenshots, README pictures and the social card |

`verify` and `screenshots` need a browser once: `npx playwright install chromium`.

## Limits

- The checker gives cautious general guidance. It is not a diagnosis.
- The legal pages are a starting point, not legal advice.
- Opening hours cannot run past midnight yet.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Epilogue, IBM Plex Sans Arabic, STIX Two Text and Noto Naskh Arabic are distributed under the SIL Open Font License. [Epilogue and IBM Plex Sans Arabic](public/fonts/OFL.txt), [STIX Two Text](public/fonts/STIX-OFL.txt), [Noto Naskh Arabic](public/fonts/Noto-OFL.txt).

The photographs are real, each under its own licence, which MIT does not cover: [photo credits](docs/PHOTO_CREDITS.md). General interface icons are from [Lucide](https://lucide.dev) (ISC).
