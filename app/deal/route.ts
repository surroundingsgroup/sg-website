/**
 * Quick Add Deal — standalone internal sales tool at /deal.
 *
 * A faithful port of the original deal.php: one endpoint, where GET serves
 * the single-page app (public/deal-assets/app.{css,js}) and POST runs the
 * actions (login / logout / users / search / submit). Adds a deal to the
 * Nautical Network "Deals - new" board and links a contact on "Contacts - new".
 *
 * Secrets live in the environment, never in a shipped file:
 *   MONDAY_DEAL_TOKEN  — Monday API token with access to the boards below
 *                        (falls back to MONDAY_API_TOKEN if unset)
 *   DEAL_TEAM_PIN      — the shared team PIN
 *
 * Auth is a signed, HTTP-only cookie: value is `exp.hmac`, where the HMAC
 * is keyed on `TOKEN|PIN`, so rotating either instantly invalidates sessions.
 */
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEALS_BOARD = 9889817939;
const CONTACTS_BOARD = 9889822568;
// Deals board — vertical + granular type (cascading), added 2026-11-17. The
// SG/Nautical brand split is retired, so every deal lands under one brand.
const DEAL_VERTICAL_COL = "color_mm96y6a6";
const DEAL_TYPE_COL = "dropdown_mm96v0nb";
const DEAL_COMPANY_COL = "text_mm969c83"; // the client company the deal is for
const DEAL_PROPERTY_COL = "text_mm97cf0x"; // specific property/project (Company = the management firm)
const DEAL_NEEDS_PHONE_COL = "boolean_mm98jm1w"; // checkbox: deal has no phone on file → reminder
const PHONE_REMINDER_FALLBACK = "15141566"; // Billy — nudge recipient when a deal has no BD/AM
const DEAL_BRAND_DEFAULT = "Surroundings Group";
// Contacts board — same Vertical + Type classification, so a contact inherits
// the company's vertical/type from its deal (the flat "Contact type" is retired).
const C_VERTICAL = "color_mm96z7xr";
const C_TYPE = "dropdown_mm96g65y";
const C_TITLE = "text_mm974719"; // contact job title
// New form submissions land here for review, then get dragged into "Active Deals".
const DEAL_INTAKE_GROUP = "group_mm91n945";
// "Prospecting Reach Outs" — the dual-mode form's Prospect side writes here.
const PROSPECT_BOARD = 9889827523;
// New form submissions land in "Prospect Intake" (top) for daily review, then
// get dragged down into "New Prospects" (group id "topics") once vetted.
const PROSPECT_GROUP = "group_mm96tfym";
const ACCOUNT_URL = "https://nauticalnetwork.monday.com";
const TZ = "America/New_York";
const COOKIE = "qad_auth";
const COOKIE_DAYS = 180;

const TOKEN = process.env.MONDAY_DEAL_TOKEN || process.env.MONDAY_API_TOKEN || "";
const PIN = process.env.DEAL_TEAM_PIN || "";

const BRANDS = ["Surroundings Group", "Nautical Network", "Hive Digital Marketing"];
// Unified Lead Source master list — shared by the Deal + Prospect forms and
// mirrored on both boards' "Lead Source" columns (migrated 2026-11-17).
const LEAD_SOURCES = ["Referral", "Returning Client", "Current Retainer / Add-On", "Win Back", "Network",
  "In-Person", "Event / Show", "Cold Call", "Call In", "Text / WhatsApp", "Email — Inbound", "Email — Outbound",
  "Website Inbound", "LinkedIn", "Instagram — Nautical", "Instagram — Surroundings", "IG DM — Inbound", "IG DM — Outbound"];
const SOURCES = LEAD_SOURCES;
const SERVICES = ["Content", "Social Media", "Website", "Brand Strategy", "Distribution", "Events", "Paid Ads", "Travel Quote", "Influencer"];
const STAGES = ["Discovery Set", "Capabilities Review", "Proposal Sent", "Negotiation", "Nurture"];
const RANKS = ["High Urgency - Tier 1", "Active Opp - Tier 2", "Early/Nurture - Tier 3", "Cold/Stalled - Tier 4"];
const TYPES = ["One Time", "Recurring", "Mix (One time + Recurring)", "Renewal"];

