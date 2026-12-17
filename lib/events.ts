/**
 * Events + trade shows across our eight verticals: the boat shows, trade
 * shows, conferences, concours and fairs our clients plan their year around.
 *
 * Modeled on the Nautical Network events explorer. Each event carries its
 * usual month and the part of the month it lands in (early / mid / late),
 * plus the organizer's announced dates by year in `dates` when they're
 * published. The page shows exact dates when it has them for the next
 * edition and typical timing otherwise, and rolls each event forward once it
 * ends, so the list is always forward-looking.
 *
 * Upkeep: dates and host cities were checked against organizer sites on
 * 2026-12-17. As organizers announce the next edition, add that year to
 * `dates`, and for shows that move city each year (ULI, NAA, NAR NXT,
 * NBAA-BACE, IPW...) update `location` at the same time.
 *
 * `covered` marks events our team has shot. Keep it honest: only set it for
 * events with a completed project on the All Projects board (checked
 * 2026-12-17). Upcoming work (boot Düsseldorf, the NY Boat Show move-in)
 * doesn't count until it's shot.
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
  /** Announced dates by year, start + end (YYYY-MM-DD). */
  dates?: Record<number, [string, string]>;
  /** Every-other-year shows: which years they run. */
  cycle?: "odd" | "even";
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
  { id: "st-pete-boat-show", name: "St. Petersburg Power & Sailboat Show", location: "St. Petersburg, FL", month: 1, part: "mid", vertical: "marine", type: "Boat show", region: "US", covered: true, dates: { 2027: ["2027-01-14", "2027-01-17"] } },
  { id: "stuart-boat-show", name: "Stuart Boat Show", location: "Stuart, FL", month: 1, part: "mid", vertical: "marine", type: "Boat show", region: "US", dates: { 2027: ["2027-01-15", "2027-01-17"] } },
  { id: "ny-boat-show", name: "Discover Boating New York Boat Show", location: "New York, NY", month: 1, part: "late", vertical: "marine", type: "Boat show", region: "US", dates: { 2027: ["2027-01-20", "2027-01-24"] } },
  { id: "boot-dusseldorf", name: "boot Düsseldorf", location: "Düsseldorf, Germany", month: 1, part: "late", vertical: "marine", type: "Boat show", region: "International", dates: { 2027: ["2027-01-23", "2027-01-31"] } },
  { id: "seattle-boat-show", name: "Seattle Boat Show", location: "Seattle, WA", month: 2, part: "early", vertical: "marine", type: "Boat show", region: "US", dates: { 2027: ["2027-02-05", "2027-02-13"] } },
  { id: "miami-boat-show", name: "Discover Boating Miami International Boat Show", location: "Miami Beach, FL", month: 2, part: "mid", vertical: "marine", type: "Boat show", region: "US", covered: true, dates: { 2027: ["2027-02-10", "2027-02-14"] } },
  { id: "bahamas-charter-show", name: "Bahamas Charter Yacht Show", location: "Nassau, Bahamas", month: 2, part: "late", vertical: "marine", type: "Charter show", region: "International", dates: { 2027: ["2027-02-24", "2027-02-28"] } },
  { id: "tampa-bay-boat-show", name: "Tampa Bay Boat Show", location: "Tampa, FL", month: 3, part: "early", vertical: "marine", type: "Boat show", region: "US", dates: { 2027: ["2027-03-05", "2027-03-07"] } },
  { id: "palm-beach-boat-show", name: "Palm Beach International Boat Show", location: "West Palm Beach, FL", month: 3, part: "mid", vertical: "marine", type: "Boat show", region: "US", covered: true, dates: { 2027: ["2027-03-17", "2027-03-21"] } },
  { id: "armature-works-boat-show", name: "Armature Works Boat Show", location: "Tampa, FL", month: 4, part: "mid", vertical: "marine", type: "Boat show", region: "US", covered: true },
  { id: "singapore-yachting", name: "Singapore Yachting Festival", location: "Sentosa Cove, Singapore", month: 4, part: "late", vertical: "marine", type: "Boat show", region: "International", covered: true, dates: { 2027: ["2027-04-22", "2027-04-25"] } },
  { id: "suncoast-boat-show", name: "Suncoast Boat Show", location: "Sarasota, FL", month: 4, part: "late", vertical: "marine", type: "Boat show", region: "US", covered: true, dates: { 2027: ["2027-04-23", "2027-04-25"] } },
  { id: "medys", name: "Mediterranean Yacht Show", location: "Nafplion, Greece", month: 5, part: "early", vertical: "marine", type: "Charter show", region: "International", dates: { 2027: ["2027-05-08", "2027-05-12"] } },
  { id: "great-lakes-boating", name: "Great Lakes Boating Festival", location: "Grosse Pointe Shores, MI", month: 5, part: "mid", vertical: "marine", type: "Boat show", region: "US" },
  { id: "windy-city-boat-show", name: "Windy City Boat & Yacht Show", location: "Chicago, IL", month: 6, part: "mid", vertical: "marine", type: "Boat show", region: "US", covered: true, dates: { 2027: ["2027-06-11", "2027-06-13"] } },
  { id: "boyne-thunder", name: "Boyne Thunder Poker Run", location: "Boyne City, MI", month: 7, part: "mid", vertical: "marine", type: "Poker run", region: "US", covered: true, dates: { 2027: ["2027-07-09", "2027-07-10"] } },
  { id: "sydney-boat-show", name: "Australian International Boat Show", location: "Sydney, Australia", month: 7, part: "late", vertical: "marine", type: "Boat show", region: "International", dates: { 2027: ["2027-07-29", "2027-08-01"] } },
  { id: "ozarks-shootout", name: "Lake of the Ozarks Shootout", location: "Osage Beach, MO", month: 8, part: "late", vertical: "marine", type: "Race", region: "US", covered: true, dates: { 2027: ["2027-08-28", "2027-08-29"] } },
  { id: "cannes-yachting", name: "Cannes Yachting Festival", location: "Cannes, France", month: 9, part: "early", vertical: "marine", type: "Boat show", region: "International", covered: true, dates: { 2027: ["2027-09-07", "2027-09-12"] } },
  { id: "newport-boat-show", name: "Newport International Boat Show", location: "Newport, RI", month: 9, part: "mid", vertical: "marine", type: "Boat show", region: "US", covered: true, dates: { 2027: ["2027-09-16", "2027-09-19"] } },
  { id: "southampton-boat-show", name: "Southampton International Boat Show", location: "Southampton, UK", month: 9, part: "mid", vertical: "marine", type: "Boat show", region: "International", dates: { 2027: ["2027-09-18", "2027-09-25"] } },
  { id: "monaco-yacht-show", name: "Monaco Yacht Show", location: "Monaco", month: 9, part: "late", vertical: "marine", type: "Boat show", region: "International", covered: true, dates: { 2027: ["2027-09-22", "2027-09-25"] } },
  { id: "genoa-boat-show", name: "Genoa International Boat Show", location: "Genoa, Italy", month: 9, part: "late", vertical: "marine", type: "Boat show", region: "International", dates: { 2027: ["2027-09-30", "2027-10-05"] } },
  { id: "annapolis-powerboat", name: "Annapolis Powerboat Show", location: "Annapolis, MD", month: 10, part: "early", vertical: "marine", type: "Boat show", region: "US", covered: true, dates: { 2027: ["2027-10-07", "2027-10-10"] } },
  { id: "flibs", name: "Fort Lauderdale International Boat Show", location: "Fort Lauderdale, FL", month: 10, part: "late", vertical: "marine", type: "Boat show", region: "US", covered: true, dates: { 2027: ["2027-10-27", "2027-10-31"] } },
  { id: "dubai-boat-show", name: "Dubai International Boat Show", location: "Dubai, UAE", month: 11, part: "early", vertical: "marine", type: "Boat show", region: "International", dates: { 2027: ["2027-11-03", "2027-11-07"] } },
  { id: "key-west-powerboat-week", name: "Key West Powerboat Week", location: "Key West, FL", month: 11, part: "mid", vertical: "marine", type: "Poker run", region: "US", covered: true },
  { id: "superyacht-forum", name: "The Superyacht Forum", location: "Amsterdam, Netherlands", month: 11, part: "mid", vertical: "marine", type: "Conference", region: "International" },
  { id: "metstrade", name: "METSTRADE", location: "Amsterdam, Netherlands", month: 11, part: "mid", vertical: "marine", type: "Trade show", region: "International", dates: { 2027: ["2027-11-16", "2027-11-18"] } },
  { id: "workboat-show", name: "International WorkBoat Show", location: "New Orleans, LA", month: 12, part: "early", vertical: "marine", type: "Trade show", region: "US", covered: true, dates: { 2027: ["2027-12-01", "2027-12-03"] } },
  { id: "antigua-charter-show", name: "Antigua Charter Yacht Show", location: "English Harbour, Antigua", month: 12, part: "early", vertical: "marine", type: "Charter show", region: "International", covered: true, dates: { 2027: ["2027-12-04", "2027-12-09"] } },
  { id: "ibex", name: "IBEX, International BoatBuilders' Exhibition", location: "Tampa, FL", month: 12, part: "early", vertical: "marine", type: "Trade show", region: "US", dates: { 2027: ["2027-12-07", "2027-12-09"] } },

  // ---- Real Estate + Development ----
  { id: "inman-ny", name: "Inman Connect New York", location: "New York, NY", month: 1, part: "late", vertical: "real-estate", type: "Conference", region: "US", dates: { 2027: ["2027-01-26", "2027-01-28"] } },
  { id: "ibs-kbis", name: "International Builders' Show + KBIS", location: "Las Vegas, NV", month: 2, part: "early", vertical: "real-estate", type: "Trade show", region: "US", dates: { 2027: ["2027-02-02", "2027-02-04"] } },
  { id: "mipim", name: "MIPIM", location: "Cannes, France", month: 3, part: "mid", vertical: "real-estate", type: "Trade show", region: "International", dates: { 2027: ["2027-03-16", "2027-03-19"] } },
  { id: "leadingre-limitless", name: "LeadingRE LIMITLESS", location: "Las Vegas, NV", month: 3, part: "late", vertical: "real-estate", type: "Conference", region: "US", dates: { 2027: ["2027-03-22", "2027-03-24"] } },
  { id: "uli-spring", name: "ULI Spring Meeting", location: "Seattle, WA", month: 5, part: "mid", vertical: "real-estate", type: "Conference", region: "US", dates: { 2027: ["2027-05-11", "2027-05-13"] } },
  { id: "icsc-las-vegas", name: "ICSC Las Vegas", location: "Las Vegas, NV", month: 5, part: "late", vertical: "real-estate", type: "Trade show", region: "US", dates: { 2027: ["2027-05-24", "2027-05-26"] } },
  { id: "inman-luxury-connect", name: "Inman Luxury Connect", location: "San Diego, CA", month: 7, part: "late", vertical: "real-estate", type: "Conference", region: "US", dates: { 2027: ["2027-07-26", "2027-07-27"] } },
  { id: "inman-sd", name: "Inman Connect San Diego", location: "San Diego, CA", month: 7, part: "late", vertical: "real-estate", type: "Conference", region: "US", dates: { 2027: ["2027-07-27", "2027-07-30"] } },
  { id: "pcbc", name: "PCBC", location: "Chula Vista, CA", month: 7, part: "late", vertical: "real-estate", type: "Trade show", region: "US" },
  { id: "florida-realtors", name: "Florida Realtors Convention + Trade Expo", location: "Orlando, FL", month: 8, part: "late", vertical: "real-estate", type: "Expo", region: "US", dates: { 2027: ["2027-08-25", "2027-08-26"] } },
  { id: "expo-real", name: "EXPO REAL", location: "Munich, Germany", month: 10, part: "early", vertical: "real-estate", type: "Trade show", region: "International", dates: { 2027: ["2027-10-04", "2027-10-06"] } },
  { id: "leaders-in-luxury", name: "Leaders in Luxury", location: "Rotates, US", month: 10, part: "mid", vertical: "real-estate", type: "Conference", region: "US" },
  { id: "uli-fall", name: "ULI Fall Meeting", location: "Philadelphia, PA", month: 10, part: "mid", vertical: "real-estate", type: "Conference", region: "US", dates: { 2027: ["2027-10-18", "2027-10-20"] } },
  { id: "trd-miami-forum", name: "The Real Deal Miami Real Estate Forum", location: "Miami, FL", month: 11, part: "early", vertical: "real-estate", type: "Conference", region: "US" },
  { id: "nar-nxt", name: "NAR NXT, the REALTOR® Experience", location: "San Diego, CA", month: 11, part: "mid", vertical: "real-estate", type: "Conference", region: "US", dates: { 2027: ["2027-11-12", "2027-11-14"] } },

  // ---- Multifamily ----
  { id: "nmhc-annual", name: "NMHC Annual Meeting", location: "Las Vegas, NV", month: 1, part: "late", vertical: "multifamily", type: "Conference", region: "US", dates: { 2027: ["2027-01-26", "2027-01-28"] } },
  { id: "imn-multifamily-fl", name: "IMN Middle-Market Multifamily Florida", location: "Orlando, FL", month: 2, part: "mid", vertical: "multifamily", type: "Conference", region: "US", dates: { 2027: ["2027-02-10", "2027-02-11"] } },
  { id: "mfe-summit", name: "MFE Leadership Summit", location: "Vail, CO", month: 2, part: "late", vertical: "multifamily", type: "Summit", region: "US", dates: { 2027: ["2027-02-28", "2027-03-02"] } },
  { id: "baaa-trade-show", name: "Bay Area Apartment Association Trade Show", location: "Tampa, FL", month: 4, part: "mid", vertical: "multifamily", type: "Trade show", region: "US", dates: { 2027: ["2027-04-14", "2027-04-14"] } },
  { id: "aim-conference", name: "AIM, Apartment Innovation + Marketing", location: "Huntington Beach, CA", month: 5, part: "early", vertical: "multifamily", type: "Conference", region: "US", dates: { 2027: ["2027-05-02", "2027-05-05"] } },
  { id: "apartmentalize", name: "NAA Apartmentalize", location: "Denver, CO", month: 6, part: "mid", vertical: "multifamily", type: "Trade show", region: "US", dates: { 2027: ["2027-06-15", "2027-06-17"] } },
  { id: "faa-inspire", name: "Inspire, Powered by the Florida Apartment Association", location: "Orlando, FL", month: 10, part: "late", vertical: "multifamily", type: "Trade show", region: "US", dates: { 2027: ["2027-10-27", "2027-10-29"] } },
  { id: "mfe", name: "Multifamily Executive Conference", location: "Newport Beach, CA", month: 11, part: "early", vertical: "multifamily", type: "Conference", region: "US" },
  { id: "nmhc-optech", name: "NMHC OPTECH Conference + Expo", location: "Las Vegas, NV", month: 11, part: "mid", vertical: "multifamily", type: "Conference", region: "US", dates: { 2027: ["2027-11-15", "2027-11-17"] } },

  // ---- Private Aviation ----
  { id: "nbaa-opf-forum", name: "NBAA Regional Forum, Miami-Opa locka", location: "Opa-locka, FL", month: 2, part: "early", vertical: "private-aviation", type: "Trade show", region: "US", dates: { 2027: ["2027-02-03", "2027-02-03"] } },
  { id: "nbaa-sdc", name: "NBAA Schedulers + Dispatchers Conference", location: "Fort Lauderdale, FL", month: 2, part: "late", vertical: "private-aviation", type: "Conference", region: "US", dates: { 2027: ["2027-02-22", "2027-02-24"] } },
  { id: "verticon", name: "VERTICON", location: "Anaheim, CA", month: 3, part: "mid", vertical: "private-aviation", type: "Trade show", region: "US", dates: { 2027: ["2027-03-15", "2027-03-18"] } },
  { id: "sun-n-fun", name: "SUN 'n FUN Aerospace Expo", location: "Lakeland, FL", month: 4, part: "early", vertical: "private-aviation", type: "Air show", region: "US", dates: { 2027: ["2027-04-06", "2027-04-11"] } },
  { id: "aero-friedrichshafen", name: "AERO Friedrichshafen", location: "Friedrichshafen, Germany", month: 4, part: "mid", vertical: "private-aviation", type: "Trade show", region: "International", dates: { 2027: ["2027-04-14", "2027-04-17"] } },
  { id: "paris-air-show", name: "Paris Air Show", location: "Le Bourget, France", month: 6, part: "mid", vertical: "private-aviation", type: "Air show", region: "International", cycle: "odd", dates: { 2027: ["2027-06-14", "2027-06-20"] } },
  { id: "farnborough", name: "Farnborough International Airshow", location: "Farnborough, UK", month: 7, part: "mid", vertical: "private-aviation", type: "Air show", region: "International", cycle: "even", dates: { 2028: ["2028-07-17", "2028-07-21"] } },
  { id: "oshkosh", name: "EAA AirVenture Oshkosh", location: "Oshkosh, WI", month: 7, part: "late", vertical: "private-aviation", type: "Air show", region: "US", dates: { 2027: ["2027-07-26", "2027-08-01"] } },
  { id: "nbaa-bace", name: "NBAA-BACE", location: "Las Vegas, NV", month: 10, part: "mid", vertical: "private-aviation", type: "Trade show", region: "US", covered: true, dates: { 2027: ["2027-10-19", "2027-10-21"] } },
  { id: "cji-miami", name: "Corporate Jet Investor Miami", location: "Miami Beach, FL", month: 11, part: "mid", vertical: "private-aviation", type: "Conference", region: "US" },
  { id: "mebaa", name: "MEBAA Show", location: "Dubai, UAE", month: 12, part: "early", vertical: "private-aviation", type: "Trade show", region: "International", cycle: "even" },

  // ---- Resorts + Travel ----
  { id: "itb-berlin", name: "ITB Berlin", location: "Berlin, Germany", month: 3, part: "early", vertical: "resorts-travel", type: "Trade show", region: "International", dates: { 2027: ["2027-03-16", "2027-03-18"] } },
  { id: "seatrade-cruise", name: "Seatrade Cruise Global", location: "Miami Beach, FL", month: 4, part: "early", vertical: "resorts-travel", type: "Trade show", region: "US", dates: { 2027: ["2027-04-05", "2027-04-08"] } },
  { id: "ipw", name: "IPW", location: "New Orleans, LA", month: 5, part: "early", vertical: "resorts-travel", type: "Trade show", region: "US", dates: { 2027: ["2027-05-02", "2027-05-06"] } },
  { id: "iltm-latin-america", name: "ILTM Latin America", location: "São Paulo, Brazil", month: 5, part: "early", vertical: "resorts-travel", type: "Trade show", region: "International", dates: { 2027: ["2027-05-03", "2027-05-06"] } },
  { id: "iltm-asia-pacific", name: "ILTM Asia Pacific", location: "Singapore", month: 6, part: "late", vertical: "resorts-travel", type: "Trade show", region: "International", dates: { 2027: ["2027-06-28", "2027-07-01"] } },
  { id: "virtuoso-week", name: "Virtuoso Travel Week", location: "Las Vegas, NV", month: 8, part: "mid", vertical: "resorts-travel", type: "Conference", region: "US", dates: { 2027: ["2027-08-07", "2027-08-13"] } },
  { id: "pure-life", name: "PURE Life Experiences", location: "Marrakech, Morocco", month: 9, part: "early", vertical: "resorts-travel", type: "Trade show", region: "International", dates: { 2027: ["2027-09-06", "2027-09-09"] } },
  { id: "iltm-north-america", name: "ILTM North America", location: "Nassau, Bahamas", month: 9, part: "late", vertical: "resorts-travel", type: "Trade show", region: "International", dates: { 2027: ["2027-09-27", "2027-09-30"] } },
  { id: "global-wellness-summit", name: "Global Wellness Summit", location: "London, UK", month: 10, part: "late", vertical: "resorts-travel", type: "Summit", region: "International", dates: { 2027: ["2027-10-31", "2027-11-03"] } },
  { id: "wtm-london", name: "WTM London", location: "London, UK", month: 11, part: "early", vertical: "resorts-travel", type: "Trade show", region: "International", dates: { 2027: ["2027-11-02", "2027-11-04"] } },
  { id: "signature-travel", name: "Signature Travel Network Conference", location: "Orlando, FL", month: 11, part: "mid", vertical: "resorts-travel", type: "Conference", region: "US" },
  { id: "iltm-cannes", name: "ILTM Cannes", location: "Cannes, France", month: 11, part: "late", vertical: "resorts-travel", type: "Trade show", region: "International", dates: { 2027: ["2027-11-29", "2027-12-02"] } },

  // ---- Hospitality + Experiences ----
  { id: "alis", name: "Americas Lodging Investment Summit (ALIS)", location: "Los Angeles, CA", month: 1, part: "late", vertical: "hospitality-experiences", type: "Summit", region: "US", dates: { 2027: ["2027-01-25", "2027-01-27"] } },
  { id: "bitac-luxury", name: "BITAC Luxury", location: "Amelia Island, FL", month: 2, part: "early", vertical: "hospitality-experiences", type: "Summit", region: "US", dates: { 2027: ["2027-02-07", "2027-02-09"] } },
  { id: "sobe-wine-food", name: "South Beach Wine & Food Festival", location: "Miami Beach, FL", month: 2, part: "late", vertical: "hospitality-experiences", type: "Festival", region: "US", dates: { 2027: ["2027-02-25", "2027-02-28"] } },
  { id: "pebble-beach-food-wine", name: "Pebble Beach Food & Wine", location: "Pebble Beach, CA", month: 4, part: "early", vertical: "hospitality-experiences", type: "Festival", region: "US", dates: { 2027: ["2027-04-01", "2027-04-04"] } },
  { id: "hd-expo", name: "HD Expo + Conference", location: "Las Vegas, NV", month: 5, part: "early", vertical: "hospitality-experiences", type: "Expo", region: "US", dates: { 2027: ["2027-05-03", "2027-05-05"] } },
  { id: "ihif-emea", name: "International Hospitality Investment Forum (IHIF EMEA)", location: "Berlin, Germany", month: 5, part: "mid", vertical: "hospitality-experiences", type: "Conference", region: "International", dates: { 2027: ["2027-05-10", "2027-05-12"] } },
  { id: "nyu-ihif", name: "NYU International Hospitality Investment Forum", location: "New York, NY", month: 6, part: "early", vertical: "hospitality-experiences", type: "Conference", region: "US", dates: { 2027: ["2027-06-06", "2027-06-08"] } },
  { id: "aspen-food-wine", name: "FOOD & WINE Classic in Aspen", location: "Aspen, CO", month: 6, part: "mid", vertical: "hospitality-experiences", type: "Festival", region: "US", dates: { 2027: ["2027-06-18", "2027-06-20"] } },
  { id: "lodging-conference", name: "The Lodging Conference", location: "Phoenix, AZ", month: 9, part: "late", vertical: "hospitality-experiences", type: "Conference", region: "US", dates: { 2027: ["2027-09-27", "2027-09-29"] } },
  { id: "nycwff", name: "New York City Wine & Food Festival", location: "New York, NY", month: 10, part: "mid", vertical: "hospitality-experiences", type: "Festival", region: "US", dates: { 2027: ["2027-10-14", "2027-10-17"] } },
  { id: "florida-restaurant-show", name: "Florida Restaurant Show", location: "Orlando, FL", month: 11, part: "early", vertical: "hospitality-experiences", type: "Trade show", region: "US", dates: { 2027: ["2027-11-07", "2027-11-09"] } },
  { id: "bdny", name: "Boutique Design New York (BDNY)", location: "New York, NY", month: 11, part: "mid", vertical: "hospitality-experiences", type: "Trade show", region: "US", dates: { 2027: ["2027-11-14", "2027-11-15"] } },

  // ---- Exotic Automotive ----
  { id: "mecum-kissimmee", name: "Mecum Kissimmee", location: "Kissimmee, FL", month: 1, part: "early", vertical: "exotic-automotive", type: "Auction", region: "US", dates: { 2027: ["2027-01-05", "2027-01-17"] } },
  { id: "barrett-jackson", name: "Barrett-Jackson Scottsdale", location: "Scottsdale, AZ", month: 1, part: "late", vertical: "exotic-automotive", type: "Auction", region: "US", dates: { 2027: ["2027-01-23", "2027-01-31"] } },
  { id: "rolex-24", name: "Rolex 24 at Daytona", location: "Daytona Beach, FL", month: 1, part: "late", vertical: "exotic-automotive", type: "Race", region: "US", dates: { 2027: ["2027-01-28", "2027-01-31"] } },
  { id: "cavallino", name: "Palm Beach Cavallino Classic", location: "Boca Raton, FL", month: 2, part: "mid", vertical: "exotic-automotive", type: "Concours", region: "US", dates: { 2027: ["2027-02-19", "2027-02-21"] } },
  { id: "miami-concours", name: "Miami Concours", location: "Miami, FL", month: 2, part: "late", vertical: "exotic-automotive", type: "Concours", region: "US", dates: { 2027: ["2027-02-21", "2027-02-21"] } },
  { id: "st-pete-grand-prix", name: "Grand Prix of St. Petersburg", location: "St. Petersburg, FL", month: 2, part: "late", vertical: "exotic-automotive", type: "Race", region: "US", covered: true },
  { id: "the-amelia", name: "The Amelia", location: "Amelia Island, FL", month: 3, part: "early", vertical: "exotic-automotive", type: "Concours", region: "US", dates: { 2027: ["2027-03-04", "2027-03-07"] } },
  { id: "f1-miami", name: "Formula 1 Miami Grand Prix", location: "Miami Gardens, FL", month: 5, part: "early", vertical: "exotic-automotive", type: "Race", region: "US", dates: { 2027: ["2027-04-30", "2027-05-02"] } },
  { id: "villa-deste", name: "Concorso d'Eleganza Villa d'Este", location: "Lake Como, Italy", month: 5, part: "late", vertical: "exotic-automotive", type: "Concours", region: "International" },
  { id: "goodwood-fos", name: "Goodwood Festival of Speed", location: "West Sussex, UK", month: 7, part: "mid", vertical: "exotic-automotive", type: "Festival", region: "International", dates: { 2027: ["2027-07-15", "2027-07-18"] } },
  { id: "monterey-car-week", name: "Monterey Car Week + Pebble Beach Concours", location: "Monterey, CA", month: 8, part: "mid", vertical: "exotic-automotive", type: "Concours", region: "US", dates: { 2027: ["2027-08-06", "2027-08-15"] } },
  { id: "hampton-court-concours", name: "Concours of Elegance Hampton Court", location: "London, UK", month: 9, part: "early", vertical: "exotic-automotive", type: "Concours", region: "International", dates: { 2027: ["2027-09-03", "2027-09-05"] } },
  { id: "goodwood-revival", name: "Goodwood Revival", location: "West Sussex, UK", month: 9, part: "mid", vertical: "exotic-automotive", type: "Race", region: "International", dates: { 2027: ["2027-09-17", "2027-09-19"] } },
  { id: "sema", name: "SEMA Show", location: "Las Vegas, NV", month: 11, part: "early", vertical: "exotic-automotive", type: "Trade show", region: "US", dates: { 2027: ["2027-11-02", "2027-11-05"] } },

  // ---- Luxury Goods ----
  { id: "palm-beach-show", name: "The Palm Beach Show", location: "West Palm Beach, FL", month: 2, part: "mid", vertical: "luxury-goods", type: "Fair", region: "US", dates: { 2027: ["2027-02-11", "2027-02-16"] } },
  { id: "frieze-la", name: "Frieze Los Angeles", location: "Santa Monica, CA", month: 2, part: "late", vertical: "luxury-goods", type: "Fair", region: "US", dates: { 2027: ["2027-02-25", "2027-02-28"] } },
  { id: "tefaf-maastricht", name: "TEFAF Maastricht", location: "Maastricht, Netherlands", month: 3, part: "mid", vertical: "luxury-goods", type: "Fair", region: "International", dates: { 2027: ["2027-03-13", "2027-03-18"] } },
  { id: "watches-wonders", name: "Watches and Wonders Geneva", location: "Geneva, Switzerland", month: 4, part: "early", vertical: "luxury-goods", type: "Trade show", region: "International", dates: { 2027: ["2027-04-05", "2027-04-11"] } },
  { id: "salone-mobile", name: "Salone del Mobile.Milano", location: "Milan, Italy", month: 4, part: "mid", vertical: "luxury-goods", type: "Fair", region: "International", dates: { 2027: ["2027-04-13", "2027-04-18"] } },
  { id: "couture", name: "Couture Show", location: "Las Vegas, NV", month: 6, part: "early", vertical: "luxury-goods", type: "Trade show", region: "US", dates: { 2027: ["2027-06-02", "2027-06-06"] } },
  { id: "jck", name: "JCK Las Vegas", location: "Las Vegas, NV", month: 6, part: "early", vertical: "luxury-goods", type: "Trade show", region: "US", dates: { 2027: ["2027-06-04", "2027-06-07"] } },
  { id: "art-basel", name: "Art Basel", location: "Basel, Switzerland", month: 6, part: "mid", vertical: "luxury-goods", type: "Fair", region: "International", dates: { 2027: ["2027-06-17", "2027-06-20"] } },
  { id: "frieze-london", name: "Frieze London + Frieze Masters", location: "London, UK", month: 10, part: "mid", vertical: "luxury-goods", type: "Fair", region: "International", dates: { 2027: ["2027-10-13", "2027-10-17"] } },
  { id: "art-basel-paris", name: "Art Basel Paris", location: "Paris, France", month: 10, part: "late", vertical: "luxury-goods", type: "Fair", region: "International", dates: { 2027: ["2027-10-22", "2027-10-24"] } },
  { id: "dubai-watch-week", name: "Dubai Watch Week", location: "Dubai, UAE", month: 11, part: "mid", vertical: "luxury-goods", type: "Fair", region: "International", cycle: "odd" },
  { id: "design-miami", name: "Design Miami", location: "Miami Beach, FL", month: 12, part: "early", vertical: "luxury-goods", type: "Fair", region: "US" },
  { id: "art-basel-miami", name: "Art Basel Miami Beach + Miami Art Week", location: "Miami Beach, FL", month: 12, part: "early", vertical: "luxury-goods", type: "Fair", region: "US", dates: { 2027: ["2027-12-03", "2027-12-05"] } },
];

