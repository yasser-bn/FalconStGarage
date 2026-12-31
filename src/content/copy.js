import config from "../../site.config.js";
import { hoursLines } from "../lib/hours.js";

export const CONFIG = config;
export const BUSINESS = config.name;
export const PHONES = config.phones;
export const MAIN_TEL = config.phones[0].tel;
export const WHATSAPP_NUMBER = config.whatsapp.replace(/\D/g, "");

const { lat, lng, mapsUrl } = config.location;
export const HAS_MAP = lat != null && lng != null;
export const MAPS_URL = mapsUrl || (HAS_MAP ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` : "");
export const MAPS_DIRECTIONS_URL = HAS_MAP ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}` : "";
export const mapsEmbedSrc = (lang = "en") => `https://maps.google.com/maps?q=${lat},${lng}&hl=${lang}&z=17&output=embed`;

export const WORKSHOP_ADDRESS = {
  en: [config.area.en, `${config.city.en}, ${config.country.en}`],
  ar: [config.area.ar, `${config.city.ar}، ${config.country.ar}`],
};
export const OPENING_HOURS = {
  en: hoursLines(config.hours, config.weekStart, "en"),
  ar: hoursLines(config.hours, config.weekStart, "ar"),
};

/**
 * Copy may use {name}, {city}, {area}, {areas} and {hours}. They are filled
 * from site.config.js, so the wording below never names a real garage.
 */
function fill(value, lang) {
  if (typeof value === "string") {
    const tokens = {
      name: config.name[lang],
      city: config.city[lang],
      area: config.area[lang],
      areas: config.collectionAreas[lang].join(lang === "ar" ? "، " : ", "),
      hours: OPENING_HOURS[lang].join(lang === "ar" ? "، " : ", "),
    };
    return value.replace(/\{(\w+)\}/g, (match, key) => tokens[key] ?? match);
  }
  if (Array.isArray(value)) return value.map((item) => fill(item, lang));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fill(item, lang)]));
  return value;
}
export const fillCopy = (content) => ({ en: fill(content.en, "en"), ar: fill(content.ar, "ar") });

const serviceSeed = [
  ["oil-change", "Oil change & minor service", "Oil and filter replacement with fluid checks to keep the engine protected between services.", "تغيير الزيت والصيانة الصغرى", "تغيير الزيت والفلتر مع فحص السوائل لحماية المحرك بين مواعيد الصيانة.", ["Engine oil and filter", "Fluid level checks", "Visual safety check"], ["زيت المحرك والفلتر", "فحص مستويات السوائل", "فحص سلامة بصري"]],
  ["brake-repairs", "Brake repairs", "Brake inspection, pad replacement and repair advice before work begins.", "إصلاح المكابح", "فحص المكابح واستبدال الفحمات وتوضيح الإصلاح المطلوب قبل بدء العمل.", ["Brake inspection", "Pad and disc assessment", "Clear repair advice"], ["فحص نظام المكابح", "تقييم الفحمات والأقراص", "توضيح توصيات الإصلاح"]],
  ["engine-diagnostics", "Computer diagnostics", "Computer testing to investigate warning lights, starting problems and engine faults.", "فحص كمبيوتر وتشخيص المحرك", "فحص كمبيوتر للبحث عن لمبات التحذير ومشاكل التشغيل وأعطال المحرك.", ["Fault-code scan", "Warning-light diagnosis", "Repair recommendations"], ["قراءة رموز الأعطال", "تشخيص لمبات التحذير", "توصيات الإصلاح"]],
  ["battery-replacement", "Battery replacement", "Battery testing, replacement and fitment for cars that start slowly or not at all.", "استبدال البطارية", "فحص واستبدال وتركيب البطارية للسيارات التي يصعب تشغيلها.", ["Battery health test", "Correct battery fitment", "Charging-system check"], ["فحص حالة البطارية", "تركيب البطارية المناسبة", "فحص نظام الشحن"]],
  ["tyres-wheels", "Tyres, balancing & alignment", "Tyre fitting, wheel balancing and alignment checks for a safer, steadier drive.", "الإطارات والترصيص وميزان العجلات", "تركيب الإطارات وترصيصها وفحص ميزان العجلات لقيادة أكثر أمانًا وثباتًا.", ["Tyre condition check", "Wheel balancing", "Alignment check"], ["فحص حالة الإطارات", "ترصيص العجلات", "فحص ميزان العجلات"]],
  ["suspension", "Suspension services", "Suspension checks and repairs for a smoother ride and better control.", "صيانة نظام التعليق والمساعدات", "فحص وإصلاح نظام التعليق والمساعدات لقيادة أكثر سلاسة وتحكمًا.", ["Suspension inspection", "Steering and handling check", "Repair estimate"], ["فحص نظام التعليق", "فحص التوجيه والثبات", "تقدير تكلفة الإصلاح"]],
  ["roadworthy", "Vehicle inspection", "A practical vehicle check to identify faults before a repair, renewal or purchase decision.", "فحص المركبة", "فحص عملي للمركبة لاكتشاف الأعطال قبل الإصلاح أو التجديد أو الشراء.", ["Visual inspection", "Safety checks", "Written recommendations"], ["فحص بصري", "فحوصات السلامة", "توصيات مكتوبة"]],
  ["air-conditioning", "Car air conditioning", "AC diagnostics and repair for a cabin that cools properly.", "تصليح مكيف السيارة", "فحص وإصلاح مكيف السيارة ليعود التبريد كما يجب.", ["AC performance test", "Leak inspection", "Cooling-system advice"], ["فحص أداء المكيف", "فحص التسرب", "توصيات نظام التبريد"]],
].map(([slug, title, description, titleAr, descriptionAr, includes, includesAr]) => ({
  slug, title, description, titleAr, descriptionAr,
  includes, includesAr,
}));