/* ---- Prospect board ("Prospecting Reach Outs") columns + options ---- */
const P_FULLNAME = "text_mkzsremz"; // First & Last Name
const P_COMPANY = "text_mkzsastj";
const P_EMAIL = "email_mkzsmnxs";
const P_PHONE = "phone_mkzs6a83";
const P_VERTICAL = "color_mm96w31q"; // Vertical (recolored to match Deals/Contacts palette)
const P_SOURCE = "color_mkzst6h8"; // Lead Source
const P_DEALNAME = "text_mkzv5sa3";
const P_STATUS = "color_mm5f8ptv";
const P_BD = "person";
const P_IDENTIFIER = "multiple_person_mm5ejpb2"; // doubles as "who added it"
const P_LASTTOUCH = "date4";
const P_TYPE = "dropdown_mm96qprr"; // granular company type (cascades from vertical)
const P_TITLE = "text_mm97np35"; // contact job title (carries to the contact on conversion)

// Prospects are now classified by vertical (the SG/Nautical brand split is retired).
const PROSPECT_VERTICALS = ["Marine", "Real Estate & Development", "Multifamily", "Private Aviation",
  "Resorts & Travel", "Hospitality & Experiences", "Automotive", "Luxury Goods", "Other"];
const PROSPECT_SOURCES = LEAD_SOURCES;
const PROSPECT_STATUSES = ["New Prospect", "Attempted to Engage", "Engaged", "Meeting Set", "Proposal Sent", "Unqualified", "CLOSED"];

// Granular company type, cascading from the vertical. The form shows only the
// subset for the chosen vertical; the Monday "Type" dropdown holds the union.
const VERTICAL_TYPES: Record<string, string[]> = {
  "Marine": ["Dealer / Brokerage", "Boat / Yacht Builder", "Marina", "Charter Operator", "Yacht Management", "Service / Refit", "Marine Products", "Technology", "Association", "Other"],
  "Real Estate & Development": ["Developer / Builder", "Architect", "Interior Designer", "Brokerage / Agent", "Pool Builder", "Landscape / Outdoor", "Home Service Company", "Property Management", "Technology", "Association", "Other"],
  "Multifamily": ["Developer", "Owner / Operator", "Property Management", "Amenity Provider", "Technology", "Association", "Other"],
  "Private Aviation": ["Charter Operator", "Aircraft Dealer / Broker", "FBO", "Management Company", "MRO / Maintenance", "OEM / Manufacturer", "Technology", "Association", "Other"],
  "Resorts & Travel": ["Resort", "Hotel", "Vacation Rental", "Travel Advisor", "Cruise / Yacht Charter", "Tourism Board / DMO", "Technology", "Association", "Other"],
  "Hospitality & Experiences": ["Restaurant", "Bar / Nightlife", "Event Venue", "Experience / Activity", "Catering", "Club / Membership", "Technology", "Association", "Other"],
  "Automotive": ["Dealership", "OEM / Manufacturer", "Exotic / Luxury Rental", "Custom / Aftermarket", "Service / Detailing", "Technology", "Association", "Other"],
  "Luxury Goods": ["Jewelry / Watches", "Fashion / Apparel", "Art / Gallery", "Wine & Spirits", "Home / Furnishings", "Retail / Boutique", "Technology", "Association", "Other"],
  "Other": ["Creative Agency", "Finance / Wealth", "Professional Services", "Nonprofit", "Technology", "Association", "Other"],
};
const ALL_TYPES = Array.from(new Set(Object.values(VERTICAL_TYPES).flat()));

const SECURITY_HEADERS: Record<string, string> = {
  "X-Robots-Tag": "noindex, nofollow",
  "X-Frame-Options": "DENY",
};

/* ---------------- auth ---------------- */
function authSig(exp: string): string {
  return crypto.createHmac("sha256", `${TOKEN}|${PIN}`).update(exp).digest("hex");
}
function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}
function isAuthed(req: NextRequest): boolean {
  const c = req.cookies.get(COOKIE)?.value ?? "";
  const dot = c.indexOf(".");
  if (dot < 0) return false;
  const exp = c.slice(0, dot);
  const sig = c.slice(dot + 1);
  if (!/^\d+$/.test(exp) || parseInt(exp, 10) <= Math.floor(Date.now() / 1000)) return false;
  return safeEqual(authSig(exp), sig);
}
function setAuthCookie(res: NextResponse, on: boolean): void {
  if (on) {
    const exp = String(Math.floor(Date.now() / 1000) + COOKIE_DAYS * 86400);
    res.cookies.set(COOKIE, `${exp}.${authSig(exp)}`, {
      path: "/", httpOnly: true, sameSite: "strict",
      secure: process.env.NODE_ENV === "production", maxAge: COOKIE_DAYS * 86400,
    });
  } else {
    res.cookies.set(COOKIE, "", {
      path: "/", httpOnly: true, sameSite: "strict",
      secure: process.env.NODE_ENV === "production", maxAge: 0,
    });
  }
}

