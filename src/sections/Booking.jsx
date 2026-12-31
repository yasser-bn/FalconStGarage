import { useEffect, useRef, useState } from "react";
import Icon from "../ds/Icon";
import WhatsAppLink from "../ds/WhatsAppLink";
import { MAIN_TEL, SERVICES, T, WHATSAPP_NUMBER } from "../content/copy";
import { CHECKER_COPY } from "../content/symptoms";
import { track } from "../lib/analytics";
import { assess, describeSigns, readRequestedSigns } from "../lib/checker";
import { buildWhatsAppMessage, validateEnquiry, whatsAppUrl } from "../lib/enquiry";
import { readRequestedService } from "../lib/quote";

const EMPTY = { name: "", phone: "", vehicle: "", service: "", suburb: "", problem: "" };
// The fields folded under "Add car details".
const EXTRA = ["vehicle", "service", "suburb"];

export default function Booking({ lang }) {
  const t = T[lang];
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submittedUrl, setSubmittedUrl] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [signs, setSigns] = useState([]);
  const more = useRef(null);
  const stop = assess(signs)?.level === "stop";
  const checker = CHECKER_COPY[lang];
  const hiddenError = EXTRA.some((name) => errors[name]);

  // Service pages link here with ?service=…, the checker adds &sign=… for each sign.
  useEffect(() => {
    const service = readRequestedService(window.location.search);
    const picked = readRequestedSigns(window.location.search);
    if (!service && !picked.length) return undefined;
    const frame = window.requestAnimationFrame(() => {
      setSigns(picked);
      setForm((current) => ({ ...current, service: current.service || service, problem: current.problem || describeSigns(picked, lang) }));
      if (service) setMoreOpen(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [lang]);

  const update = ({ target }) => {
    if (!hasStarted) {
      setHasStarted(true);
      track("enquiry_form_started", { lang, pageType: "home" });
    }
    setForm((current) => ({ ...current, [target.name]: target.value }));
    if (errors[target.name]) setErrors((current) => ({ ...current, [target.name]: "" }));
  };

  const submit = (event) => {
    event.preventDefault();
    const result = validateEnquiry(form, t);
    setForm(result.values);
    setErrors(result.errors);
    setSubmittedUrl("");
    if (!result.valid) {
      track("enquiry_validation_failed", { lang, pageType: "home" });
      // A field with an error must be in view before it can take focus.
      if (EXTRA.some((name) => result.errors[name])) more.current.open = true;
      event.currentTarget.elements[Object.keys(result.errors)[0]]?.focus();
      return;
    }
    const serviceLabel = SERVICES[lang].find((service) => service.slug === form.service)?.title || (form.service === "not-sure" ? t.formNotSure : "");
    const url = whatsAppUrl(WHATSAPP_NUMBER, buildWhatsAppMessage({ lang, form: result.values, serviceLabel }));
    track("enquiry_validated", { lang, pageType: "home", serviceId: form.service || undefined });
    track("whatsapp_handoff_clicked", { lang, pageType: "home", serviceId: form.service || undefined });
    window.open(url, "_blank", "noopener,noreferrer");
    setSubmittedUrl(url);
  };

  const field = (name, label, { as: Control = "input", required = false, className, children, ...props } = {}) => (
    <label className={`field ${className || ""}`.trim()}>
      <span>{label}{!required && <small> ({t.formOptional})</small>}</span>
      <Control name={name} value={form[name]} onChange={update} required={required} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined} {...props}>{children}</Control>
      {errors[name] && <strong id={`${name}-error`} role="alert">{errors[name]}</strong>}
    </label>
  );

  return (
    <section id="quote" className="section booking" aria-labelledby="booking-heading">
      <div className="container booking-layout">
        {stop && (
          <div className="booking-stop">
            <p><strong>{checker.levels.stop.title}</strong>{checker.levels.stop.body}</p>
            <a className="btn btn-primary" href={`tel:${MAIN_TEL}`} onClick={() => track("call_clicked", { lang, pageType: "home", placement: "booking_form" })}><Icon name="phone" size={18} />{checker.call}</a>
          </div>
        )}
        <div className="booking-intro">
          <h2 id="booking-heading">{t.bookingHeading}</h2>
          <p className="lead">{t.bookingBody}</p>
          <WhatsAppLink className="link" onClick={() => track("direct_whatsapp_clicked", { lang, pageType: "home", placement: "booking_form" })}>{t.formDirectWhatsApp}</WhatsAppLink>
        </div>
        <form onSubmit={submit} noValidate>
          {field("name", t.formName, { required: true, id: "quote-name", maxLength: 80, autoComplete: "name" })}
          {field("phone", t.formPhone, { required: true, type: "tel", inputMode: "tel", maxLength: 40, autoComplete: "tel" })}
          {field("problem", t.formProblem, { as: "textarea", placeholder: t.formProblemPlaceholder, rows: Math.min(6, Math.max(3, signs.length)), maxLength: 500, className: "is-wide" })}
          <details ref={more} className="booking-more is-wide" open={moreOpen || hiddenError} onToggle={({ currentTarget }) => {
            if (!currentTarget.open && hiddenError) currentTarget.open = true;
            setMoreOpen(currentTarget.open);
          }}>
            <summary>{t.formMore}</summary>
            <div className="booking-fields">
              {field("vehicle", t.formVehicle, { placeholder: t.formVehiclePlaceholder, maxLength: 60 })}
              {field("service", t.formService, {
                as: "select",
                children: [
                  <option key="" value="">{t.formChooseService}</option>,
                  ...SERVICES[lang].map(({ slug, title }) => <option key={slug} value={slug}>{title}</option>),
                  <option key="not-sure" value="not-sure">{t.formNotSure}</option>,
                ],
              })}
              {field("suburb", t.formSuburb, { placeholder: t.formSuburbPlaceholder, maxLength: 60, className: "is-wide" })}
            </div>
          </details>
          <button type="submit" className={stop ? "btn is-wide" : "btn btn-primary is-wide"}>{t.formSubmit}</button>
          <p className="is-wide" aria-live="polite">
            {submittedUrl ? <>{t.formHandoff} <a className="link" href={submittedUrl} target="_blank" rel="noopener noreferrer">{t.formOpeningFallback}</a></> : t.formDisclaimer}
          </p>
        </form>
      </div>
    </section>
  );
}
