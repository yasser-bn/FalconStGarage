import Icon from "../ds/Icon";
import WhatsAppLink from "../ds/WhatsAppLink";
import { MAIN_TEL, T } from "../content/copy";
import { track } from "../lib/analytics";

/** Call and WhatsApp, always in reach of the thumb. Phones only, see .sticky-bar. */
export default function StickyBar({ lang }) {
  const t = T[lang];
  return (
    <aside className="sticky-bar on-ink" aria-label={lang === "ar" ? "تواصل سريع" : "Quick contact"}>
      <a href={`tel:${MAIN_TEL}`} onClick={() => track("call_clicked", { lang, placement: "sticky_bar" })}><Icon name="phone" size={18} />{t.headerCallUs}</a>
      <WhatsAppLink onClick={() => track("direct_whatsapp_clicked", { lang, placement: "sticky_bar" })}><Icon name="whatsapp" size={18} />{t.visitWhatsApp}</WhatsAppLink>
    </aside>
  );
}
