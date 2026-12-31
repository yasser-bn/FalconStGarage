import PageScene from "../ds/PageScene";
import QuoteLink from "../ds/QuoteLink";
import WhyUs from "../sections/WhyUs";
import { T } from "../content/copy";
import { PHOTO_CREDITS, PHOTO_CREDITS_NOTE } from "../content/credits";
import { openingPhoto } from "../content/photos";
import { pagePath } from "../lib/routes";

const COPY = {
  en: {
    body: "We explain what your car needs, agree the price before work begins, and confirm collection arrangements through WhatsApp."
  },
  ar: {
    body: "نشرح ما تحتاجه سيارتك ونتفق على السعر قبل العمل، ونؤكد ترتيبات النقل ووقت الاستلام عبر واتساب."
  },
};

export default function AboutPage({ lang }) {
  const t = T[lang];
  const { body } = COPY[lang];
  return (
    <>
      <PageScene id="about-heading" title={t.aboutTitle} intro={body} photo={openingPhoto("found", true)}>
        <div className="page-actions"><QuoteLink className="btn btn-primary" lang={lang} pathname={pagePath(lang, "about")}>{t.heroQuoteCta}</QuoteLink></div>
      </PageScene>
      <WhyUs lang={lang} />
      <section id="credits" className="section credits" aria-labelledby="credits-heading">
        <div className="container">
          <h2 id="credits-heading">{t.photoCredits}</h2>
          <ul>
            {PHOTO_CREDITS.map(({ scene, title, url, author, licence, licenceUrl, changes }) => (
              <li key={url}>
                <h3>{scene[lang]}</h3>
                <p><a href={url} lang="en"><bdi dir="ltr">{title}</bdi></a></p>
                <p>{author && <><bdi dir="ltr">{author}</bdi>{lang === "ar" ? "، " : ", "}</>}{licenceUrl ? <a href={licenceUrl}><bdi dir="ltr">{licence}</bdi></a> : <bdi dir="ltr">{licence}</bdi>}. {changes[lang]}</p>
              </li>
            ))}
          </ul>
          <p>{PHOTO_CREDITS_NOTE[lang]}</p>
        </div>
      </section>
    </>
  );
}
