/**
 * Everything that identifies the garage lives in this file.
 * Edit it, then run `npm run doctor` to see what still needs your details.
 *
 * The values below describe an invented garage. The phone numbers come from
 * the 555-01xx range reserved for fiction, so nobody gets called by accident.
 */
export default {
  name: { en: "Falcon Street Garage", ar: "كراج شارع الصقر" },
  // Shown next to the logo. The two parts sit on two lines.
  wordmark: { en: ["Falcon Street", "Garage"], ar: ["كراج", "شارع الصقر"] },
  logo: "/images/logo.svg",

  city: { en: "Port Sahra", ar: "ميناء الصحراء" },
  area: { en: "Harbour Industrial Area", ar: "المنطقة الصناعية بالميناء" },
  country: { en: "United Arab Emirates", ar: "الإمارات العربية المتحدة" },
  countryCode: "AE", // ISO 3166-1, used in structured data and og:locale

  // The first phone is the main one. `tel` is digits with a leading +.
  phones: [
    { tel: "+12025550143", display: "+1 202 555 0143" },
    { tel: "+12025550178", display: "+1 202 555 0178" },
  ],
  whatsapp: "+12025550143",

  // Set both coordinates to show a map, directions and geo structured data.
  // Leave as null to show the address only.
  location: { lat: null, lng: null, mapsUrl: "" },

  // Local opening times, 24-hour clock. null means closed.
  timezone: "Asia/Dubai",
  weekStart: "sat",
  hours: {
    sat: ["08:00", "19:30"],
    sun: ["08:00", "19:30"],
    mon: ["08:00", "19:30"],
    tue: ["08:00", "19:30"],
    wed: ["08:00", "19:30"],
    thu: ["08:00", "19:30"],
    fri: null,
  },

  // Neighbourhoods where the garage collects cars.
  collectionAreas: {
    en: ["Harbour District", "Old Town", "Palm Quarter", "Airport Road", "North Marina"],
    ar: ["حي الميناء", "المدينة القديمة", "حي النخيل", "طريق المطار", "المارينا الشمالية"],
  },

  // Written as plain text. Car makers' logos are trademarks, so none ship here.
  makes: ["Toyota", "Nissan", "Mitsubishi", "Hyundai", "Kia", "Mercedes-Benz", "BMW", "Land Rover", "Mazda", "Volkswagen", "Jeep", "Audi"],

  // Google reviews need server credentials. See docs/GOOGLE-REVIEWS-SETUP.md.
  reviews: false,
};
