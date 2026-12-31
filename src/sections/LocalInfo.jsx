import Questions from "../ds/Questions";
import WhatsAppLink from "../ds/WhatsAppLink";
import { FAQ, MAIN_TEL, T } from "../content/copy";
import { track } from "../lib/analytics";

export default function LocalInfo({ lang }) {
  const t = T[lang];
  return (
    <section id="faq" className="section faq page-end" aria-labelledby="faq-heading">
      <div className="container split">
        <div>
          <h2 id="faq-heading">{t.faqHeading}</h2>
          <p className="lead">{t.faqBody}</p>
          <div className="page-actions">
            <a className="link quiet-link" href={`tel:${MAIN_TEL}`} onClick={() => track("call_clicked", { lang, placement: "faq" })}>{t.visitCall}</a>
            <WhatsAppLink className="link quiet-link" onClick={() => track("direct_whatsapp_clicked", { lang, placement: "faq" })}>{t.visitWhatsApp}</WhatsAppLink>
          </div>
        </div>
        <Questions items={FAQ[lang]} name="faq" />
      </div>
    </section>
  );
}
