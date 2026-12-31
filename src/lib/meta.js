import { BUSINESS, CONFIG, SERVICES, T } from "../content/copy";
import { COLLECTION_CONTENT } from "../content/collection";
import { CHECKER_COPY } from "../content/symptoms";

/** Title and description for a parsed route. Shared by the server and client. */
export function pageMeta(route) {
  const { lang, pageType, slug, known } = route;
  const t = T[lang];
  const name = BUSINESS[lang];
  const page = (title, description = t.pageDescription) => ({ title: `${title} | ${name}`, description });
  if (!known) return page(lang === "ar" ? "الصفحة غير موجودة" : "Page not found");
  switch (pageType) {
    case "service": {
      const service = SERVICES[lang].find((item) => item.slug === slug);
      return page(lang === "ar" ? `${service.title} في ${CONFIG.city.ar}` : `${service.title} in ${CONFIG.city.en}`, service.description);
    }
    case "check": return page(CHECKER_COPY[lang].pageTitle, CHECKER_COPY[lang].pageDescription);
    case "collection": return page(COLLECTION_CONTENT[lang].title, COLLECTION_CONTENT[lang].intro);
    case "about": return page(t.aboutTitle, t.footerBody);
    case "contact": return page(t.contactTitle, t.visitBody);
    case "privacy": return page(t.privacy);
    case "terms": return page(t.terms);
    default: return { title: t.pageTitle, description: t.pageDescription };
  }
}
