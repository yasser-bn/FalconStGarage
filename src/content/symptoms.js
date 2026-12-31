/**
 * The warning-sign checker's rule set.
 *
 * level:
 *   stop  the car should not be driven
 *   soon  drive gently and have it checked within days
 *   plan  no urgency
 *
 * These are cautious rules of thumb. When a sign could be either of two
 * levels, use the more serious one. Anything touching brakes, steering, tyres,
 * fuel, oil pressure or overheating should be reviewed by a mechanic.
 */
export const LEVELS = ["stop", "soon", "plan"];

export const SYMPTOM_GROUPS = [
  { id: "lights", en: "Warning lights", ar: "أضواء التحذير" },
  { id: "control", en: "Brakes and steering", ar: "المكابح والمقود" },
  { id: "ride", en: "Tyres and ride", ar: "الإطارات والثبات" },
  { id: "engine", en: "Engine and starting", ar: "المحرك والتشغيل" },
  { id: "comfort", en: "Cooling and routine", ar: "التكييف والصيانة الدورية" },
];

export const SYMPTOMS = [
  { id: "oil-light", group: "lights", level: "stop", service: "engine-diagnostics", en: "Red oil pressure light", ar: "ضوء ضغط الزيت الأحمر" },
  { id: "overheating", group: "lights", level: "stop", service: "engine-diagnostics", en: "Temperature warning or steam", ar: "تحذير حرارة المحرك أو بخار" },
  { id: "brake-light", group: "lights", level: "stop", service: "brake-repairs", en: "Red brake light stays on", ar: "ضوء المكابح الأحمر لا ينطفئ" },
  { id: "engine-light-flashing", group: "lights", level: "stop", service: "engine-diagnostics", en: "Engine light is flashing", ar: "ضوء المحرك يومض" },
  { id: "engine-light", group: "lights", level: "soon", service: "engine-diagnostics", en: "Engine light is on, not flashing", ar: "ضوء المحرك ثابت ولا يومض" },
  { id: "battery-light", group: "lights", level: "soon", service: "battery-replacement", en: "Battery light while driving", ar: "ضوء البطارية أثناء القيادة" },

  { id: "soft-pedal", group: "control", level: "stop", service: "brake-repairs", en: "Brake pedal is soft or sinks", ar: "دواسة المكابح لينة أو تهبط" },
  { id: "brake-grinding", group: "control", level: "stop", service: "brake-repairs", en: "Grinding when braking", ar: "صوت طحن عند الكبح" },
  { id: "loose-steering", group: "control", level: "stop", service: "suspension", en: "Steering feels loose", ar: "ارتخاء في المقود" },
  { id: "brake-squeal", group: "control", level: "soon", service: "brake-repairs", en: "Squealing when braking", ar: "صوت صفير عند الكبح" },
  { id: "brake-shake", group: "control", level: "soon", service: "brake-repairs", en: "Shaking when braking", ar: "اهتزاز عند الكبح" },

  { id: "tyre-damage", group: "ride", level: "stop", service: "tyres-wheels", en: "Bulge, deep cut or fast air loss", ar: "انتفاخ أو قطع عميق أو فقدان سريع للهواء" },
  { id: "slow-puncture", group: "ride", level: "soon", service: "tyres-wheels", en: "A tyre slowly loses air", ar: "إطار يفقد الهواء ببطء" },
  { id: "speed-shake", group: "ride", level: "soon", service: "tyres-wheels", en: "Shaking at certain speeds", ar: "اهتزاز عند سرعات معينة" },
  { id: "pulls", group: "ride", level: "soon", service: "tyres-wheels", en: "Pulls to one side", ar: "السيارة تنحرف إلى جهة" },
  { id: "clunk", group: "ride", level: "soon", service: "suspension", en: "Clunking over bumps", ar: "صوت طرق فوق المطبات" },

  { id: "fuel-smell", group: "engine", level: "stop", service: "engine-diagnostics", en: "Fuel smell, burning smell or smoke", ar: "رائحة وقود أو احتراق أو دخان" },
  { id: "knocking", group: "engine", level: "stop", service: "engine-diagnostics", en: "Knocking from the engine", ar: "صوت طرق من المحرك" },
  { id: "clicks", group: "engine", level: "soon", service: "battery-replacement", en: "Clicks or cranks slowly", ar: "نقر أو دوران بطيء عند التشغيل" },
  { id: "low-power", group: "engine", level: "soon", service: "engine-diagnostics", en: "Weak, rough or stalling", ar: "ضعف أو اهتزاز أو توقف المحرك" },

  { id: "ac-warm", group: "comfort", level: "plan", service: "air-conditioning", en: "AC is not cold", ar: "المكيف لا يبرد" },
  { id: "ac-smell", group: "comfort", level: "plan", service: "air-conditioning", en: "AC smells or has weak airflow", ar: "رائحة من المكيف أو ضعف الهواء" },
  { id: "service-due", group: "comfort", level: "plan", service: "oil-change", en: "Service reminder", ar: "تنبيه موعد الصيانة" },
  { id: "check-before", group: "comfort", level: "plan", service: "roadworthy", en: "Check before a trip or purchase", ar: "فحص قبل السفر أو الشراء" },
];