/* ---------------- helpers ---------------- */
function json(data: unknown, status = 200): NextResponse {
  const res = NextResponse.json(data, { status });
  res.headers.set("Cache-Control", "no-store");
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.headers.set(k, v);
  return res;
}
function today(): string {
  // YYYY-MM-DD in America/New_York (en-CA yields ISO-style date parts).
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function pick(v: unknown, allowed: string[]): string | null {
  return typeof v === "string" && allowed.includes(v) ? v : null;
}
function clean(v: unknown, max = 200): string {
  return String(v ?? "").trim().slice(0, max);
}
function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}
function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

async function monday(query: string, variables: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch("https://api.monday.com/v2", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: TOKEN, "API-Version": "2025-04" },
      body: JSON.stringify({ query, variables }),
    });
  } catch (e) {
    throw new Error("Could not reach monday: " + (e as Error).message);
  }
  const raw = await res.json().catch(() => null) as
    | { data?: Record<string, unknown>; errors?: { message: string }[]; error_message?: string }
    | null;
  if (!raw || typeof raw !== "object") throw new Error("Unexpected reply from monday.");
  if (raw.errors?.length || raw.error_message) {
    throw new Error(raw.errors?.[0]?.message ?? raw.error_message ?? "monday error");
  }
  return raw.data ?? {};
}

interface Contact { id: string; name: string; company: string; email: string; phone: string }

async function searchContacts(q: string): Promise<Contact[]> {
  const sel = 'items { id name column_values(ids:["text_mkv57sgh","email_mkv5w7sz","phone_mkv5x1gz"]) { id text } }';
  const rules = [
    { column_id: "name", compare_value: [q], operator: "contains_text" },
    { column_id: "text_mkv57sgh", compare_value: [q], operator: "contains_text" },
    { column_id: "email_mkv5w7sz", compare_value: [q], operator: "contains_text" },
  ];
  const gql = `query($b:[ID!],$p:ItemsQuery){ boards(ids:$b){ items_page(limit:8, query_params:$p){ ${sel} } } }`;
  let d: Record<string, unknown>;
  try {
    d = await monday(gql, { b: [CONTACTS_BOARD], p: { operator: "or", rules } });
  } catch {
    d = await monday(gql, { b: [CONTACTS_BOARD], p: { rules: [rules[0]] } });
  }
  const boards = d.boards as { items_page?: { items?: { id: string; name: string; column_values: { id: string; text?: string }[] }[] } }[] | undefined;
  const items = boards?.[0]?.items_page?.items ?? [];
  return items.map((it) => {
    const cv: Record<string, string> = {};
    for (const c of it.column_values) cv[c.id] = c.text ?? "";
    return {
      id: it.id, name: it.name,
      company: cv["text_mkv57sgh"] ?? "", email: cv["email_mkv5w7sz"] ?? "", phone: cv["phone_mkv5x1gz"] ?? "",
    };
  });
}

async function findByEmail(email: string): Promise<string | null> {
  for (const c of await searchContacts(email)) {
    if (c.email.trim().toLowerCase() === email.toLowerCase()) return c.id;
  }
  return null;
}

async function createItem(board: number, name: string, cols: Record<string, unknown>, group = "topics", createLabels = false): Promise<string> {
  const d = await monday(
    `mutation($b:ID!,$g:String!,$n:String!,$c:JSON!){ create_item(board_id:$b, group_id:$g, item_name:$n, column_values:$c${createLabels ? ", create_labels_if_missing:true" : ""}){ id } }`,
    { b: board, g: group, n: name, c: JSON.stringify(cols) },
  );
  return (d.create_item as { id: string }).id;
}

