import DashLamp from "../ds/DashLamp";
import PageScene from "../ds/PageScene";
import Photo from "../ds/Photo";
import Questions from "../ds/Questions";
import QuoteLink from "../ds/QuoteLink";
import WhatsAppLink from "../ds/WhatsAppLink";
import { CONFIG, SERVICES, T } from "../content/copy";
import { openingShot, serviceTile } from "../content/photos";
import { businessId, jsonLd } from "../content/schema";
import { SERVICE_DETAILS } from "../content/serviceDetails";
import { track } from "../lib/analytics";
import { homePath, pagePath, servicePath } from "../lib/routes";
import { absoluteUrl } from "../lib/siteOrigin";

// The dashboard lamp a service's stop-driving advice names, where there is one.
const STOP_LAMPS = { "oil-change": "oil-light", "engine-diagnostics": "engine-light" };

export default function ServicePage({ lang, slug }) {
  const isAr = lang === "ar";
  const t = T[lang];
  const service = SERVICES[lang].find((item) => item.slug === slug);
  const details = SERVICE_DETAILS[lang][slug];
  const { title } = service;
  const labels = isAr
    ? {
        signs: "علامات شائعة",
        signsIntro: "قد يكون لهذه العلامات أكثر من سبب. يساعد الفحص على معرفة المشكلة الحقيقية.",
        checks: "ما الذي يشمله الفحص",
        price: "ما الذي يؤثر في السعر",
        approval: "الموافقة والعمل الإضافي",
        collection: "الاستلام لهذه الخدمة",
        related: "خدمات مرتبطة",
        process: "كيف نتعامل مع العمل",
        safety: "متى يجب التوقف عن القيادة",
        questions: "أسئلة شائعة",
        ctaTitle: "احجز فحصاً لسيارتك",
        ctaBody: "أرسل نوع السيارة وما لاحظته عبر واتساب. نوضح لك الخطوة التالية ونؤكد ترتيبات النقل عند الحاجة.",
      }
    : {
        signs: "Common signs",
        signsIntro: "These signs can have more than one cause. A proper check helps find the real problem.",
        checks: "What we check",
        price: "What affects the price",
        approval: "Approval and additional work",
        collection: "Collection for this service",
        related: "Related services",
        process: "How we handle the job",
        safety: "When to stop driving",
        questions: "Common questions",
        ctaTitle: "Have the car checked",
        ctaBody: "Send the car model and what you noticed. We will explain the next step and confirm collection arrangements when needed.",
      };
  const pageUrl = servicePath(lang, slug);
  const schemaPageUrl = absoluteUrl(pageUrl);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", "@id": `${schemaPageUrl}#service`, name: title, serviceType: title, provider: { "@id": businessId() }, areaServed: { "@type": "City", name: CONFIG.city[lang] }, url: schemaPageUrl },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: isAr ? "الرئيسية" : "Home", item: absoluteUrl(homePath(lang)) }, { "@type": "ListItem", position: 2, name: title, item: schemaPageUrl }] },
    ],
  };
  const actions = (placement) => (
    <div className="page-actions">
      <QuoteLink className="btn btn-primary" lang={lang} pathname={pageUrl} serviceSlug={slug} onClick={() => track("quote_cta_clicked", { lang, pageType: "service", serviceId: slug, placement })}>{t.heroQuoteCta}</QuoteLink>
      <WhatsAppLink className="link quiet-link" onClick={() => track("direct_whatsapp_clicked", { lang, pageType: "service", serviceId: slug })}>{t.visitWhatsApp}</WhatsAppLink>
    </div>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <PageScene id="service-heading" title={title} intro={service.description} photo={openingShot(slug)}>
        {actions("service_hero")}
      </PageScene>

      <section className="section" aria-labelledby="signs-heading">
        <div className="container split">
          <div>
            <h2 id="signs-heading">{labels.signs}</h2>
            <p className="lead">{labels.signsIntro}</p>
          </div>
          <ul className="large-lines">{details.signs.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section className="section safety" aria-labelledby="safety-heading">
        <div className="container">
          {STOP_LAMPS[slug] && <span className="stop-lamp" data-level="stop"><DashLamp sign={STOP_LAMPS[slug]} /></span>}
          <h2 id="safety-heading">{labels.safety}</h2>
          <p>{details.safety}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="process-heading">
        <div className="container">
          <h2 id="process-heading">{labels.process}</h2>
          <ol className="process">{details.process.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol>
          <div className="checks">
            <h3>{labels.checks}</h3>
            <ul>{service.includes.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="band on-ink columns" aria-labelledby="price-heading">
        <div className="container split">
          <div>
            <h2 id="price-heading">{labels.price}</h2>
            <ul className="rows">{details.priceFactors.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div className="prose">
            <h3>{labels.approval}</h3>
            <p>{isAr ? "نوضح النتائج والعمل والسعر قبل بدء الإصلاح. إذا ظهر عمل إضافي، نناقشه ونرسل عرضاً أو فاتورة معدلة ونطلب الموافقة قبل تنفيذه." : "We explain the findings, proposed work and price before repair starts. If additional work is found, we discuss it, send a revised quote or bill, and ask for approval before proceeding."}</p>
            <h3>{labels.collection}</h3>
            <p>{isAr ? "يمكن ترتيب الاستلام بعد تأكيد المنطقة وطريقة النقل والوقت عبر واتساب. السيارة غير الآمنة للقيادة تحتاج إلى نقل بالإنقاذ." : "Collection can be arranged after we confirm the area, transport method and timing on WhatsApp. An unsafe-to-drive vehicle requires recovery transport."}</p>
            <a className="link quiet-link" href={pagePath(lang, "collection")}>{t.howLink}</a>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="questions-heading">
        <div className="container split">
          <h2 id="questions-heading">{labels.questions}</h2>
          <Questions items={details.faq} name="service-questions" />
        </div>
      </section>

      <section className="section page-end" aria-labelledby="cta-heading">
        <div className="container">
          <h2 id="cta-heading">{labels.ctaTitle}</h2>
          <p className="lead">{labels.ctaBody}</p>
          {actions("service_bottom")}
          <h3 className="related-title">{labels.related}</h3>
          <ul className="related">
            {details.related.map((other) => (
              <li key={other}>
                <a href={servicePath(lang, other)}>
                  <Photo {...serviceTile(other)} sizes="(max-width: 40rem) 100vw, 50vw" />
                  <span>{SERVICES[lang].find((item) => item.slug === other).title}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
