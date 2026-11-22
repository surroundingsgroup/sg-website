import {
  servedAreas,
  studioLocation,
  workPinCoords,
  type MapLocation,
  type PortfolioPin,
  type RailItem,
} from "@/lib/locations";

/**
 * Where the studio shoots, for the homepage Global Reach section.
 *
 * Three sources, all already-public or deliberately general:
 *   1. the hand-curated "areas served" in lib/locations.ts
 *   2. the portfolio projects (each has its own public page)
 *   3. a live feed of GENERAL areas from past shoots, published by the Brief
 *      tool (/api/share/shoot-map there): named Florida regions and, outside
 *      Florida, whole states — each with the industries shot there. No cities,
 *      addresses, venues, clients or counts.
 *
 * Output feeds four things: the map's "areas served" rings, the location
 * cards (an area presented like a portfolio piece: a cover from work shot
 * there, the industries, links to that work), the plain-text "all areas"
 * index, and the areaServed structured data.
 *
 * If the feed can't be reached, the snapshot below is used instead, so the
 * page never loses its list.
 */

const FEED_URL = "https://briefs.surroundingsgroup.com/api/share/shoot-map";
/** A live area this close to something already on the map isn't drawn again. */
const NEAR_KM = 30;
/** A Florida project further than this from every region centre isn't placed. */
const REGION_REACH_KM = 130;

type FeedArea = {
  city: string;
  region: string;
  coordinates: [number, number];
  weight?: number;
  verticals?: string[];
};

/** The feed as of 2026-11-22 — fallback only. */
const SNAPSHOT: FeedArea[] = [
  { city: "Tampa Bay", region: "Florida", coordinates: [-82.55, 27.95], verticals: ["multifamily", "automotive", "real_estate", "marine"] },
  { city: "South Florida", region: "Florida", coordinates: [-80.2, 26.05], verticals: ["marine", "private_aviation"] },
  { city: "Sarasota & Bradenton", region: "Florida", coordinates: [-82.55, 27.4], verticals: ["marine", "multifamily", "resort_travel"] },
  { city: "The Palm Beaches", region: "Florida", coordinates: [-80.08, 26.72], verticals: ["multifamily", "marine"] },
  { city: "Orlando & Central Florida", region: "Florida", coordinates: [-81.38, 28.54], verticals: ["multifamily", "real_estate"] },
  { city: "Southwest Florida", region: "Florida", coordinates: [-81.8, 26.4], verticals: ["marine"] },
  { city: "Treasure Coast", region: "Florida", coordinates: [-80.3, 27.3], verticals: ["marine"] },
  { city: "Florida Keys", region: "Florida", coordinates: [-81, 24.75], verticals: ["marine"] },
  { city: "Daytona Beach area", region: "Florida", coordinates: [-81.05, 29.15], verticals: ["real_estate", "marine"] },
  { city: "North Central Florida", region: "Florida", coordinates: [-82.2, 29.3], verticals: ["marine"] },
  { city: "Emerald Coast", region: "Florida", coordinates: [-86.3, 30.4], verticals: ["multifamily"] },
  { city: "Space Coast", region: "Florida", coordinates: [-80.65, 28.3], verticals: ["real_estate"] },
  { city: "Connecticut", region: "United States", coordinates: [-72.8, 41.2], verticals: ["marine"] },
  { city: "New York", region: "United States", coordinates: [-73.2, 40.8] },
  { city: "South Carolina", region: "United States", coordinates: [-80, 33], verticals: ["marine"] },
  { city: "Michigan", region: "United States", coordinates: [-85.3, 45.3], verticals: ["marine"] },
  { city: "Nevada", region: "United States", coordinates: [-115.1, 36.2], verticals: ["private_aviation"] },
  { city: "Illinois", region: "United States", coordinates: [-87.6, 41.9], verticals: ["marine"] },
  { city: "New Jersey", region: "United States", coordinates: [-74, 40.4] },
  { city: "Maine", region: "United States", coordinates: [-68.6, 44.3] },
  { city: "California", region: "United States", coordinates: [-118.4, 34.2], verticals: ["private_aviation"] },
  { city: "Virginia", region: "United States", coordinates: [-76.3, 37], verticals: ["marine"] },
  { city: "North Carolina", region: "United States", coordinates: [-81.1, 36.2], verticals: ["private_aviation"] },
  { city: "Texas", region: "United States", coordinates: [-96.8, 32.8] },
];

