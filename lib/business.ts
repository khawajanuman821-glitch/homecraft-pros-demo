// ============================================================
//  BUSINESS SETTINGS — the ONLY file you change for a new client
// ============================================================
// Change the name, phone, area, hours, services and prices below.
// The website, the request form, the admin page and the AI
// assistant all read their information from this file.

export const business = {
  // ---- Basic info ----
  name: "HomeCraft Pros",
  city: "Austin, TX",
  phone: "(512) 555-0182",
  phoneLink: "+15125550182", // same number, digits only, with +1 for the US
  serviceArea: "Austin, Round Rock, Cedar Park, Pflugerville & Georgetown",
  hours: "Mon – Sat: 7:00 AM – 7:00 PM",
  emergency: "24/7 for plumbing, heating & cooling and electrical (after-hours fee: $75)",
  diagnosticFee: "$89 diagnostic visit, waived when you book the repair",
  warranty: "1-year labor warranty",

  // ---- Appointment booking (used by the AI phone receptionist + Google Calendar) ----
  booking: {
    timeZone: "America/Chicago", // the business's time zone (Austin = Central Time)
    days: [1, 2, 3, 4, 5, 6], // 0 = Sunday ... 6 = Saturday
    startHour: 8, // first appointment starts at 8:00 AM
    endHour: 18, // last appointment must end by 6:00 PM
    slotMinutes: 120, // each appointment window is 2 hours
    daysAhead: 7, // how far ahead callers can book
  },

  // Set to false for a real client (removes "Demo… Not a real business")
  isDemo: true,

  // ---- Homepage text ----
  emergencyBar: "🚨 24/7 emergency plumbing, heating & electrical:",
  heroBadge: "Serving Austin, TX & nearby areas",
  heroTitle: "One call fixes it all.",
  heroHighlight: "Plumbing, HVAC, electrical & carpentry.",
  heroText:
    "Licensed, insured technicians for every part of your home. Upfront prices, on-time arrivals and a 1-year labor warranty.",
  tagline: "Plumbing · Heating & Cooling · Electrical · Carpentry",

  // ---- Services (shown on the homepage and in the request form) ----
  services: [
    {
      icon: "🔧",
      title: "Plumbing",
      price: "from $150",
      items: ["Drain unclogging", "Leak repair", "Toilets & faucets", "Water heaters"],
    },
    {
      icon: "🌡️",
      title: "Heating & Cooling",
      price: "tune-up $129",
      items: ["AC repair", "Furnace repair", "Seasonal tune-ups", "Smart thermostats"],
    },
    {
      icon: "⚡",
      title: "Electrical",
      price: "from $120",
      items: ["Outlets & switches", "Lights & ceiling fans", "EV chargers", "Panel upgrades"],
    },
    {
      icon: "🪚",
      title: "Carpentry & Woodwork",
      price: "from $200",
      items: ["Doors & frames", "Custom shelving", "Deck & fence repair", "Cabinet repair"],
    },
  ],

  // ---- "Popular jobs" price card on the homepage ----
  popularJobs: [
    ["🔧 Drain unclogging", "$150"],
    ["🌡️ AC / furnace tune-up", "$129"],
    ["⚡ Outlet or switch install", "$120"],
    ["🪚 Door install or repair", "$250"],
  ],

  // ---- Full price list (the AI assistant uses this) ----
  priceList: `
Plumbing:
- Drain unclogging: from $150
- Leak repair: from $175
- Toilet repair or replacement: from $180
- Water heater installation: from $1,200
Heating & Cooling:
- AC or furnace tune-up: $129
- AC or furnace repair: from $200
- Thermostat installation: from $150
Electrical:
- Outlet or switch installation: from $120
- Ceiling fan or light fixture installation: from $160
- EV charger installation: from $650
- Electrical panel upgrade: quoted on site
Carpentry & Woodwork:
- Door installation or repair: from $250
- Custom shelving: from $350
- Deck or fence repair: from $400
- Cabinet repair: from $200
`,
};