function people(ids: unknown): { personsAndTeams: { id: number; kind: "person" }[] } {
  const clean = Array.from(new Set((Array.isArray(ids) ? ids : []).map((i) => parseInt(String(i), 10)).filter((i) => Number.isInteger(i) && i > 0)));
  return { personsAndTeams: clean.map((i) => ({ id: i, kind: "person" as const })) };
}
function phoneVal(p: string): { phone: string; countryShortName: string } | null {
  let digits = p.replace(/\D+/g, "");
  if (digits === "") return null;
  if (digits.length === 10) digits = "1" + digits;
  return { phone: "+" + digits, countryShortName: "US" };
}

/* ---------------- business-card OCR (Claude vision) ---------------- */
interface CardFields { name: string; title: string; company: string; email: string; phone: string; website: string }

/**
 * Read 1-2 business-card photos (each a `data:image/...;base64,` URL) into
 * structured fields. Several photos are treated as different sides of the SAME
 * card (e.g. logo front + details back) and merged into one result.
 */
async function readCard(apiKey: string, dataUrls: string[]): Promise<CardFields> {
  const imageBlocks: Array<Record<string, unknown>> = [];
  for (const dataUrl of dataUrls.slice(0, 2)) {
    let mediaType = "image/jpeg";
    let b64 = dataUrl;
    const m = /^data:(image\/[\w.+-]+);base64,([\s\S]*)$/.exec(dataUrl);
    if (m) { mediaType = m[1]; b64 = m[2]; }
    if (b64.length < 100) continue;
    if (b64.length > 7_000_000) throw new Error("That photo is too large — try a closer, tighter shot.");
    imageBlocks.push({ type: "image", source: { type: "base64", media_type: mediaType, data: b64 } });
  }
  if (!imageBlocks.length) throw new Error("No image was received.");

  const content: Array<Record<string, unknown>> = [
    ...imageBlocks,
    { type: "text", text: [
      "These one or more images show the contact details of ONE person. They may be a business card (e.g. logo front and details back), OR a screenshot of a text message, DM, email, or email signature where someone shared their contact info. Read everything carefully, combine details across all of the images, and return ONLY a JSON object with these keys: {\"name\",\"title\",\"company\",\"email\",\"phone\",\"website\"}.",
      "Rules:",
      "- name, title, email, phone, website: use exactly what is written. Never invent an email, phone, name or website that is not actually shown. Use \"\" if genuinely absent.",
      "- In a text/DM/email screenshot, pull the details from what the person wrote about THEMSELVES (their own name, company, email, phone). Ignore your own user's side of the conversation, app chrome, timestamps, and unrelated text. If a name appears as the sender/handle at the top of a message, that is the contact.",
      "- phone: keep a leading + and digits only; if there are several, prefer a direct or mobile line.",
      "- company: use common sense here. If the company name is not stated outright, infer it from the email or website domain — e.g. \"marcus@azureyachts.com\" or \"azureyachts.com\" => \"Azure Yachts\"; \"info@blue-horizon-marine.com\" => \"Blue Horizon Marine\". Expand and title-case the domain into a natural company name. Do NOT infer a company from a generic or personal email domain (gmail.com, outlook.com, yahoo.com, icloud.com, hotmail.com, aol.com, proton.me, me.com, live.com, msn.com). If a stated company name and the domain disagree, trust the stated name.",
      "Return only the JSON object, nothing else.",
    ].join("\n") },
  ];

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-5-5",
      max_tokens: 400,
      system: "You extract one person's contact details from images — business cards or screenshots of texts, DMs, emails, and email signatures. Reply with JSON only, no prose.",
      messages: [{ role: "user", content }],
    }),
  });
  const data = (await res.json().catch(() => null)) as
    | { content?: { type: string; text?: string }[]; error?: { message?: string } }
    | null;
  if (!res.ok) throw new Error(String(data?.error?.message || `card reader error (${res.status})`).slice(0, 160));

  const text = (data?.content ?? []).filter((c) => c.type === "text").map((c) => c.text ?? "").join("").trim();
  let parsed: Record<string, unknown> = {};
  const jm = /\{[\s\S]*\}/.exec(text);
  if (jm) { try { parsed = JSON.parse(jm[0]); } catch { /* unreadable — return blanks */ } }
  const f = (k: string, max: number) => clean(parsed[k], max);
  return { name: f("name", 160), title: f("title", 120), company: f("company", 160), email: f("email", 160), phone: f("phone", 40), website: f("website", 160) };
}

