import { useEffect } from "react";
import Header from "./sections/Header";
import HomeScenes from "./sections/HomeScenes";
import Checker from "./sections/Checker";
import Booking from "./sections/Booking";
import Reviews from "./sections/Reviews";
import Footer from "./sections/Footer";
import StickyBar from "./sections/StickyBar";
import LegalPage from "./pages/LegalPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import ServicePage from "./pages/ServicePage";
import CollectionPage from "./pages/CollectionPage";
import NotFoundPage from "./pages/NotFoundPage";
import { jsonLd, siteGraph } from "./content/schema";
import { pageMeta } from "./lib/meta";
import { parseRoute } from "./lib/routes";
import { ReviewsProvider } from "./lib/reviewsSource";

export default function App({ initialPath }) {
  const pathname = initialPath || (typeof window !== "undefined" ? window.location.pathname : "/");
  const route = parseRoute(pathname);
  const lang = route.lang;
  const isAr = lang === "ar";
  const legalType = route.pageType === "privacy" || route.pageType === "terms" ? route.pageType : null;
  const pageType = route.known ? route.pageType : "not-found";
  const serviceSlug = route.slug;

  useEffect(() => {
    const { title, description } = pageMeta(parseRoute(pathname));
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? "rtl" : "ltr";
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [isAr, lang, pathname]);

  return (
    <ReviewsProvider>
      <div id="top" className={pageType === "home" ? "site site-home" : "site"}>
      {(route.pageType === "home" || route.pageType === "contact") && route.known && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteGraph(lang)) }} />}
      <a className="skip-link" href="#main">{isAr ? "انتقل إلى المحتوى الرئيسي" : "Skip to main content"}</a>
      <Header lang={lang} pathname={pathname} />
      <main id="main">
        {!route.known ? (
          <NotFoundPage lang={lang} />
        ) : legalType ? (
          <LegalPage lang={lang} type={legalType} />
        ) : pageType === "about" ? (
          <AboutPage lang={lang} />
        ) : pageType === "contact" ? (
          <ContactPage lang={lang} />
        ) : pageType === "collection" ? (
          <CollectionPage lang={lang} />
        ) : pageType === "check" ? (
          <Checker lang={lang} />
        ) : pageType === "service" ? (
          <ServicePage lang={lang} slug={serviceSlug} />
        ) : (
          <>
            <HomeScenes lang={lang} />
            <Booking lang={lang} />
            <Reviews lang={lang} />
          </>
        )}
      </main>
      <Footer lang={lang} showLocation={pageType !== "home" && pageType !== "contact"} />
      <StickyBar lang={lang} />
      </div>
    </ReviewsProvider>
  );
}
