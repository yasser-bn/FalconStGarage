import { BUSINESS, CONFIG, HAS_MAP, MAIN_TEL, MAPS_URL, PHONES, SERVICES } from "./copy";
import { schemaHours } from "../lib/hours";
import { withBase } from "../lib/base";
import { absoluteUrl } from "../lib/siteOrigin";

/** Serialises structured data so no copy can close the script tag. */
export const jsonLd = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

export const businessId = () => absoluteUrl(withBase("/#business"));

export function businessNode(lang = "en") {
  const other = lang === "ar" ? "en" : "ar";
  return {
    "@type": "AutoRepair",
    "@id": businessId(),
    name: BUSINESS[lang],
    alternateName: BUSINESS[other],
    url: absoluteUrl(withBase("/")),
    telephone: MAIN_TEL,
    contactPoint: PHONES.map(({ tel }) => ({ "@type": "ContactPoint", telephone: tel, contactType: "customer service", availableLanguage: ["en", "ar"] })),
    knowsLanguage: ["en", "ar"],
    image: absoluteUrl(withBase("/images/og.jpg")),
    ...(MAPS_URL && { hasMap: MAPS_URL }),
    ...(HAS_MAP && { geo: { "@type": "GeoCoordinates", latitude: CONFIG.location.lat, longitude: CONFIG.location.lng } }),
    address: { "@type": "PostalAddress", streetAddress: CONFIG.area[lang], addressLocality: CONFIG.city[lang], addressCountry: CONFIG.countryCode },
    areaServed: [CONFIG.city[lang], ...CONFIG.collectionAreas[lang]],
    openingHoursSpecification: schemaHours(CONFIG.hours, CONFIG.weekStart),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: lang === "ar" ? "خدمات صيانة وإصلاح السيارات" : "Car servicing and repair services",
      itemListElement: SERVICES[lang].map(({ title }) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: title } })),
    },
  };
}

export function siteGraph(lang = "en") {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": absoluteUrl(withBase("/#website")), url: absoluteUrl(withBase("/")), name: BUSINESS[lang], publisher: { "@id": businessId() } },
      businessNode(lang),
    ],
  };
}
