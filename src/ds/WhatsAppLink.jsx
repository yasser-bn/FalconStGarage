import { WHATSAPP_NUMBER } from "../content/copy";
import { whatsAppUrl } from "../lib/enquiry";

export default function WhatsAppLink({ children, message = "", ...rest }) {
  return <a href={message ? whatsAppUrl(WHATSAPP_NUMBER, message) : `https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
}
