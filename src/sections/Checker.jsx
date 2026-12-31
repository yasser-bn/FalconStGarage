import { useEffect, useState } from "react";
import DashLamp from "../ds/DashLamp";
import Icon from "../ds/Icon";
import PageScene from "../ds/PageScene";
import { MAIN_TEL, SERVICES, WHATSAPP_NUMBER } from "../content/copy";
import { openingPhoto } from "../content/photos";
import { CHECKER_COPY, SYMPTOM_GROUPS, SYMPTOMS } from "../content/symptoms";
import { track } from "../lib/analytics";
import { assess, buildCheckMessage, enquiryHref, readRequestedSign } from "../lib/checker";
import { whatsAppUrl } from "../lib/enquiry";
import { servicePath } from "../lib/routes";

// The signs that have a dashboard symbol of their own.
const SIGN_LAMPS = { "oil-light": "oil-light", "engine-light": "engine-light", "engine-light-flashing": "engine-light", "service-due": "service-due" };

/**
 * Pick what the car is doing, see how urgent it is, send it to the garage.
 * A chosen sign with a dashboard lamp shows it, lit in its own urgency.
 */
export default function Checker({ lang }) {
  const t = CHECKER_COPY[lang];
  const [picked, setPicked] = useState([]);
  // The home page links here with ?sign=…, read after mount so the prerendered page matches.
  useEffect(() => {
    const sign = readRequestedSign(window.location.search);
    if (!sign) return undefined;
    const frame = window.requestAnimationFrame(() => setPicked((current) => current.includes(sign) ? current : [...current, sign]));
    return () => window.cancelAnimationFrame(frame);
  }, []);
  const result = assess(picked);
  const callFirst = result?.level === "stop";
  const service = result && SERVICES[lang].find(({ slug }) => slug === result.services[0]);
  const toggle = (id) => setPicked((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const onSend = () => track("whatsapp_handoff_clicked", { lang, serviceId: service.slug, placement: "checker" });
  const onCall = () => track("call_clicked", { lang, serviceId: service.slug, placement: "checker" });

  // One lamp for each symbol, in the colour of its most serious sign (signs come most urgent first).
  const lamps = [...new Map((result?.signs ?? []).filter(({ id }) => SIGN_LAMPS[id]).reverse().map(({ id, level }) => [SIGN_LAMPS[id], level]))].reverse();

  const send = result && (
    <a key="send" className={callFirst ? "link quiet-link" : "btn btn-primary"} data-kind="whatsapp" target="_blank" rel="noopener noreferrer" onClick={onSend} href={whatsAppUrl(WHATSAPP_NUMBER, buildCheckMessage({ lang, result, serviceTitle: service.title }))}>
      <Icon name="whatsapp" size={18} />{t.send}
    </a>
  );
  const call = result && (
    <a key="call" className={callFirst ? "btn btn-primary" : "link quiet-link"} data-kind="call" href={`tel:${MAIN_TEL}`} onClick={onCall}>
      <Icon name="phone" size={18} />{t.call}
    </a>
  );

  return (
    <>
      <PageScene id="check-heading" title={t.heading} intro={t.intro} photo={openingPhoto("warning")} />
      <section id="check" className="ws-check section" aria-labelledby="check-heading">
        <div className="container">
          <div className="ws-check-grid">
            <div className="ws-check-pick">
              {SYMPTOM_GROUPS.map((group) => (
                <fieldset key={group.id}>
                  <legend>{group[lang]}</legend>
                  <div className="ws-check-options">
                    {SYMPTOMS.filter((symptom) => symptom.group === group.id).map((symptom) => (
                      <label key={symptom.id} data-level={symptom.level}>
                        <input type="checkbox" value={symptom.id} checked={picked.includes(symptom.id)} onChange={() => toggle(symptom.id)} />
                        <span>{symptom[lang]}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
              {result && <a className="ws-check-peek on-ink" data-level={result.level} href="#check-result">{t.levels[result.level].title}<Icon name="chevron-down" size={20} /></a>}
            </div>
            <div id="check-result" className="ws-check-result on-ink" data-level={result?.level}>
              {lamps.length > 0 && (
                <div className="ws-check-lamps" aria-hidden="true">
                  {lamps.map(([sign, level]) => <span key={sign} data-level={level}><DashLamp sign={sign} /></span>)}
                </div>
              )}
              <div aria-live="polite" className="ws-check-verdict">
                <h3>{result ? t.levels[result.level].title : t.emptyTitle}</h3>
                <p>{result ? t.levels[result.level].body : t.emptyBody}</p>
                {service && <p>{t.likely} <a href={servicePath(lang, service.slug)}>{service.title}</a></p>}
              </div>
              {result && (
                <div className="ws-check-actions">
                  {callFirst ? [call, send] : [send, call]}
                  <a className="link quiet-link ws-check-carry" href={enquiryHref({ lang, result })} onClick={() => track("quote_cta_clicked", { lang, pageType: "check", serviceId: service.slug, placement: "checker" })}>{t.sendDetails}</a>
                  <button type="button" className="quiet-link" onClick={() => setPicked([])}>{t.clear}</button>
                </div>
              )}
              <p className="ws-check-note">{t.disclaimer}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