const US_STATES = new Set([
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
  "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
  "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
  "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico",
  "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania",
  "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
  "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
]);

/**
 * The only Florida names this page will ever print: the Brief tool's named
 * regions, with their centres. Anything else in the feed is dropped, so the
 * list stays general even if the feed changes shape. A Florida portfolio
 * project belongs to whichever centre is nearest.
 */
const FLORIDA_REGIONS: Record<string, [number, number]> = {
  "Tampa Bay": [-82.55, 27.95],
  "Sarasota & Bradenton": [-82.55, 27.4],
  "Southwest Florida": [-81.8, 26.4],
  "Orlando & Central Florida": [-81.38, 28.54],
  "South Florida": [-80.2, 26.05],
  "The Palm Beaches": [-80.08, 26.72],
  "Treasure Coast": [-80.3, 27.3],
  "Florida Keys": [-81.0, 24.75],
  "Space Coast": [-80.65, 28.3],
  "Daytona Beach area": [-81.05, 29.15],
  "North Central Florida": [-82.2, 29.3],
  "Northeast Florida": [-81.6, 30.3],
  "Emerald Coast": [-86.3, 30.4],
  "Tallahassee area": [-84.28, 30.44],
};

/**
 * Countries and territories a portfolio project's free-text location may end
 * with. Project locations are typed by hand in the CMS ("Miami → Bimini,
 * Bahamas", or blank), so only endings found here (or a U.S. state) are used.
 */
const KNOWN_OVERSEAS = new Set([
  "Antigua", "Anguilla", "Aruba", "Australia", "Bahamas", "Barbados", "Belize", "Bermuda",
  "British Virgin Islands", "Canada", "Cayman Islands", "Colombia", "Costa Rica", "Croatia",
  "Czech Republic", "Dominican Republic", "France", "Germany", "Greece", "Italy", "Jamaica",
  "Japan", "Mexico", "Monaco", "Netherlands", "Panama", "Portugal", "Puerto Rico",
  "Saint Barthélemy", "Saint Lucia", "Singapore", "Spain", "St. Barts", "Switzerland",
  "Thailand", "Turks and Caicos", "U.S. Virgin Islands", "United Arab Emirates",
  "United Kingdom",
]);

/** How a place reads in a sentence. */
const DISPLAY: Record<string, string> = { Bahamas: "The Bahamas" };

/** Industries: the feed's keys and the portfolio's labels → one name + page. */
const VERTICALS: Record<string, { label: string; href: string }> = {
  marine: { label: "Marine", href: "/verticals/marine" },
  private_aviation: { label: "Private Aviation", href: "/verticals/private-aviation" },
  real_estate: { label: "Real Estate", href: "/verticals/real-estate" },
  multifamily: { label: "Multifamily", href: "/verticals/multifamily" },
  resort_travel: { label: "Resorts + Travel", href: "/verticals/resorts-travel" },
  automotive: { label: "Automotive", href: "/verticals/exotic-automotive" },
  hospitality: { label: "Hospitality", href: "/verticals/hospitality-experiences" },
  luxury_goods: { label: "Luxury Goods", href: "/verticals/luxury-goods" },
};
const WORK_LABEL_TO_VERTICAL: Record<string, string> = {
  Marine: "marine",
  "Private Aviation": "private_aviation",
  "Real Estate": "real_estate",
  Multifamily: "multifamily",
  "Resorts + Travel": "resort_travel",
  "Exotic Automotive": "automotive",
  "Hospitality + Experiences": "hospitality",
  "Luxury Goods": "luxury_goods",
};
// Four, so a home market with four active industries shows all of them.
const MAX_VERTICALS = 4;

export type AreaGroup = "florida" | "states" | "overseas";

/** One general area, with enough to present it like a portfolio piece. */
export interface ShootArea {
  name: string;
  group: AreaGroup;
  /** Industries shot there, most-shot first. */
  verticals: { label: string; href: string }[];
  /** Portfolio pieces shot there (public project pages). */
  work: { title: string; href: string; vertical: string }[];
  /** Cover from one of those pieces, when there is one. */
  cover?: { src: string; alt: string; href: string };
}