const PART_DAY: Record<EventPart, number> = { early: 5, mid: 15, late: 25 };
const PART_LAST_DAY: Record<EventPart, number> = { early: 10, mid: 20, late: 31 };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export interface NextEvent {
  event: IndustryEvent;
  /** YYYYMMDD of the start (or a representative day), for sorting. */
  sortKey: number;
  year: number;
  /** "Mar" */
  monthShort: string;
  /** Under the month: "17–25" with exact dates, else "Mid". */
  dayLabel: string;
  /** "Jan 17–25, 2027" with exact dates, else "Mid January 2027". */
  when: string;
  /** True when these are the organizer's announced dates. */
  exact: boolean;
  /** "Happening now" / "In 9 days" / "In 3 weeks" / "Next month" / "In 4 months". */
  away: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const dayNum = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000;

function runsIn(ev: IndustryEvent, year: number): boolean {
  if (!ev.cycle) return true;
  return ev.cycle === "odd" ? year % 2 === 1 : year % 2 === 0;
}

function monthsAwayLabel(months: number): string {
  if (months <= 0) return "This month";
  if (months === 1) return "Next month";
  return `In ${months} months`;
}

function exactRange(start: string, end: string): { dayLabel: string; when: string } {
  const [sy, sm, sd] = start.split("-").map(Number);
  const [, em, ed] = end.split("-").map(Number);
  if (start === end) return { dayLabel: String(sd), when: `${MONTHS[sm - 1]} ${sd}, ${sy}` };
  if (sm === em) return { dayLabel: `${sd}–${ed}`, when: `${MONTHS[sm - 1]} ${sd}–${ed}, ${sy}` };
  return {
    dayLabel: `${sd} – ${MONTHS[em - 1]} ${ed}`,
    when: `${MONTHS[sm - 1]} ${sd} – ${MONTHS[em - 1]} ${ed}, ${sy}`,
  };
}

/**
 * The next time an event comes around, from `today` (YYYY-MM-DD, Eastern).
 * With announced dates it stays listed through its last day. Without them it
 * stays listed until its part of the month is over (early: through the
 * 10th, mid: the 20th, late: month end). Then it rolls to the next year it
 * runs.
 */
export function nextOccurrence(ev: IndustryEvent, today: string): NextEvent {
  const ty = +today.slice(0, 4);
  const tm = +today.slice(5, 7);
  for (let year = ty; ; year++) {
    if (!runsIn(ev, year)) continue;
    const announced = ev.dates?.[year];
    if (announced) {
      const [start, end] = announced;
      if (end < today) continue;
      const days = dayNum(start) - dayNum(today);
      const sm = +start.slice(5, 7);
      const away =
        days <= 0
          ? "Happening now"
          : days === 1
            ? "Tomorrow"
            : days <= 13
              ? `In ${days} days`
              : days <= 62
                ? `In ${Math.round(days / 7)} weeks`
                : monthsAwayLabel(Math.round(days / 30.44));
      return { event: ev, sortKey: +start.replace(/-/g, ""), year, monthShort: MONTHS[sm - 1], exact: true, away, ...exactRange(start, end) };
    }
    if (ymd(year, ev.month, PART_LAST_DAY[ev.part]) < today) continue;
    const part = ev.part.charAt(0).toUpperCase() + ev.part.slice(1);
    return {
      event: ev,
      sortKey: year * 10000 + ev.month * 100 + PART_DAY[ev.part],
      year,
      monthShort: MONTHS[ev.month - 1],
      dayLabel: part,
      when: `${part} ${MONTHS_LONG[ev.month - 1]} ${year}`,
      exact: false,
      away: monthsAwayLabel((year - ty) * 12 + (ev.month - tm)),
    };
  }
}

/** Every event's next occurrence, soonest first. */
export function upcomingEvents(today: string, vertical?: EventVertical): NextEvent[] {
  return INDUSTRY_EVENTS.filter((e) => !vertical || e.vertical === vertical)
    .map((e) => nextOccurrence(e, today))
    .sort((a, b) => a.sortKey - b.sortKey || a.event.name.localeCompare(b.event.name));
}

/** Today's date in Eastern time as YYYY-MM-DD (server or client). */
export function todayEastern(at: Date = new Date()): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(at);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
