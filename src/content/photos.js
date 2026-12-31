import { withBase } from "../lib/base.js";

/**
 * The home page scene photographs. `phone` is the part of the original that
 * stays in view on a narrow, upright screen: [width, height, left, top].
 * scripts/optimize-images.mjs makes the files from the same numbers.
 */
export const HOME_PHOTOS = {
  opening: { width: 1800, phone: { crop: [1200, 1715, 335, 0], widths: [800, 1200] } },
  found: { width: 1920, phone: { crop: [720, 1280, 875, 0], widths: [720] } },
  warning: { width: 2000, phone: { crop: [1100, 1333, 150, 0], widths: [800, 1100] } },
  keys: { width: 2000, phone: { crop: [1100, 1365, 230, 0], widths: [800, 1100] } },
};

/** Screens that get the phone crop. home.css stacks the scenes on the same screens. */
export const UPRIGHT = "(max-width: 40rem), (max-width: 64rem) and (orientation: portrait)";

export const homeWidths = (name) => {
  const { width } = HOME_PHOTOS[name];
  return [...new Set([800, 1280, 1920, width].filter((size) => size <= width))];
};

const homeSet = (name, widths) => widths.map((width) => `${withBase(`/images/home/${name}-${width}.webp`)} ${width}w`).join(", ");

export function homePhoto(name) {
  return {
    src: withBase(`/images/home/${name}-1280.webp`),
    srcSet: homeSet(name, homeWidths(name)),
    sources: [{ media: UPRIGHT, srcSet: homeSet(`${name}-phone`, HOME_PHOTOS[name].phone.widths), sizes: "100vw" }],
  };
}

/**
 * One photograph per service. `focus` is the middle of its subject, as shares of the
 * picture, and `zoom` how far past filling the photo area it is shown: home.css puts
 * every focus on the same spot. `tile` is the square for the photo grid: [side, left, top].
 */
export const SERVICE_PHOTOS = {
  roadworthy: { width: 2750, height: 1870, focus: [0.5, 0.47], zoom: 1, tile: [1870, 440, 0] },
  "engine-diagnostics": { width: 1280, height: 956, focus: [0.56, 0.57], zoom: 0.92, tile: [956, 232, 0] },
  "battery-replacement": { width: 2700, height: 1800, focus: [0.46, 0.5], zoom: 1, tile: [1800, 330, 0] },
  "oil-change": { width: 2700, height: 1800, focus: [0.5, 0.5], zoom: 1, tile: [1500, 560, 200] },
  "brake-repairs": { width: 3157, height: 2543, focus: [0.52, 0.6], zoom: 1.08, tile: [2350, 520, 190] },
  "tyres-wheels": { width: 2822, height: 1957, focus: [0.5, 0.52], zoom: 1, tile: [1700, 561, 150] },
  suspension: { width: 4000, height: 3000, focus: [0.66, 0.47], zoom: 1.06, tile: [2600, 1340, 120] },
  "air-conditioning": { width: 1200, height: 736, focus: [0.47, 0.52], zoom: 1, tile: [610, 285, 122] },
};

/** Screens with the names rail and one large photograph. home.css uses the same. */
export const RAIL = "(hover: hover) and (min-width: 64.01rem) and (min-height: 560px), (hover: hover) and (min-width: 40.01rem) and (min-height: 560px) and (orientation: landscape)";

export const serviceWidths = (slug) => {
  const { width } = SERVICE_PHOTOS[slug];
  return [...new Set([1280, 1920, width].filter((size) => size <= Math.min(width, 1920)))];
};
export const tileWidths = (slug) => [400, Math.min(800, SERVICE_PHOTOS[slug].tile[0])];

const serviceSet = (name, widths) => widths.map((width) => `${withBase(`/images/home/services/${name}-${width}.webp`)} ${width}w`).join(", ");

/** The large photograph. Its drawn width follows the screen's height, so `sizes` does too. */
export function serviceShot(slug) {
  const { width, height, zoom } = SERVICE_PHOTOS[slug];
  const widths = serviceWidths(slug);
  return {
    src: withBase(`/images/home/services/${slug}-${widths[0]}.webp`),
    srcSet: serviceSet(slug, widths),
    sizes: `calc(${zoom} * max(65vw, ${Math.round((100 * width) / height)}vh))`,
  };
}

export function serviceTile(slug) {
  const widths = tileWidths(slug);
  return { src: withBase(`/images/home/services/${slug}-tile-${widths[0]}.webp`), srcSet: serviceSet(`${slug}-tile`, widths) };
}

/** A page opening's photograph from a home scene. The home page mirrors found and keys in Arabic, so pages may too. */
export const openingPhoto = (name, mirrored = false) => ({
  ...homePhoto(name),
  sizes: `${UPRIGHT.split(",")[0]} 170vw, max(70vw, 150vh)`,
  className: mirrored ? "is-mirrored" : "",
});

/** A service's photograph opening a page, framed by the same focus as on the home page. */
export function openingShot(slug) {
  const { width, height, focus: [x, y], zoom } = SERVICE_PHOTOS[slug];
  const shot = serviceShot(slug);
  return {
    ...shot,
    sizes: `(max-width: 40rem) 160vw, ${shot.sizes}`,
    style: { "--r": width / height, "--fx": x, "--fy": y, "--zoom": zoom },
    className: "is-framed",
  };
}
