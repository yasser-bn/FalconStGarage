import { quoteHref } from "../lib/quote";

/** Link to the enquiry form. On the home page it scrolls there, records #quote in history and focuses the first field. */
export default function QuoteLink({ children, lang, pathname, serviceSlug = "", onClick, className = "btn" }) {
  const href = quoteHref({ lang, pathname, serviceSlug });

  const handleClick = (event) => {
    onClick?.(event);
    if (event.defaultPrevented || !href.startsWith("#")) return;
    const target = document.getElementById("quote");
    if (!target) return;
    event.preventDefault();
    if (window.location.hash !== href) window.history.pushState(null, "", href);
    target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    document.getElementById("quote-name")?.focus({ preventScroll: true });
  };

  return <a className={className} href={href} onClick={handleClick}>{children}</a>;
}