export const SERVICES = {
  en: serviceSeed.map(({ title, description, includesAr: _includesAr, ...rest }) => ({ ...rest, title, description })),
  ar: serviceSeed.map(({ titleAr, descriptionAr, includesAr, ...rest }) => ({ ...rest, title: titleAr, description: descriptionAr, includes: includesAr })),
};

export const WHY_US = fillCopy({
  en: [
    { label: "Findings explained", description: "We inspect the car and tell you what needs attention." },
    { label: "Parts options explained", description: "Suitable options are included in your quote." },
    { label: "Collection and return", description: "We confirm the area and any charge on WhatsApp." },
  ],
  ar: [
    { label: "شرح نتائج الفحص", description: "نفحص سيارتك ونوضح ما يحتاج إلى إصلاح." },
    { label: "توضيح خيارات القطع", description: "نوضح الخيارات المناسبة في عرض السعر." },
    { label: "استلام السيارة وإعادتها", description: "نؤكد المنطقة وأي رسوم عبر واتساب." },
  ],
});

export const FAQ = fillCopy({
  en: [
    { question: "How does collection and return work?", answer: "We can collect your car and bring it back. We confirm the area, transport method, timing and any charge on WhatsApp before collection. Vehicles that cannot be driven need recovery." },
    { question: "Where is your workshop located?", answer: "{name} is in {area}, {city}. The address and phone numbers are on this page." },
    { question: "What are your opening hours?", answer: "{hours}." },
    { question: "Which cars do you service?", answer: "Tell us the make, model and issue. We will confirm whether the requested work is suitable before arranging collection or repair." },
    { question: "How do I get a price quote?", answer: "Call or WhatsApp us, or use the enquiry form. We'll explain the work and agree the price with you before anything starts." },
    { question: "How do I book?", answer: "Send your name, phone number, car and what you need through the form or WhatsApp. We'll confirm the next step and a collection time." },
    { question: "How are parts options handled?", answer: "We explain the suitable parts options and include the relevant choice in the quote before work starts." },
    { question: "How long will my repair take?", answer: "Timing depends on the fault, checks, parts and findings. We discuss the expected timing after inspection." },
  ],
  ar: [
    { question: "كيف يتم استلام السيارة وإعادتها؟", answer: "يمكننا استلام سيارتك وإعادتها. نؤكد المنطقة وطريقة النقل والوقت وأي رسوم عبر واتساب قبل الاستلام. السيارات غير القابلة للقيادة تحتاج إلى إنقاذ." },
    { question: "أين تقع ورشتكم؟", answer: "يقع {name} في {area}، {city}. ستجد العنوان وأرقام الهاتف في هذه الصفحة." },
    { question: "ما ساعات العمل؟", answer: "{hours}." },
    { question: "ما السيارات التي تخدمونها؟", answer: "أرسل نوع السيارة وطرازها والمشكلة، وسنؤكد إمكانية تنفيذ العمل قبل ترتيب الاستلام أو الإصلاح." },
    { question: "كيف أحصل على سعر؟", answer: "اتصل بنا أو راسلنا عبر واتساب، أو استخدم نموذج الاستفسار. نوضح العمل ونتفق على السعر قبل أن نبدأ." },
    { question: "كيف أرسل استفساراً؟", answer: "أرسل اسمك ورقم هاتفك ونوع السيارة وما تحتاجه عبر النموذج أو واتساب. نؤكد الخطوة التالية ووقت الاستلام." },
    { question: "كيف تتعاملون مع خيارات القطع؟", answer: "نوضح خيارات القطع المناسبة وندرج الخيار المعني في عرض السعر قبل بدء العمل." },
    { question: "كم يستغرق الإصلاح؟", answer: "يعتمد الوقت على العطل والفحوصات والقطع والنتائج. نناقش المدة المتوقعة بعد الفحص." },
  ],
});



