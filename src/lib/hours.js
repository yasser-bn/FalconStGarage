const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const NAMES = {
  en: { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" },
  ar: { sun: "الأحد", mon: "الاثنين", tue: "الثلاثاء", wed: "الأربعاء", thu: "الخميس", fri: "الجمعة", sat: "السبت" },
};
const SCHEMA_NAMES = NAMES.en;

const toMinutes = (time) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

export const dayName = (day, lang = "en") => NAMES[lang][day];

/**
 * Formats "19:30" by hand instead of through Intl: Node and browsers ship
 * different ICU data, and a different space character breaks hydration.
 */
export function formatTime(time, lang = "en") {
  const [hour, minute] = time.split(":").map(Number);
  const suffix = lang === "ar" ? (hour < 12 ? "ص" : "م") : (hour < 12 ? "AM" : "PM");
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export function orderedDays(weekStart = "mon") {
  const start = Math.max(DAYS.indexOf(weekStart), 0);
  return DAYS.map((_, index) => DAYS[(start + index) % 7]);
}

/** Merges neighbouring days that share the same times into one row. */
export function groupHours(hours, weekStart) {
  const groups = [];
  for (const day of orderedDays(weekStart)) {
    const range = hours[day] || null;
    const last = groups.at(-1);
    if (last && String(last.range) === String(range)) last.days.push(day);
    else groups.push({ days: [day], range });
  }
  return groups;
}

export function hoursLines(hours, weekStart, lang = "en") {
  return groupHours(hours, weekStart).map(({ days, range }) => {
    const label = days.length === 1 ? dayName(days[0], lang) : `${dayName(days[0], lang)} – ${dayName(days.at(-1), lang)}`;
    const closed = lang === "ar" ? "مغلق" : "Closed";
    return `${label}: ${range ? `${formatTime(range[0], lang)} – ${formatTime(range[1], lang)}` : closed}`;
  });
}

function localClock(timezone, now) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(now)
      .map(({ type, value }) => [type, value]),
  );
  return { day: parts.weekday.toLowerCase(), minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** Is the garage open right now, on the garage's clock rather than the visitor's? */
export function openStatus(hours, timezone, now = new Date()) {
  const { day, minutes } = localClock(timezone, now);
  const today = hours[day];
  if (today && minutes >= toMinutes(today[0]) && minutes < toMinutes(today[1])) {
    return { open: true, day, closesAt: today[1] };
  }
  for (let ahead = 0; ahead <= 7; ahead += 1) {
    const next = DAYS[(DAYS.indexOf(day) + ahead) % 7];
    const range = hours[next];
    if (range && (ahead > 0 || minutes < toMinutes(range[0]))) {
      return { open: false, day, opensDay: next, opensAt: range[0], daysAhead: ahead };
    }
  }
  return { open: false, day, opensDay: null, opensAt: null, daysAhead: null };
}

export function openStatusLabel(status, lang = "en") {
  const isAr = lang === "ar";
  if (status.open) return isAr ? `مفتوح الآن، حتى ${formatTime(status.closesAt, lang)}` : `Open now, until ${formatTime(status.closesAt, lang)}`;
  if (!status.opensDay) return isAr ? "مغلق" : "Closed";
  const time = formatTime(status.opensAt, lang);
  const when = status.daysAhead === 0 ? (isAr ? "اليوم" : "today") : status.daysAhead === 1 ? (isAr ? "غداً" : "tomorrow") : dayName(status.opensDay, lang);
  return isAr ? `مغلق الآن، نفتح ${when} ${time}` : `Closed now, opens ${when} at ${time}`;
}

export function schemaHours(hours, weekStart) {
  return groupHours(hours, weekStart).filter(({ range }) => range).map(({ days, range }) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: days.map((day) => SCHEMA_NAMES[day]),
    opens: range[0],
    closes: range[1],
  }));
}
