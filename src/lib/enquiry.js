const MAX_LENGTHS = {
  name: 80,
  phone: 40,
  vehicle: 60,
  service: 40,
  suburb: 60,
  problem: 500,
};

const DIGIT_MAP = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
};

export function normalizeDigits(value = "") {
  return String(value).replace(/[٠-٩۰-۹]/g, (digit) => DIGIT_MAP[digit]);
}

export function normalizePhone(value = "") {
  const normalized = normalizeDigits(value).trim();
  const prefix = normalized.startsWith("+") ? "+" : "";
  return `${prefix}${normalized.replace(/[^\d]/g, "")}`;
}

export function validateEnquiry(form, messages) {
  const values = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, String(value || "").trim()]));
  const errors = {};
  if (!values.name) errors.name = messages.formRequiredName;
  else if (values.name.length < 2) errors.name = messages.formInvalidName;
  else if (values.name.length > MAX_LENGTHS.name) errors.name = messages.formTooLong;
  const phoneDigits = normalizePhone(values.phone).replace(/^00|^\+/, "");
  if (!values.phone) errors.phone = messages.formRequiredPhone;
  else if (phoneDigits.length < 7 || phoneDigits.length > 15) errors.phone = messages.formInvalidPhone;
  for (const key of ["vehicle", "suburb", "problem"]) {
    if (values[key].length > MAX_LENGTHS[key]) errors[key] = messages.formTooLong;
  }
  return { values, errors, valid: Object.keys(errors).length === 0 };
}

export function buildWhatsAppMessage({ lang = "en", form, serviceLabel = "" }) {
  const values = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, String(value || "").trim()]));
  const heading = lang === "ar" ? "استفسار خدمة سيارات" : "Car service enquiry";
  const labels = lang === "ar"
    ? { name: "الاسم", phone: "رقم الهاتف", vehicle: "السيارة", service: "الخدمة", suburb: "المنطقة", problem: "المشكلة" }
    : { name: "Name", phone: "Phone", vehicle: "Vehicle", service: "Service", suburb: "Collection area", problem: "Problem or message" };
  const rows = [[labels.name, values.name], [labels.phone, values.phone], [labels.vehicle, values.vehicle], [labels.service, serviceLabel || values.service], [labels.suburb, values.suburb], [labels.problem, values.problem]]
    .filter(([, value]) => value);
  return [heading, ...rows.map(([label, value]) => `${label}: ${value}`)].join("\n");
}

export function whatsAppUrl(number, message = "") {
  return `https://wa.me/${String(number).replace(/[^\d]/g, "")}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
