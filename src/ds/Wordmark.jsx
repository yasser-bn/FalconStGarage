import { CONFIG } from "../content/copy";
import { withBase } from "../lib/base";

/** Logo and garage name from site.config.js. The logo is used as a mask, so it takes the text colour. */
export default function Wordmark({ lang }) {
  const [first, second] = CONFIG.wordmark[lang];
  const mask = `url("${withBase(CONFIG.logo)}")`;
  return (
    <span className="wordmark">
      <span className="wordmark-logo" aria-hidden="true" style={{ maskImage: mask, WebkitMaskImage: mask }} />
      <span className="wordmark-name">{first}{second && <> <span>{second}</span></>}</span>
    </span>
  );
}
