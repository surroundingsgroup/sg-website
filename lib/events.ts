/**
 * Events + trade shows across our eight verticals: the boat shows, trade
 * shows, conferences, concours and fairs our clients plan their year around.
 *
 * Modeled on the Nautical Network events explorer. These recur every year
 * but their exact dates move, so each one carries its usual month and the
 * part of the month it lands in (early / mid / late) rather than a precise
 * day. The page computes the NEXT occurrence from today, so once an event
 * passes it rolls to next year and the list is always forward-looking.
 *
 * `covered` marks events our team has shot for a client. Keep it honest:
 * only set it for events with a delivered project on the All Projects board
 * (checked 2026-12-17). Upcoming work (boot Düsseldorf 2027) doesn't count
 * until it's shot.
 */

export type EventVertical =
  | "marine"
  | "real-estate"
  | "multifamily"
  | "private-aviation"
  | "resorts-travel"
  | "hospitality-experiences"
  | "exotic-automotive"
  | "luxury-goods";

export type EventRegion = "US" | "International";
export type EventPart = "early" | "mid" | "late";

export interface IndustryEvent {
  id: string;
  name: string;
  location: string;
  /** Usual month, 1–12. */
  month: number;
  /** Where in the month it usually lands. */
  part: EventPart;
  vertical: EventVertical;
  /** Short format label, e.g. "Boat show", "Trade show", "Concours". */
  type: string;
  region: EventRegion;
  /** We've shot this event for a client. */
  covered?: boolean;
}

/** Filter order + short labels (the full names live in lib/verticals.ts). */
/** `audience` reads as "Where {audience} gathers" on the vertical pages. */
export const EVENT_VERTICALS: { slug: EventVertical; label: string; audience: string }[] = [
  { slug: "marine", label: "Marine", audience: "the marine industry" },
  { slug: "real-estate", label: "Real Estate", audience: "real estate" },
  { slug: "multifamily", label: "Multifamily", audience: "multifamily" },
  { slug: "private-aviation", label: "Aviation", audience: "private aviation" },
  { slug: "resorts-travel", label: "Resorts + Travel", audience: "luxury travel" },
  { slug: "hospitality-experiences", label: "Hospitality", audience: "hospitality" },
  { slug: "exotic-automotive", label: "Automotive", audience: "the car world" },
  { slug: "luxury-goods", label: "Luxury Goods", audience: "luxury" },
];

export function verticalLabel(slug: EventVertical): string {
  return EVENT_VERTICALS.find((v) => v.slug === slug)?.label ?? slug;
}