export interface ShootCoverage {
  /** Map markers: the curated areas plus the live ones not already on the map. */
  served: MapLocation[];
  /** Named Florida regions, home market first. */
  florida: string[];
  /** Other U.S. states, A–Z. */
  states: string[];
  /** Countries and territories outside the mainland U.S., A–Z. */
  overseas: string[];
  /** Areas that have portfolio work to show — the location cards. */
  featured: ShootArea[];
}

function km(a: [number, number], b: [number, number]): number {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLon = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

function validArea(a: FeedArea | null | undefined): a is FeedArea {
  const c = a?.coordinates;
  return (
    !!a &&
    typeof a.city === "string" &&
    a.city.trim().length > 0 &&
    a.city.length <= 40 &&
    typeof a.region === "string" &&
    Array.isArray(c) &&
    c.length === 2 &&
    Number.isFinite(c[0]) &&
    Number.isFinite(c[1])
  );
}

async function loadFeed(): Promise<FeedArea[]> {
  try {
    const res = await fetch(FEED_URL, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return SNAPSHOT;
    const areas = ((await res.json()) as { areas?: FeedArea[] }).areas;
    const clean = Array.isArray(areas) ? areas.filter(validArea) : [];
    return clean.length ? clean : SNAPSHOT;
  } catch {
    return SNAPSHOT;
  }
}

const byName = (a: string, b: string) => a.replace(/^The /, "").localeCompare(b.replace(/^The /, ""));

/** Rough box around Florida — only used for projects whose label names no state or country. */
const inFlorida = ([lon, lat]: [number, number]) => lon > -87.7 && lon < -79.9 && lat > 24.4 && lat < 31.1;

/** Which general area a labelled spot falls in — or null when it can't be placed safely. */
function areaOf(label: string, at: [number, number] | null): { group: AreaGroup; name: string } | null {
  const last = (label.split(",").pop() ?? "").trim();
  if (US_STATES.has(last) && last !== "Florida") return { group: "states", name: last };
  if (KNOWN_OVERSEAS.has(last)) return { group: "overseas", name: DISPLAY[last] ?? last };
  if (at && (last === "Florida" || inFlorida(at))) {
    let best: string | null = null;
    let bestKm = REGION_REACH_KM;
    for (const [name, centre] of Object.entries(FLORIDA_REGIONS)) {
      const d = km(centre, at);
      if (d < bestKm) {
        best = name;
        bestKm = d;
      }
    }
    return best ? { group: "florida", name: best } : null;
  }
  return null;
}

export async function getShootCoverage(pins: PortfolioPin[], rail: RailItem[] = []): Promise<ShootCoverage> {
  const feed = await loadFeed();

  // One record per general area, filled from all three sources.
  type Draft = { name: string; group: AreaGroup; verticals: string[]; work: ShootArea["work"] };
  const drafts = new Map<string, Draft>();
  const draft = (group: AreaGroup, name: string): Draft => {
    const key = `${group}|${name}`;
    let d = drafts.get(key);
    if (!d) drafts.set(key, (d = { name, group, verticals: [], work: [] }));
    return d;
  };
  const addVertical = (d: Draft, key: string | undefined) => {
    if (key && VERTICALS[key] && !d.verticals.includes(key)) d.verticals.push(key);
  };

  // ---- 1. The live feed (also the map markers) ----
  const curatedNames = new Set(servedAreas.map((s) => s.city.toLowerCase()));
  const taken: [number, number][] = [
    studioLocation.coordinates,
    ...pins.map((p) => p.coordinates),
    ...servedAreas.map((s) => s.coordinates),
  ];
  const live: MapLocation[] = [];
  for (const a of feed) {
    const isFlorida = a.region === "Florida";
    if (isFlorida ? !(a.city in FLORIDA_REGIONS) : !US_STATES.has(a.city) || a.city === "Florida") continue;
    const d = draft(isFlorida ? "florida" : "states", a.city);
    for (const v of Array.isArray(a.verticals) ? a.verticals : []) addVertical(d, v);

    if (curatedNames.has(a.city.toLowerCase())) continue;
    if (taken.some((t) => km(t, a.coordinates) <= NEAR_KM)) continue;
    taken.push(a.coordinates);
    const industries = d.verticals.slice(0, MAX_VERTICALS).map((v) => VERTICALS[v].label).join(", ");
    const where = isFlorida ? "Florida" : "United States";
    live.push({
      city: a.city,
      region: industries ? `${where} · ${industries}` : where,
      coordinates: a.coordinates,
      weight: 1,
      type: "served",
    });
  }

  // ---- 2. The hand-curated areas ----
  for (const s of servedAreas) {
    if (/United States$/.test(s.region)) {
      // "California" / "United States", or "Lake of the Ozarks" / "Missouri, United States"
      const name = (s.region.includes(",") ? s.region.split(",")[0] : s.city).trim();
      if (US_STATES.has(name) && name !== "Florida") draft("states", name);
    } else {
      // "Antigua" / "Caribbean" keeps its own name; "Lake Como" / "Italy" rolls up to the country.
      const name = (s.region === "Caribbean" ? s.city : s.region).trim();
      if (name) draft("overseas", DISPLAY[name] ?? name);
    }
  }

  // ---- 3. The portfolio ----
  // Prefer the clean "City, State" / "City, Country" kept per project in
  // lib/locations.ts; fall back to the pin's own label and coordinates.
  for (const pin of pins) {
    for (const pr of pin.projects) {
      const slug = pr.href.replace(/^\/work\//, "");
      const spots = workPinCoords[slug] ?? [{ city: pin.city, coordinates: pin.coordinates }];
      for (const spot of spots) {
        const at = areaOf(spot.city, spot.coordinates);
        if (!at) continue;
        const d = draft(at.group, at.name);
        if (!d.work.some((w) => w.href === pr.href)) d.work.push({ title: pr.title, href: pr.href, vertical: pr.vertical });
      }
    }
  }
  // Industries seen in the portfolio come after the ones from the feed.
  for (const d of drafts.values()) for (const w of d.work) addVertical(d, WORK_LABEL_TO_VERTICAL[w.vertical]);

  // ---- Names for the index + structured data ----
  const names = (group: AreaGroup) => [...drafts.values()].filter((d) => d.group === group).map((d) => d.name).sort(byName);
  const florida = names("florida");
  const home = florida.indexOf("Tampa Bay");
  if (home > 0) florida.unshift(...florida.splice(home, 1));

  // ---- Location cards: areas with portfolio work to show ----
  const covers = new Map(rail.map((r) => [r.href, r]));
  const used = new Set<string>();
  const groupOrder: AreaGroup[] = ["florida", "overseas", "states"];
  const featured: ShootArea[] = [];
  const candidates = [...drafts.values()]
    .filter((d) => d.work.some((w) => covers.has(w.href)))
    .sort(
      (a, b) =>
        groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) ||
        Number(b.name === "Tampa Bay") - Number(a.name === "Tampa Bay") ||
        b.work.length - a.work.length ||
        byName(a.name, b.name),
    );
  for (const d of candidates) {
    // One picture per card, never repeated: a project shot in several places
    // (one cover) gets a single card; its other areas stay in the text index.
    const free = d.work.filter((w) => covers.has(w.href) && !used.has(w.href));
    if (!free.length) continue;
    // Lead with a piece from the industry shot most in that area, if there is one.
    const pick = free.find((w) => WORK_LABEL_TO_VERTICAL[w.vertical] === d.verticals[0]) ?? free[0];
    used.add(pick.href);
    const c = covers.get(pick.href)!;
    featured.push({
      name: d.name,
      group: d.group,
      verticals: d.verticals.slice(0, MAX_VERTICALS).map((v) => VERTICALS[v]),
      // The pictured piece leads the list of links.
      work: [pick, ...d.work.filter((w) => w.href !== pick.href)],
      cover: { src: c.cover, alt: c.alt || `${pick.title}, shot in ${d.name}`, href: pick.href },
    });
  }

  return {
    served: [...servedAreas, ...live],
    florida,
    states: names("states"),
    overseas: names("overseas"),
    featured,
  };
}
