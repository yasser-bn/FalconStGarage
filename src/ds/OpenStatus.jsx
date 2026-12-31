import { useEffect, useState } from "react";
import { CONFIG } from "../content/copy";
import { openStatus, openStatusLabel } from "../lib/hours";

/**
 * Live open/closed line. The page is prerendered, so the status only appears
 * after the browser takes over. Otherwise it would show the build time.
 */
export default function OpenStatus({ lang }) {
  const [status, setStatus] = useState(null);
  useEffect(() => {
    const update = () => setStatus(openStatus(CONFIG.hours, CONFIG.timezone));
    const first = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 60_000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, []);
  return (
    <span className="open-status" data-open={status ? String(status.open) : "unknown"}>
      {status ? openStatusLabel(status, lang) : "\u00a0"}
    </span>
  );
}
