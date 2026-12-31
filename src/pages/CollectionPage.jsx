import PageScene from "../ds/PageScene";
import QuoteLink from "../ds/QuoteLink";
import WhatsAppLink from "../ds/WhatsAppLink";
import { COLLECTION_CONTENT } from "../content/collection";
import { T } from "../content/copy";
import { openingPhoto } from "../content/photos";
import { pagePath } from "../lib/routes";

export default function CollectionPage({ lang }) {
  const content = COLLECTION_CONTENT[lang];
  const actions = (
    <div className="page-actions">
      <QuoteLink className="btn btn-primary" lang={lang} pathname={pagePath(lang, "collection")}>{content.cta}</QuoteLink>
      <WhatsAppLink className="link quiet-link">{T[lang].visitWhatsApp}</WhatsAppLink>
    </div>
  );
  return (
    <>
      <PageScene id="collection-heading" title={content.title} intro={content.intro} photo={{ ...openingPhoto("keys", true), className: "is-mirrored is-late" }}>
        {actions}
      </PageScene>
      <section id="how" className="section" aria-labelledby="steps-heading">
        <div className="container">
          <h2 id="steps-heading">{content.stepsTitle}</h2>
          <ol className="process">
            {content.steps.map(([key, title, body]) => <li key={key}><h3>{title}</h3><p>{body}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="section safety" aria-labelledby="collection-safety-heading">
        <div className="container">
          <h2 id="collection-safety-heading">{content.safetyTitle}</h2>
          <p>{content.safetyBody}</p>
        </div>
      </section>
      <section className="band on-ink columns" aria-labelledby="coverage-heading">
        <div className="container split">
          <div><h2 id="coverage-heading">{content.coverageTitle}</h2><p className="lead">{content.coverage}</p></div>
          <div><h2>{content.priceTitle}</h2><p className="lead">{content.priceBody}</p></div>
        </div>
      </section>
      <section className="section page-end" aria-labelledby="collection-cta-heading">
        <div className="container">
          <h2 id="collection-cta-heading">{content.ctaTitle}</h2>
          <p className="lead">{content.ctaBody}</p>
          {actions}
        </div>
      </section>
    </>
  );
}
