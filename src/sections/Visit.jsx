import { useEffect, useState } from "react";
import OpenStatus from "../ds/OpenStatus";
import PageScene from "../ds/PageScene";
import WhatsAppLink from "../ds/WhatsAppLink";
import { BUSINESS, CONFIG, HAS_MAP, MAPS_DIRECTIONS_URL, PHONES, T, WORKSHOP_ADDRESS, mapsEmbedSrc } from "../content/copy";
import { openingShot } from "../content/photos";
import { track } from "../lib/analytics";
import { dayName, formatTime, openStatus, orderedDays } from "../lib/hours";

/** The top of the contact page: its heading is the h1. */
export default function Visit({ lang }) {
  const t = T[lang];
  const [today, setToday] = useState(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setToday(openStatus(CONFIG.hours, CONFIG.timezone).day), 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <PageScene id="visit-heading" title={t.contactTitle} intro={t.visitBody} photo={openingShot("roadworthy")}>
        <ul className="visit-phones">
          {PHONES.map(({ tel, display }) => <li key={tel}><a href={`tel:${tel}`} onClick={() => track("call_clicked", { lang, placement: "visit" })}><bdi dir="ltr">{display}</bdi></a></li>)}
        </ul>
        <div className="page-actions">
          <WhatsAppLink className="btn btn-primary" onClick={() => track("direct_whatsapp_clicked", { lang, placement: "visit" })}>{t.bookService}</WhatsAppLink>
          {MAPS_DIRECTIONS_URL && <a className="link quiet-link" href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">{t.mapsDirections}</a>}
        </div>
      </PageScene>
      <section id="visit" className="section visit" aria-labelledby="address-heading">
        <div className="container">
          <div className="split">
            <div>
              <h2 id="address-heading">{t.visitWorkshop}</h2>
              <address>
                {[BUSINESS[lang], ...WORKSHOP_ADDRESS[lang]].map((line) => <span key={line}>{line}</span>)}
              </address>
            </div>
            <div>
              <div className="visit-hours"><h3>{t.hoursHeading}</h3><OpenStatus lang={lang} /></div>
              <table>
                <tbody>
                  {orderedDays(CONFIG.weekStart).map((day) => {
                    const range = CONFIG.hours[day];
                    return (
                      <tr key={day} aria-current={day === today ? "date" : undefined}>
                        <th scope="row">{dayName(day, lang)}</th>
                        <td>{range ? `${formatTime(range[0], lang)} – ${formatTime(range[1], lang)}` : (lang === "ar" ? "مغلق" : "Closed")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          {HAS_MAP && <iframe title={t.visitWorkshop} src={mapsEmbedSrc(lang)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
        </div>
      </section>
    </>
  );
}