/* ---------------- POST (API) ---------------- */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const inBody = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const action = (inBody.action as string) ?? "";

  if (action === "login") {
    await new Promise((r) => setTimeout(r, 400));
    if (PIN !== "" && safeEqual(PIN, String(inBody.pin ?? ""))) {
      const res = json({ ok: true });
      setAuthCookie(res, true);
      return res;
    }
    return json({ error: "Wrong PIN" }, 401);
  }
  if (action === "logout") {
    const res = json({ ok: true });
    setAuthCookie(res, false);
    return res;
  }
  if (!isAuthed(req)) return json({ error: "auth" }, 401);
  if (TOKEN === "") return json({ error: "The monday API token has not been set for the deal tool yet." }, 500);

  try {
    if (action === "users") {
      const d = await monday("query{ users(kind: non_guests, limit: 300){ id name enabled } }");
      const list = ((d.users as { id: string; name: string; enabled: boolean }[]) ?? [])
        .filter((x) => x.enabled)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((x) => ({ id: x.id, name: x.name }));
      return json({ users: list });
    }

    if (action === "search") {
      const q = clean(inBody.q, 80);
      if (q.length < 2) return json({ results: [] });
      return json({ results: (await searchContacts(q)).slice(0, 6) });
    }

    if (action === "extract-card") {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) return json({ error: "Card scanning isn't switched on yet (ANTHROPIC_API_KEY is not set)." }, 503);
      const raw = Array.isArray(inBody.images) ? inBody.images : (inBody.image != null ? [inBody.image] : []);
      const images = raw.map((v) => String(v)).filter((s) => s.startsWith("data:image/")).slice(0, 2);
      if (!images.length) return json({ error: "No photo was received." }, 400);
      return json({ ok: true, card: await readCard(apiKey, images) });
    }

    if (action === "submit" && inBody.mode === "prospect") {
      // Prospect side of the dual-mode form → "Prospecting Reach Outs" board.
      // Lighter than a deal: only Company + Brand are required; email/phone optional.
      const now = today();
      const bd = people(inBody.owners);
      const creator = people(inBody.creator == null ? [] : [inBody.creator]);
      const p = (inBody.prospect as Record<string, unknown>) ?? {};

      const company = clean(p.company, 255);
      if (company === "") return json({ error: "Company is required." }, 400);
      const vertical = pick(p.vertical, PROSPECT_VERTICALS);
      if (!vertical) return json({ error: "Vertical is required." }, 400);
      const email = clean(p.email, 160);
      if (email !== "" && !isEmail(email)) return json({ error: "That email doesn't look right." }, 400);
      const ph = phoneVal(clean(p.phone, 40));

      const cols: Record<string, unknown> = {
        [P_COMPANY]: company,
        [P_VERTICAL]: { label: vertical },
        [P_STATUS]: { label: pick(p.status, PROSPECT_STATUSES) ?? "New Prospect" },
        [P_LASTTOUCH]: { date: now },
      };
      const fullName = clean(p.name, 160);
      if (fullName !== "") cols[P_FULLNAME] = fullName;
      const pTitle = clean(p.title, 160);
      if (pTitle !== "") cols[P_TITLE] = pTitle;
      if (email !== "") cols[P_EMAIL] = { email, text: email };
      if (ph) cols[P_PHONE] = ph;
      const psource = pick(p.source, PROSPECT_SOURCES);
      if (psource) cols[P_SOURCE] = { label: psource };
      const ptype = pick(p.type, ALL_TYPES);
      if (ptype) cols[P_TYPE] = { labels: [ptype] };
      const pdealName = clean(p.dealName, 255);
      if (pdealName !== "") cols[P_DEALNAME] = pdealName;
      if (bd.personsAndTeams.length) cols[P_BD] = bd;
      // No dedicated "Created By" column here, so stamp the up-front user on Identifier.
      if (creator.personsAndTeams.length) cols[P_IDENTIFIER] = creator;

      const prospectId = await createItem(PROSPECT_BOARD, company, cols, PROSPECT_GROUP, true);

      const pnote = String(inBody.note ?? "").trim();
      if (pnote !== "") {
        const body = escapeHtml(pnote.slice(0, 5000)).replace(/\r\n|\r|\n/g, "<br>");
        await monday("mutation($i:ID!,$t:String!){ create_update(item_id:$i, body:$t){ id } }", { i: prospectId, t: body });
      }

      return json({
        ok: true, mode: "prospect", prospectId,
        url: `${ACCOUNT_URL}/boards/${PROSPECT_BOARD}/pulses/${prospectId}`,
      });
    }

    if (action === "submit") {
      const now = today();
      const owners = people(inBody.owners);
      const identifiers = people(inBody.identifiers);
      // "Created By" — the up-front form user, always recorded as the real
      // creator (the built-in Creation log only ever shows the API token's owner).
      const creator = people(inBody.creator == null ? [] : [inBody.creator]);
      const deal = (inBody.deal as Record<string, unknown>) ?? {};
      const contact = (inBody.contact as Record<string, unknown>) ?? {};

      const dealName = clean(deal.name, 255);
      const vertical = pick(deal.vertical, PROSPECT_VERTICALS);
      const source = pick(deal.source, SOURCES);
      if (dealName === "" || !vertical || !source) {
        return json({ error: "Deal name, vertical and lead source are required." }, 400);
      }
      const coType = pick(deal.coType, ALL_TYPES);
      const dealCompany = clean(deal.company, 255);
      const dealProperty = clean(deal.property, 255);

      // 1) Contact
      let deduped = false;
      let createdWithPhone = false; // a freshly-created contact always has a phone (required below)
      let contactId: string | null;
      if (contact.id) {
        contactId = String(parseInt(String(contact.id), 10));
        await monday(
          "mutation($i:ID!,$b:ID!,$c:JSON!){ change_multiple_column_values(item_id:$i, board_id:$b, column_values:$c){ id } }",
          { i: contactId, b: CONTACTS_BOARD, c: JSON.stringify({ date4: { date: now } }) },
        );
      } else {
        const n = (contact.new as Record<string, unknown>) ?? {};
        const name = clean(n.name, 120);
        if (name === "") return json({ error: "Contact name is required." }, 400);
        // The Contacts board requires Email + Phone on every new contact.
        const email = clean(n.email, 160);
        if (!isEmail(email)) return json({ error: "A valid email is required to add a new contact." }, 400);
        const phoneRaw = clean(n.phone, 40);
        const ph = phoneVal(phoneRaw);
        if (!ph) return json({ error: "A phone number is required to add a new contact." }, 400);
        contactId = await findByEmail(email);
        if (contactId) {
          deduped = true;
          await monday(
            "mutation($i:ID!,$b:ID!,$c:JSON!){ change_multiple_column_values(item_id:$i, board_id:$b, column_values:$c){ id } }",
            { i: contactId, b: CONTACTS_BOARD, c: JSON.stringify({ date4: { date: now } }) },
          );
        } else {
          const cols: Record<string, unknown> = { date4: { date: now } };
          const co = clean(n.company, 160);
          if (co !== "") cols["text_mkv57sgh"] = co;
          cols["email_mkv5w7sz"] = { email, text: email };
          cols["phone_mkv5x1gz"] = ph;
          const ncTitle = clean(n.title, 160);
          if (ncTitle !== "") cols[C_TITLE] = ncTitle;
          // The contact inherits the deal's vertical + type (unified classification).
          if (vertical) cols[C_VERTICAL] = { label: vertical };
          if (coType) cols[C_TYPE] = { labels: [coType] };
          if (owners.personsAndTeams.length) cols["person"] = owners;
          contactId = await createItem(CONTACTS_BOARD, name, cols, "topics", true);
          createdWithPhone = true; // phone was required and written above
        }
      }

      if (!contactId) return json({ error: "Could not resolve the contact." }, 502);

      // Needs-phone reminder: a new contact always has a phone, but a deal linked
      // to an EXISTING contact may not — look it up and flag/notify if it's blank.
      let needsPhone = false;
      if (!createdWithPhone) {
        try {
          const d = (await monday(`query($ids:[ID!]){ items(ids:$ids){ column_values(ids:["phone_mkv5x1gz"]){ text } } }`, { ids: [contactId] })) as {
            items?: { column_values?: { text?: string }[] }[];
          };
          needsPhone = !String(d.items?.[0]?.column_values?.[0]?.text ?? "").trim();
        } catch { /* best-effort — leave unflagged on lookup failure */ }
      }

      // 2) Deal
      const cols: Record<string, unknown> = {
        color_mkv5zej5: { label: DEAL_BRAND_DEFAULT },
        [DEAL_VERTICAL_COL]: { label: vertical },
        color_mkv53nze: { label: source },
        status: { label: pick(deal.stage, STAGES) ?? "Discovery Set" },
        date_mkv5ztgm: { date: now },
        board_relation_mkv5f97s: { item_ids: [parseInt(contactId, 10)] },
      };
      if (coType) cols[DEAL_TYPE_COL] = { labels: [coType] };
      if (dealCompany) cols[DEAL_COMPANY_COL] = dealCompany;
      if (dealProperty) cols[DEAL_PROPERTY_COL] = dealProperty;
      if (needsPhone) cols[DEAL_NEEDS_PHONE_COL] = { checked: "true" };
      const svc = (Array.isArray(deal.services) ? deal.services : []).filter((s): s is string => typeof s === "string" && SERVICES.includes(s));
      if (svc.length) cols["dropdown_mm3y4f8n"] = { labels: svc };
      const rank = pick(deal.rank, RANKS);
      if (rank) cols["color_mm3a5n1x"] = { label: rank };
      const dtype = pick(deal.type, TYPES);
      if (dtype) cols["color_mkv5rf69"] = { label: dtype };
      if (deal.value != null && deal.value !== "" && !isNaN(Number(deal.value))) cols["numeric_mkv5d5ew"] = String(Number(deal.value));
      if (deal.probability != null && !isNaN(Number(deal.probability))) cols["numeric_mkv5gspy"] = String(parseInt(String(deal.probability), 10));
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(deal.closeDate ?? ""))) cols["date4"] = { date: deal.closeDate };
      if (owners.personsAndTeams.length) cols["person"] = owners;
      if (identifiers.personsAndTeams.length) cols["multiple_person_mkv5drtd"] = identifiers;
      if (creator.personsAndTeams.length) cols["multiple_person_mm911kap"] = creator;
      const dealId = await createItem(DEALS_BOARD, dealName, cols, DEAL_INTAKE_GROUP, true);

      // 2b) No phone on file → bell-notify the BD/AM + Deal Identifier (owner fallback).
      if (needsPhone) {
        const recips = Array.from(new Set(
          [...owners.personsAndTeams, ...identifiers.personsAndTeams]
            .filter((p: { kind?: string }) => p.kind === "person")
            .map((p: { id: number | string }) => String(p.id)),
        ));
        const targets = recips.length ? recips : [PHONE_REMINDER_FALLBACK];
        const text = `📞 "${dealName.slice(0, 120)}" was added without a phone number — add the contact's number.`;
        for (const uid of targets) {
          try {
            await monday(
              "mutation($u:ID!,$t:ID!,$x:String!){ create_notification(user_id:$u, target_id:$t, text:$x, target_type:Project){ id } }",
              { u: uid, t: String(dealId), x: text },
            );
          } catch { /* best-effort — a reminder failure never blocks the deal */ }
        }
      }

      // 3) Notes
      const note = String(inBody.note ?? "").trim();
      if (note !== "") {
        const body = escapeHtml(note.slice(0, 5000)).replace(/\r\n|\r|\n/g, "<br>");
        await monday("mutation($i:ID!,$t:String!){ create_update(item_id:$i, body:$t){ id } }", { i: dealId, t: body });
      }

      return json({
        ok: true, dealId, contactId, deduped,
        url: `${ACCOUNT_URL}/boards/${DEALS_BOARD}/pulses/${dealId}`,
      });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    return json({ error: (e as Error).message }, 502);
  }
}

/* ---------------- GET (page) ---------------- */

export function GET(req: NextRequest): NextResponse {
  const cfg = {
    brands: BRANDS, sources: SOURCES, services: SERVICES, stages: STAGES,
    ranks: RANKS, types: TYPES, authed: isAuthed(req),
    prospectVerticals: PROSPECT_VERTICALS, prospectSources: PROSPECT_SOURCES, prospectStatuses: PROSPECT_STATUSES,
    verticalTypes: VERTICAL_TYPES,
  };
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0f0f0f">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Quick Add">
<link rel="icon" type="image/png" href="/deal-assets/app-icon-v3.png">
<link rel="apple-touch-icon" href="/deal-assets/app-icon-v3.png">
<link rel="apple-touch-icon" sizes="180x180" href="/deal-assets/app-icon-v3.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700&family=DM+Sans:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/deal-assets/app.css">
<title>Quick Add Deal</title>
</head>
<body>
<div class="wrap" id="app"></div>
<script>window.CFG = ${JSON.stringify(cfg)};</script>
<script src="/deal-assets/app.js"></script>
</body>
</html>`;
  const res = new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", ...SECURITY_HEADERS },
  });
  return res;
}