export const INDUSTRY_EVENTS: IndustryEvent[] = [
  // ---- Marine ----
  { id: "boot-dusseldorf", name: "boot Düsseldorf", location: "Düsseldorf, Germany", month: 1, part: "mid", vertical: "marine", type: "Boat show", region: "International" },
  { id: "st-pete-boat-show", name: "St. Petersburg Power & Sailboat Show", location: "St. Petersburg, FL", month: 1, part: "mid", vertical: "marine", type: "Boat show", region: "US", covered: true },
  { id: "miami-boat-show", name: "Discover Boating Miami International Boat Show", location: "Miami, FL", month: 2, part: "mid", vertical: "marine", type: "Boat show", region: "US", covered: true },
  { id: "palm-beach-boat-show", name: "Palm Beach International Boat Show", location: "West Palm Beach, FL", month: 3, part: "late", vertical: "marine", type: "Boat show", region: "US", covered: true },
  { id: "boyne-thunder", name: "Boyne Thunder Poker Run", location: "Charlevoix, MI", month: 7, part: "mid", vertical: "marine", type: "Poker run", region: "US", covered: true },
  { id: "ozarks-shootout", name: "Lake of the Ozarks Shootout", location: "Lake of the Ozarks, MO", month: 8, part: "late", vertical: "marine", type: "Race", region: "US", covered: true },
  { id: "cannes-yachting", name: "Cannes Yachting Festival", location: "Cannes, France", month: 9, part: "early", vertical: "marine", type: "Boat show", region: "International", covered: true },
  { id: "newport-boat-show", name: "Newport International Boat Show", location: "Newport, RI", month: 9, part: "mid", vertical: "marine", type: "Boat show", region: "US", covered: true },
  { id: "monaco-yacht-show", name: "Monaco Yacht Show", location: "Monaco", month: 9, part: "late", vertical: "marine", type: "Boat show", region: "International", covered: true },
  { id: "ibex", name: "IBEX, International BoatBuilders' Exhibition", location: "Tampa, FL", month: 10, part: "early", vertical: "marine", type: "Trade show", region: "US" },
  { id: "annapolis-powerboat", name: "Annapolis Powerboat Show", location: "Annapolis, MD", month: 10, part: "early", vertical: "marine", type: "Boat show", region: "US", covered: true },
  { id: "flibs", name: "Fort Lauderdale International Boat Show", location: "Fort Lauderdale, FL", month: 10, part: "late", vertical: "marine", type: "Boat show", region: "US", covered: true },
  { id: "metstrade", name: "METSTRADE", location: "Amsterdam, Netherlands", month: 11, part: "mid", vertical: "marine", type: "Trade show", region: "International" },
  { id: "global-superyacht-forum", name: "Global Superyacht Forum", location: "Amsterdam, Netherlands", month: 11, part: "mid", vertical: "marine", type: "Conference", region: "International" },
  { id: "workboat-show", name: "International WorkBoat Show", location: "New Orleans, LA", month: 12, part: "early", vertical: "marine", type: "Trade show", region: "US", covered: true },
  { id: "antigua-charter-show", name: "Antigua Charter Yacht Show", location: "English Harbour, Antigua", month: 12, part: "early", vertical: "marine", type: "Boat show", region: "International", covered: true },

  // ---- Real Estate + Development ----
  { id: "inman-ny", name: "Inman Connect New York", location: "New York, NY", month: 1, part: "late", vertical: "real-estate", type: "Conference", region: "US" },
  { id: "ibs-kbis", name: "International Builders' Show + KBIS", location: "Las Vegas, NV / Orlando, FL", month: 2, part: "mid", vertical: "real-estate", type: "Trade show", region: "US" },
  { id: "mipim", name: "MIPIM", location: "Cannes, France", month: 3, part: "mid", vertical: "real-estate", type: "Trade show", region: "International" },
  { id: "icsc-las-vegas", name: "ICSC Las Vegas", location: "Las Vegas, NV", month: 5, part: "mid", vertical: "real-estate", type: "Trade show", region: "US" },
  { id: "pcbc", name: "PCBC", location: "Anaheim, CA", month: 6, part: "mid", vertical: "real-estate", type: "Trade show", region: "US" },
  { id: "inman-sd", name: "Inman Connect San Diego", location: "San Diego, CA", month: 7, part: "late", vertical: "real-estate", type: "Conference", region: "US" },
  { id: "nar-nxt", name: "NAR NXT, the REALTOR® Experience", location: "Rotates, US", month: 11, part: "mid", vertical: "real-estate", type: "Conference", region: "US" },

  // ---- Multifamily ----
  { id: "nmhc-annual", name: "NMHC Annual Meeting", location: "Rotates, US", month: 1, part: "late", vertical: "multifamily", type: "Conference", region: "US" },
  { id: "apartmentalize", name: "NAA Apartmentalize", location: "Rotates, US", month: 6, part: "mid", vertical: "multifamily", type: "Trade show", region: "US" },
  { id: "faa-conference", name: "Florida Apartment Association Conference + Trade Show", location: "Orlando, FL", month: 8, part: "late", vertical: "multifamily", type: "Trade show", region: "US" },
  { id: "mfe", name: "Multifamily Executive Conference", location: "Las Vegas, NV", month: 10, part: "early", vertical: "multifamily", type: "Conference", region: "US" },

  // ---- Private Aviation ----
  { id: "sun-n-fun", name: "SUN 'n FUN Aerospace Expo", location: "Lakeland, FL", month: 4, part: "early", vertical: "private-aviation", type: "Air show", region: "US" },
  { id: "ebace", name: "EBACE", location: "Geneva, Switzerland", month: 5, part: "late", vertical: "private-aviation", type: "Trade show", region: "International" },
  { id: "oshkosh", name: "EAA AirVenture Oshkosh", location: "Oshkosh, WI", month: 7, part: "late", vertical: "private-aviation", type: "Air show", region: "US" },
  { id: "nbaa-bace", name: "NBAA-BACE", location: "Rotates, US", month: 10, part: "mid", vertical: "private-aviation", type: "Trade show", region: "US", covered: true },

  // ---- Resorts + Travel ----
  { id: "itb-berlin", name: "ITB Berlin", location: "Berlin, Germany", month: 3, part: "early", vertical: "resorts-travel", type: "Trade show", region: "International" },
  { id: "seatrade-cruise", name: "Seatrade Cruise Global", location: "Miami Beach, FL", month: 4, part: "early", vertical: "resorts-travel", type: "Trade show", region: "US" },
  { id: "virtuoso-week", name: "Virtuoso Travel Week", location: "Las Vegas, NV", month: 8, part: "mid", vertical: "resorts-travel", type: "Conference", region: "US" },
  { id: "wtm-london", name: "WTM London", location: "London, UK", month: 11, part: "early", vertical: "resorts-travel", type: "Trade show", region: "International" },
  { id: "iltm-cannes", name: "ILTM Cannes", location: "Cannes, France", month: 12, part: "early", vertical: "resorts-travel", type: "Trade show", region: "International" },

  // ---- Hospitality + Experiences ----
  { id: "alis", name: "Americas Lodging Investment Summit (ALIS)", location: "Los Angeles, CA", month: 1, part: "late", vertical: "hospitality-experiences", type: "Conference", region: "US" },
  { id: "sobe-wine-food", name: "South Beach Wine & Food Festival", location: "Miami Beach, FL", month: 2, part: "late", vertical: "hospitality-experiences", type: "Festival", region: "US" },
  { id: "nyu-hospitality", name: "NYU International Hospitality Industry Investment Conference", location: "New York, NY", month: 6, part: "early", vertical: "hospitality-experiences", type: "Conference", region: "US" },
  { id: "aspen-food-wine", name: "FOOD & WINE Classic in Aspen", location: "Aspen, CO", month: 6, part: "mid", vertical: "hospitality-experiences", type: "Festival", region: "US" },

  // ---- Exotic Automotive ----
  { id: "barrett-jackson", name: "Barrett-Jackson Scottsdale", location: "Scottsdale, AZ", month: 1, part: "mid", vertical: "exotic-automotive", type: "Auction", region: "US" },
  { id: "the-amelia", name: "The Amelia", location: "Amelia Island, FL", month: 3, part: "early", vertical: "exotic-automotive", type: "Concours", region: "US" },
  { id: "villa-deste", name: "Concorso d'Eleganza Villa d'Este", location: "Lake Como, Italy", month: 5, part: "late", vertical: "exotic-automotive", type: "Concours", region: "International" },
  { id: "goodwood-fos", name: "Goodwood Festival of Speed", location: "West Sussex, UK", month: 7, part: "mid", vertical: "exotic-automotive", type: "Festival", region: "International" },
  { id: "monterey-car-week", name: "Monterey Car Week + Pebble Beach Concours", location: "Monterey, CA", month: 8, part: "mid", vertical: "exotic-automotive", type: "Concours", region: "US" },
  { id: "sema", name: "SEMA Show", location: "Las Vegas, NV", month: 11, part: "early", vertical: "exotic-automotive", type: "Trade show", region: "US" },

  // ---- Luxury Goods ----
  { id: "watches-wonders", name: "Watches and Wonders Geneva", location: "Geneva, Switzerland", month: 4, part: "mid", vertical: "luxury-goods", type: "Trade show", region: "International" },
  { id: "salone-mobile", name: "Salone del Mobile.Milano", location: "Milan, Italy", month: 4, part: "mid", vertical: "luxury-goods", type: "Fair", region: "International" },
  { id: "couture", name: "Couture Show", location: "Las Vegas, NV", month: 5, part: "late", vertical: "luxury-goods", type: "Trade show", region: "US" },
  { id: "jck", name: "JCK Las Vegas", location: "Las Vegas, NV", month: 6, part: "early", vertical: "luxury-goods", type: "Trade show", region: "US" },
  { id: "art-basel-miami", name: "Art Basel Miami Beach + Miami Art Week", location: "Miami Beach, FL", month: 12, part: "early", vertical: "luxury-goods", type: "Fair", region: "US" },
];