export const CHECKER_COPY = {
  en: {
    heading: "What is the car doing?",
    intro: "Pick everything you have noticed. You will see how urgent it is and what to book.",
    pageTitle: "Is it safe to drive? Check your car's warning signs",
    pageDescription: "Pick the warning lights, noises and faults you have noticed and see whether to stop driving, book soon or plan a visit.",
    emptyTitle: "Nothing picked yet",
    emptyBody: "Your result appears here as you choose.",
    levels: {
      stop: { title: "Do not drive it", body: "Pull over when it is safe and switch off the engine. The car should be recovered, not driven to the garage." },
      soon: { title: "Book it in soon", body: "Drive gently and have it checked within a few days. If it gets worse, stop driving." },
      plan: { title: "No rush", body: "Nothing you picked is usually urgent. Book a day that suits you." },
    },
    likely: "Start with",
    send: "Send this on WhatsApp", sendDetails: "Send this with your car details",
    call: "Call the garage",
    clear: "Clear",
    disclaimer: "This is general guidance, not a diagnosis. If the car feels unsafe, stop driving.",
    messageHeading: "Warning-sign check",
    messageSigns: "What I noticed",
    messageUrgency: "Result",
    messageService: "Suggested service",
  },
  ar: {
    heading: "ماذا تلاحظ في سيارتك؟",
    intro: "اختر كل ما لاحظته لتعرف مدى الاستعجال والخدمة المناسبة.",
    pageTitle: "هل القيادة آمنة؟ افحص علامات التحذير في سيارتك",
    pageDescription: "اختر أضواء التحذير والأصوات والأعطال التي لاحظتها لتعرف هل تتوقف عن القيادة أم تحجز قريباً أم تخطط لزيارة.",
    emptyTitle: "لم تختر شيئاً بعد",
    emptyBody: "تظهر النتيجة هنا أثناء الاختيار.",
    levels: {
      stop: { title: "لا تقد السيارة", body: "توقف في مكان آمن وأطفئ المحرك. يجب نقل السيارة بالإنقاذ وليس قيادتها إلى الورشة." },
      soon: { title: "احجز موعداً قريباً", body: "قد السيارة بهدوء وافحصها خلال أيام. توقف عن القيادة إذا ازداد العطل." },
      plan: { title: "لا داعي للاستعجال", body: "ما اخترته ليس عاجلاً في العادة. احجز اليوم الذي يناسبك." },
    },
    likely: "ابدأ بـ",
    send: "أرسل النتيجة عبر واتساب", sendDetails: "أرسل هذا مع بيانات سيارتك",
    call: "اتصل بالورشة",
    clear: "مسح",
    disclaimer: "هذه إرشادات عامة وليست تشخيصاً. إذا شعرت بأن السيارة غير آمنة فتوقف عن القيادة.",
    messageHeading: "فحص علامات التحذير",
    messageSigns: "ما لاحظته",
    messageUrgency: "النتيجة",
    messageService: "الخدمة المقترحة",
  },
};
