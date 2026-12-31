import Wordmark from "../ds/Wordmark";
import { MAPS_DIRECTIONS_URL, OPENING_HOURS, PHONES, SERVICES, T, WORKSHOP_ADDRESS } from "../content/copy";
import { pagePath, servicePath } from "../lib/routes";

export default function Footer({ lang, showLocation }) {
  const t = T[lang];
  const company = [
    [pagePath(lang, "about"), t.navAbout],
    [`${pagePath(lang, "collection")}#how`, t.navHow],
    [pagePath(lang, "collection"), t.collectionLink],
    [pagePath(lang, "check"), t.navCheck],
    [pagePath(lang, "contact"), t.navContact],
  ];
  return (
    <footer className="footer on-ink">
      <div className="container">
        <div className="footer-layout">
          <div className="footer-top">
            <Wordmark lang={lang} />
            <address>
              {showLocation && WORKSHOP_ADDRESS[lang].map((line) => <span key={line}>{line}</span>)}
              {PHONES.map(({ tel, display }) => <a key={tel} href={`tel:${tel}`}><bdi dir="ltr">{display}</bdi></a>)}
              {MAPS_DIRECTIONS_URL && <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">{t.mapsDirections}</a>}
            </address>
            {showLocation && <div className="footer-hours">
              <h2>{t.hoursHeading}</h2>
              <ul>{OPENING_HOURS[lang].map((line) => <li key={line}>{line}</li>)}</ul>
            </div>}
          </div>
          <div>
            <h2>{t.footerServicesHeading}</h2>
            <ul className="footer-services">
              {SERVICES[lang].map(({ slug, title }) => <li key={slug}><a href={servicePath(lang, slug)}>{title}</a></li>)}
            </ul>
          </div>
          <div className="footer-company">
            <h2>{t.footerCompanyHeading}</h2>
            <ul>{company.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
          </div>
        </div>
        <div className="footer-legal">
          <span>{t.footerLine}</span>
          <a href={`${pagePath(lang, "about")}#credits`}>{t.photoCredits}</a>
          <a href={pagePath(lang, "terms")}>{t.terms}</a>
          <a href={pagePath(lang, "privacy")}>{t.privacy}</a>
        </div>
      </div>
    </footer>
  );
}