const PART_DAY: Record<EventPart, number> = { early: 5, mid: 15, late: 25 };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export interface NextEvent {
  event: IndustryEvent;
  /** Representative date for sorting: the 5th, 15th or 25th of the month. */
  sortKey: number;
  year: number;
  /** "Mar" */
  monthShort: string;
  /** "Mid March 2027" */
  when: string;
  /** Whole months from `today` to the event (0 = this month). */
  monthsAway: number;
}

/**
 * The next time an event comes around, from `today` (YYYY-MM-DD, Eastern).
 * An event stays listed until its part of the month is over (early: through
 * the 10th, mid: the 20th, late: month end), then rolls to next year.
 */
export function nextOccurrence(ev: IndustryEvent, today: string): NextEvent {
  const [ty, tm, td] = today.split("-").map(Number);
  const lastDay = ev.part === "early" ? 10 : ev.part === "mid" ? 20 : 31;
  const passed = ev.month < tm || (ev.month === tm && td > lastDay);
  const year = passed ? ty + 1 : ty;
  const part = ev.part.charAt(0).toUpperCase() + ev.part.slice(1);
  return {
    event: ev,
    sortKey: year * 10000 + ev.month * 100 + PART_DAY[ev.part],
    year,
    monthShort: MONTHS[ev.month - 1],
    when: `${part} ${MONTHS_LONG[ev.month - 1]} ${year}`,
    monthsAway: (year - ty) * 12 + (ev.month - tm),
  };
}

/** Every event's next occurrence, soonest first. */
export function upcomingEvents(today: string, vertical?: EventVertical): NextEvent[] {
  return INDUSTRY_EVENTS.filter((e) => !vertical || e.vertical === vertical)
    .map((e) => nextOccurrence(e, today))
    .sort((a, b) => a.sortKey - b.sortKey || a.event.name.localeCompare(b.event.name));
}

/** "This month" / "Next month" / "In 4 months". */
export function awayLabel(monthsAway: number): string {
  if (monthsAway <= 0) return "This month";
  if (monthsAway === 1) return "Next month";
  return `In ${monthsAway} months`;
}

/** Today's date in Eastern time as YYYY-MM-DD (server or client). */
export function todayEastern(at: Date = new Date()): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(at);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
