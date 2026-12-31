import { useEffect, useRef, useState } from "react";
import Icon from "../ds/Icon";
import OpenStatus from "../ds/OpenStatus";
import QuoteLink from "../ds/QuoteLink";
import WhatsAppLink from "../ds/WhatsAppLink";
import Wordmark from "../ds/Wordmark";
import { BUSINESS, MAIN_TEL, PHONES, T } from "../content/copy";
import { track } from "../lib/analytics";
import { alternatePath, homePath, pagePath } from "../lib/routes";

export default function Header({ lang, pathname }) {
  const t = T[lang];
  const home = homePath(lang);
  const isHome = pathname === home;
  const anchor = (id) => `${isHome ? "" : home}#${id}`;
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const menuButton = useRef(null);
  const links = [
    [anchor("services"), t.navServices],
    [pagePath(lang, "check"), t.navCheck],
    [`${pagePath(lang, "collection")}#how`, t.navHow],
    [pagePath(lang, "about"), t.navAbout],
    [pagePath(lang, "contact"), t.navContact],
  ];
  const onCall = () => track("call_clicked", { lang, placement: "header" });
  const onWhatsApp = () => { track("direct_whatsapp_clicked", { lang, placement: open ? "mobile_menu" : "header" }); setOpen(false); };
  const phone = <bdi dir="ltr">{PHONES[0].display}</bdi>;

  useEffect(() => {
    if (!open) return undefined;
    const close = () => setOpen(false);
    const onKey = (event) => {
      if (event.key === "Escape") {
        close();
        menuButton.current?.focus();
      }
      if (event.key !== "Tab") return;
      const visible = Array.from(header.current.querySelectorAll("a, button")).filter((control) => control.getClientRects().length);
      const first = visible[0];
      const last = visible.at(-1);
      if (document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    // Leaving phone width hides the menu, so it must not keep the page locked.
    const wide = window.matchMedia("(min-width: 70rem)");
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    if (!isHome) wide.addEventListener("change", close);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
    };
  }, [open, isHome]);

  return (
    <header ref={header} className={`header${isHome ? " header-over" : ""}${open ? " is-open" : ""}`}>
      <div className="container header-row">
        <a className="header-home" href={isHome ? "#top" : home} aria-label={`${BUSINESS[lang]}, ${t.navHome}`} onClick={() => setOpen(false)}><Wordmark lang={lang} /></a>
        {!isHome && <nav className="header-links" aria-label={lang === "ar" ? "التنقل الرئيسي" : "Main navigation"}>
          {links.map(([href, label]) => <a key={href} href={href} aria-current={href === pathname ? "page" : undefined}>{label}</a>)}
        </nav>}
        <div className="header-actions">
          {!isHome && <a className="header-phone" href={`tel:${MAIN_TEL}`} onClick={onCall}>{phone}</a>}
          <a className="header-lang" href={alternatePath(pathname)} lang={lang === "ar" ? "en" : "ar"} aria-label={t.headerLangSwitch}>{t.headerLang}</a>
          {!isHome && <WhatsAppLink className="header-book" onClick={onWhatsApp}>{t.bookService}</WhatsAppLink>}
          <button ref={menuButton} type="button" className="header-menu" aria-expanded={open} aria-controls="site-menu" aria-label={t.menu} onClick={() => setOpen((value) => !value)}>
            <Icon name={open ? "x" : "menu"} size={isHome ? 30 : 24} strokeWidth={isHome ? 1.5 : 1.75} />
          </button>
        </div>
      </div>
      <div id="site-menu" className="menu" hidden={!open}>
        <nav aria-label={t.menu}>
          {links.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        <div className="menu-actions">
          {open && <OpenStatus lang={lang} />}
          <WhatsAppLink className="btn btn-primary" onClick={onWhatsApp}><Icon name="whatsapp" size={18} />{t.bookService}</WhatsAppLink>
          <QuoteLink lang={lang} pathname={pathname} onClick={() => setOpen(false)}>{t.requestQuote}</QuoteLink>
          <a className="btn" href={`tel:${MAIN_TEL}`} onClick={onCall}>{phone}</a>
        </div>
      </div>
    </header>
  );
}
