/** Checks site.config.js. Errors block a public build, demo values do too. */
const DAYS = ["sat", "sun", "mon", "tue", "wed", "thu", "fri"];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const TEL = /^\+[1-9]\d{6,14}$/;
const DEMO = {
  name: ["Falcon Street", "شارع الصقر"],
  wordmark: ["Falcon Street", "شارع الصقر"],
  city: ["Port Sahra", "ميناء الصحراء"],
  area: ["Harbour Industrial Area", "المنطقة الصناعية بالميناء"],
  collectionAreas: ["Harbour District", "حي الميناء"],
};
const FICTIONAL = /^\+1\d{3}55501\d{2}$/;

export function checkConfig(config) {
  const errors = [];
  const demo = [];
  for (const key of ["name", "city", "area", "country"]) {
    for (const lang of ["en", "ar"]) if (!config[key]?.[lang]?.trim()) errors.push(`${key}.${lang} is empty`);
  }
  for (const lang of ["en", "ar"]) {
    if (config.wordmark?.[lang]?.length !== 2) errors.push(`wordmark.${lang} needs two parts (the second may be "")`);
    if (!config.collectionAreas?.[lang]?.length) errors.push(`collectionAreas.${lang} is empty`);
  }
  if (!/^[A-Z]{2}$/.test(config.countryCode || "")) errors.push("countryCode must be two capital letters, for example AE");
  if (!config.phones?.length) errors.push("phones needs at least one entry");
  for (const tel of [...(config.phones || []).map((phone) => phone.tel), config.whatsapp]) {
    if (!TEL.test(tel || "")) errors.push(`phone "${tel}" must look like +971500000000`);
    else if (FICTIONAL.test(tel)) demo.push(`phone ${tel} is a fictional number`);
  }
  for (const [key, values] of Object.entries(DEMO)) {
    if (values.some((value) => JSON.stringify(config[key] ?? "").includes(value))) demo.push(`${key} still has demo details`);
  }

  const { lat, lng } = config.location || {};
  if ((lat == null) !== (lng == null)) errors.push("location needs both lat and lng, or neither");
  else if (lat != null && !(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) errors.push("location coordinates are out of range");

  try {
    new Intl.DateTimeFormat("en", { timeZone: config.timezone || "missing" });
  } catch {
    errors.push(`timezone "${config.timezone}" is not a valid IANA name, for example Asia/Dubai`);
  }
  if (!DAYS.includes(config.weekStart)) errors.push(`weekStart must be one of ${DAYS.join(", ")}`);
  for (const day of DAYS) {
    const range = config.hours?.[day];
    if (range === undefined) errors.push(`hours.${day} is missing (use null for closed)`);
    else if (range !== null) {
      if (!Array.isArray(range) || range.length !== 2 || !range.every((time) => TIME.test(time))) errors.push(`hours.${day} must be ["08:00", "18:00"] or null`);
      else if (range[0] >= range[1]) errors.push(`hours.${day} must close after it opens, on the same day`);
    }
  }
  return { errors, demo: [...new Set(demo)] };
}