export const T = fillCopy({
  en: {
    pageTitle: "Car repair in {city} | {name}", pageDescription: "Car repair and servicing in {city}. Check your warning signs, send your car details and agree the work and price before repairs begin.",
    navHome: "Home", navServices: "Services", navCheck: "Warning signs", navHow: "How it works", navAbout: "About", navContact: "Contact",
    menu: "Menu", bookService: "Message us on WhatsApp", requestQuote: "Send car details", heroQuoteCta: "Get a quote",
    headerCallUs: "Call us", headerLang: "العربية", headerLangSwitch: "Switch to Arabic", googleReviewsLabel: "Google reviews", reviewNoComment: "No written comment",
    heroTitle: "Clarity before repair.",
    heroBody: "Car repair in {city}. You approve the price before work starts.",
    openingCta: "Request an inspection",
    foundTitle: "You see what we found.", foundBody: "We show you the fault, explain your parts options and quote before you decide.",
    servicesBody: "Not sure what it needs? Start with an inspection.",
    lightTitle: "A light came on?", lightBody: "Choose the warning light and see how urgent it is.", fullCheck: "Check every sign",
    keysTitle: "Leave us the keys.", keysBody: "We inspect the car and call you with a price. You decide.",
    keysCollectBody: "We can collect your car and bring it back. We confirm availability and any charge first.", areasLink: "See collection areas",
    photoCredits: "Photo credits",
    whyHeading: "We agree the price before repairs begin.", makes: "Makes we service", bookingHeading: "Tell us about the car",
    bookingBody: "Send your details on WhatsApp. We'll reply to arrange your inspection.",
    formName: "Your name", formPhone: "Phone number", formVehicle: "Vehicle make & model",
    formService: "Service needed", formSuburb: "Collection area", formProblem: "What is happening?", formMore: "Add car details", formOptional: "optional",
    formVehiclePlaceholder: "e.g. BMW X5", formSuburbPlaceholder: "Neighbourhood or street", formProblemPlaceholder: "Briefly describe what you noticed", formSubmit: "Continue in WhatsApp",
    formRequiredName: "Please add your name.", formInvalidName: "Please enter at least two characters.", formRequiredPhone: "Please add your phone number.", formInvalidPhone: "Please enter a valid international phone number.", formTooLong: "Please shorten this field.", formHandoff: "Send the message in WhatsApp to complete your enquiry.", formOpeningFallback: "Open WhatsApp again", formDisclaimer: "This is an enquiry, not a confirmed booking. We confirm the service and collection time after replying.",
    formDirectWhatsApp: "Skip the form and message us", formNotSure: "Not sure what's wrong?", formChooseService: "Choose a service", reviewsHeading: "Google reviews from our customers",
    googleReviewsCta: "See reviews on Google", mapsDirections: "Get directions",
    visitBody: "Call, message or visit the workshop. We explain the work and agree the price before repair work. Collection arrangements are confirmed on WhatsApp.",
    visitCall: "Call us", visitWhatsApp: "WhatsApp", visitWorkshop: "Address",
    howLink: "Read the collection details",
    faqHeading: "Questions before you book",
    faqBody: "Something else on your mind? Call or message the workshop.", footerBody: "Car servicing and repairs in {area}. Collection arrangements, findings and the price are discussed before work.",
    footerServicesHeading: "Services", hoursHeading: "Opening hours",
    collectionLink: "Collection & repair", privacy: "Privacy policy", terms: "Terms and conditions",
    footerLine: "© {name}",
    footerCompanyHeading: "Company", 
    aboutTitle: "Care that starts with a clear answer", contactTitle: "Talk to the workshop",
  },
    ar: {
    pageTitle: "تصليح سيارات في {city} | {name}", pageDescription: "تصليح وصيانة السيارات في {city}. افحص علامات التحذير وأرسل بيانات سيارتك واتفق على العمل والسعر قبل الإصلاح.",
    navHome: "الرئيسية", navServices: "الخدمات", navCheck: "علامات التحذير", navHow: "كيف تعمل الخدمة", navAbout: "من نحن", navContact: "تواصل معنا",
    menu: "القائمة", bookService: "راسلنا على واتساب", requestQuote: "أرسل بيانات سيارتك", heroQuoteCta: "اطلب عرض سعر",
    headerCallUs: "اتصل بنا", headerLang: "English", headerLangSwitch: "التبديل إلى الإنجليزية", googleReviewsLabel: "تقييمات جوجل", reviewNoComment: "بدون تعليق مكتوب",
    heroTitle: "وضوح قبل الإصلاح",
    heroBody: "إصلاح السيارات في {city}. توافق على السعر قبل بدء العمل.",
    openingCta: "اطلب فحصاً",
    foundTitle: "ترى ما وجدناه.", foundBody: "نريك العطل، ونوضح لك خيارات قطع الغيار والسعر قبل أن تقرر.",
    servicesBody: "لست متأكداً مما تحتاجه السيارة؟ ابدأ بالفحص.",
    lightTitle: "هل ظهر ضوء تحذير؟", lightBody: "اختر ضوء التحذير واعرف مدى خطورته.", fullCheck: "افحص كل العلامات",
    keysTitle: "اترك لنا المفاتيح.", keysBody: "نفحص السيارة ونتصل بك لنخبرك بالسعر. القرار لك.",
    keysCollectBody: "يمكننا استلام سيارتك وإعادتها إليك. نؤكد إمكانية الاستلام وأي رسوم مسبقاً.", areasLink: "اطّلع على مناطق الاستلام",
    photoCredits: "مصادر الصور",
    whyHeading: "نتفق على السعر قبل بدء الإصلاح", makes: "ماركات السيارات التي نخدمها", bookingHeading: "أخبرنا عن سيارتك",
    bookingBody: "أرسل بياناتك عبر واتساب، وسنرد عليك لتنسيق موعد الفحص.",
    formName: "اسمك", formPhone: "رقم الهاتف", formVehicle: "نوع وطراز السيارة",
    formService: "الخدمة المطلوبة", formSuburb: "منطقة الاستلام", formProblem: "ماذا يحدث؟", formMore: "أضف تفاصيل السيارة", formOptional: "اختياري",
    formVehiclePlaceholder: "مثال: بي إم دبليو X5", formSuburbPlaceholder: "الحي أو الشارع", formProblemPlaceholder: "صف ما لاحظته باختصار", formSubmit: "المتابعة في واتساب",
    formRequiredName: "يرجى إضافة الاسم.", formInvalidName: "يرجى كتابة حرفين على الأقل.", formRequiredPhone: "يرجى إضافة رقم الهاتف.", formInvalidPhone: "يرجى كتابة رقم هاتف دولي صحيح.", formTooLong: "يرجى اختصار هذا الحقل.", formHandoff: "أرسل الرسالة في واتساب لإكمال الاستفسار.", formOpeningFallback: "فتح واتساب مرة أخرى", formDisclaimer: "هذا استفسار وليس حجزاً مؤكداً. نؤكد الخدمة ووقت الاستلام بعد الرد عليك.",
    formDirectWhatsApp: "تجاوز النموذج وراسلنا مباشرة", formNotSure: "لست متأكداً من المشكلة", formChooseService: "اختر الخدمة", reviewsHeading: "تقييمات عملائنا على جوجل",
    googleReviewsCta: "عرض التقييمات على جوجل", mapsDirections: "الاتجاهات",
    visitBody: "اتصل أو راسلنا أو زر ورشتنا. نوضح العمل ونتفق على السعر قبل الإصلاح، ونؤكد ترتيبات الاستلام عبر واتساب.",
    visitCall: "اتصل بنا", visitWhatsApp: "واتساب", visitWorkshop: "العنوان",
    howLink: "اقرأ تفاصيل الاستلام",
    faqHeading: "أسئلة قبل الحجز",
    faqBody: "لديك سؤال آخر؟ اتصل بالورشة أو راسلها.", footerBody: "صيانة وإصلاح السيارات في {area}. نوضح ترتيبات الاستلام والنتائج والسعر قبل العمل.",
    footerServicesHeading: "الخدمات", hoursHeading: "ساعات العمل",
    collectionLink: "الاستلام والإصلاح", privacy: "سياسة الخصوصية", terms: "الشروط والأحكام",
    footerLine: "© {name}",
    footerCompanyHeading: "الشركة", 
    aboutTitle: "عناية تبدأ بإجابة واضحة", contactTitle: "تواصل مع الورشة",
  },
});
