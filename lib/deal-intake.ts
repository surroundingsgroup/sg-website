/**
 * Shared Monday helpers for creating deals in the "Deals - new" board's
 * "Deal Intake" group, plus the Contacts board linkage.
 *
 * Two callers use this:
 *  - app/contact/booking-actions.ts  — public website discovery leads
 *  - app/api/prospect-to-deal/route.ts — a prospect promoted from the
 *    "Prospecting Reach Outs" board (the "Move To Deal" trigger)
 *
 * Both land a deal in the same Deal Intake review group so the team reviews
 * it and drags it into Active Deals once confirmed. The internal Quick Add
 * Deal tool (app/deal/route.ts) writes to the same board/group with its own
 * copy of these column ids.
 *
 * Non-fatal by design: callers wrap these in try/catch so a Monday outage
 * never blocks a booking, an email, or a webhook ack.
 */

const API = "https://api.monday.com/v2";
const API_VERSION = "2025-04";
const TZ = "America/New_York";

export const DEALS_BOARD = 9889817939;
export const CONTACTS_BOARD = 9889822568;
export const DEAL_INTAKE_GROUP = "group_mm91n945";

// Deals board columns
const DEAL_BRAND = "color_mkv5zej5";
const DEAL_SOURCE = "color_mkv53nze";
const DEAL_STAGE = "status";
const DEAL_CREATED_DATE = "date_mkv5ztgm";
const DEAL_PRIMARY_CONTACT = "board_relation_mkv5f97s";
const DEAL_VERTICAL = "color_mm96y6a6"; // Vertical (status)
const DEAL_TYPE = "dropdown_mm96v0nb"; // granular company type (dropdown)
const DEAL_COMPANY = "text_mm969c83"; // the client company the deal is for
const DEAL_BD = "person"; // BD / AE
const DEAL_IDENTIFIER = "multiple_person_mkv5drtd"; // Deal Identifier
const DEAL_NEEDS_PHONE = "boolean_mm98jm1w"; // checkbox: deal created without a phone → reminder to get it

// Who gets the "add a phone number" nudge when a deal has no BD/AM to notify
// (e.g. a website inbound lead): the account owner, so nothing slips.
const PHONE_REMINDER_FALLBACK_USER = 15141566; // Billy Pavlock

// Contacts board columns
const C_COMPANY = "text_mkv57sgh";
const C_EMAIL = "email_mkv5w7sz";
const C_PHONE = "phone_mkv5x1gz";
const C_LASTTOUCH = "date4";
const C_VERTICAL = "color_mm96z7xr"; // Vertical (matches Deals + Prospecting)
const C_TYPE = "dropdown_mm96g65y"; // granular company Type (matches Deals + Prospecting)
const C_NEEDS_PHONE = "boolean_mm97vrm4"; // checkbox: contact created without a phone → go get it
const C_TITLE = "text_mm974719"; // contact job title

export function mondayToken(): string | null {
  return process.env.MONDAY_DEAL_TOKEN || process.env.MONDAY_API_TOKEN || null;
}

export function today(): string {
  // YYYY-MM-DD in America/New_York (en-CA yields ISO-style date parts).
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Normalize to Monday's phone shape, or null if there aren't enough digits. */
export function phoneVal(p: string): { phone: string; countryShortName: string } | null {
  let digits = p.replace(/\D+/g, "");
  if (digits.length < 10) return null;
  if (digits.length === 10) digits = "1" + digits;
  return { phone: "+" + digits, countryShortName: "US" };
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// The 9 canonical board verticals (Prospect + Deals + Contacts all share these).
const CANON_VERTICALS = [
  "Marine", "Real Estate & Development", "Multifamily", "Private Aviation",
  "Resorts & Travel", "Hospitality & Experiences", "Automotive", "Luxury Goods", "Other",
];

/**
 * Normalize a website "Industry" value (from lib/verticals.ts, e.g. "Real Estate
 * + Development", "Exotic Automotive", "Other / not listed") to one of the 9
 * canonical board verticals, or undefined when it doesn't map.
 */
export function canonicalVertical(industry?: string): string | undefined {
  const t = (industry || "").trim();
  if (!t) return undefined;
  const norm = t.replace(/\s*\+\s*/g, " & ");
  if (CANON_VERTICALS.includes(norm)) return norm;
  const low = t.toLowerCase();
  if (low.includes("automotive")) return "Automotive";
  if (low.startsWith("other")) return "Other";
  return undefined;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function mondayGql(tok: string, query: string, variables?: Record<string, unknown>): Promise<any> {
  const r = await fetch(API, {
    method: "POST",
    headers: { Authorization: tok, "Content-Type": "application/json", "API-Version": API_VERSION },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}

/** Exact-match lookup of an existing contact by email. Null if none. */
export async function findContactByEmail(tok: string, email: string): Promise<string | null> {
  const data = await mondayGql(
    tok,
    `query($b:[ID!]!,$p:ItemsQuery){ boards(ids:$b){ items_page(limit:12, query_params:$p){ items{ id column_values(ids:["${C_EMAIL}"]){ text } } } } }`,
    { b: [String(CONTACTS_BOARD)], p: { rules: [{ column_id: C_EMAIL, compare_value: [email], operator: "contains_text" }] } },
  );
  const items = data?.boards?.[0]?.items_page?.items ?? [];
  const lc = email.toLowerCase();
  for (const it of items) {
    if ((it.column_values?.[0]?.text ?? "").toLowerCase() === lc) return String(it.id);
  }
  return null;
}

/** Refresh a contact's Last Touch date to today. */
export async function touchContact(tok: string, contactId: string): Promise<void> {
  await mondayGql(
    tok,
    `mutation($i:ID!,$b:ID!,$c:JSON!){ change_multiple_column_values(item_id:$i, board_id:$b, column_values:$c){ id } }`,
    { i: contactId, b: String(CONTACTS_BOARD), c: JSON.stringify({ [C_LASTTOUCH]: { date: today() } }) },
  );
}

export interface ContactInput {
  name: string;
  email: string;
  company: string;
  phone?: { phone: string; countryShortName: string } | null;
  vertical?: string; // Contacts "Vertical" status label
  coType?: string; // Contacts granular "Type" dropdown label
  title?: string; // Contacts job title
}

export async function createContact(tok: string, c: ContactInput): Promise<string> {
  const cols: Record<string, unknown> = {
    [C_COMPANY]: c.company,
    [C_EMAIL]: { email: c.email, text: c.email },
    [C_LASTTOUCH]: { date: today() },
  };
  if (c.phone) cols[C_PHONE] = c.phone;
  else cols[C_NEEDS_PHONE] = { checked: "true" }; // no phone yet → flag for follow-up
  if (c.title) cols[C_TITLE] = c.title;
  if (c.vertical) cols[C_VERTICAL] = { label: c.vertical };
  if (c.coType) cols[C_TYPE] = { labels: [c.coType] };
  const data = await mondayGql(
    tok,
    `mutation($b:ID!,$n:String!,$c:JSON!){ create_item(board_id:$b, item_name:$n, column_values:$c, create_labels_if_missing:true){ id } }`,
    { b: String(CONTACTS_BOARD), n: c.name.slice(0, 255), c: JSON.stringify(cols) },
  );
  return String(data.create_item.id);
}

/**
 * Find (by email) or create a linked Contact. Email is the only hard requirement
 * (it's the dedup key); name, company, phone, vertical and type are all written
 * when present, so a website lead or converted prospect always yields a contact —
 * as full as the info we were given. Returns null only when there's no email.
 */
export async function findOrCreateContact(
  tok: string,
  c: { name: string; email?: string; company?: string; phone?: string; vertical?: string; coType?: string; title?: string },
): Promise<string | null> {
  if (!c.email) return null;
  try {
    const phone = c.phone ? phoneVal(c.phone) : null;
    const existing = await findContactByEmail(tok, c.email);
    if (existing) {
      await touchContact(tok, existing);
      return existing;
    }
    return await createContact(tok, { name: c.name, email: c.email, company: c.company || "", phone, vertical: c.vertical, coType: c.coType, title: c.title });
  } catch (e) {
    // A contact failure (e.g. the Contacts board requires Phone and this lead had
    // none) must NEVER abort the caller's deal creation — skip it and move on.
    console.error("[deal-intake] contact skipped:", (e as Error).message);
    return null;
  }
}

export interface PersonRef {
  id: number | string;
  kind: string; // "person" | "team"
}

export interface DealInput {
  name: string;
  brand: string; // maps to a Deals "Brand" label (auto-created if missing)
  source: string; // maps to a Deals "Lead Source" label (auto-created if missing)
  stage?: string; // default "Discovery Set"
  contactId?: string | null;
  vertical?: string; // Deals "Vertical" status label
  coType?: string; // Deals granular "Type" dropdown label
  company?: string; // Deals "Company" text (the client the deal is for)
  bd?: PersonRef[] | null; // BD / AE people, carried from a prospect
  identifiers?: PersonRef[] | null; // Deal Identifier people, carried from a prospect
  needsPhone?: boolean; // true → the deal has no phone on file; check the reminder box
}

/** Create a deal in the Deal Intake group. Returns the new deal id. */
export async function createDealInIntake(tok: string, d: DealInput): Promise<string> {
  const cols: Record<string, unknown> = {
    [DEAL_BRAND]: { label: d.brand },
    [DEAL_SOURCE]: { label: d.source },
    [DEAL_STAGE]: { label: d.stage || "Discovery Set" },
    [DEAL_CREATED_DATE]: { date: today() },
  };
  if (d.contactId) cols[DEAL_PRIMARY_CONTACT] = { item_ids: [parseInt(d.contactId, 10)] };
  if (d.vertical) cols[DEAL_VERTICAL] = { label: d.vertical };
  if (d.coType) cols[DEAL_TYPE] = { labels: [d.coType] };
  if (d.company) cols[DEAL_COMPANY] = d.company;
  if (d.bd?.length) cols[DEAL_BD] = { personsAndTeams: d.bd.map((p) => ({ id: p.id, kind: p.kind })) };
  if (d.identifiers?.length) cols[DEAL_IDENTIFIER] = { personsAndTeams: d.identifiers.map((p) => ({ id: p.id, kind: p.kind })) };
  if (d.needsPhone) cols[DEAL_NEEDS_PHONE] = { checked: "true" };
  const data = await mondayGql(
    tok,
    `mutation($b:ID!,$g:String!,$n:String!,$c:JSON!){ create_item(board_id:$b, group_id:$g, item_name:$n, column_values:$c, create_labels_if_missing:true){ id } }`,
    { b: String(DEALS_BOARD), g: DEAL_INTAKE_GROUP, n: d.name.slice(0, 255), c: JSON.stringify(cols) },
  );
  return String(data.create_item.id);
}

/** Post an update (note) on any item. `bodyHtml` may contain <br> and basic tags. */
export async function postItemUpdate(tok: string, itemId: string, bodyHtml: string): Promise<void> {
  await mondayGql(tok, `mutation($i:ID!,$t:String!){ create_update(item_id:$i, body:$t){ id } }`, {
    i: itemId,
    t: bodyHtml,
  });
}

/**
 * Bell-notify the people responsible for a phone-less deal to go get the number.
 * Recipients are the deal's BD/AM + Deal Identifier people; if there are none
 * (e.g. a website inbound lead), the account owner gets it so nothing slips.
 * Best-effort: a notification failure never throws (callers are non-fatal).
 */
export async function notifyPhoneMissing(
  tok: string,
  dealId: string,
  dealName: string,
  recipients: Array<number | string>,
): Promise<void> {
  const ids = Array.from(new Set((recipients.length ? recipients : [PHONE_REMINDER_FALLBACK_USER]).map(String)));
  const text = `📞 "${dealName.slice(0, 120)}" was added without a phone number — add the contact's number.`;
  for (const uid of ids) {
    try {
      await mondayGql(
        tok,
        `mutation($u:ID!,$t:ID!,$x:String!){ create_notification(user_id:$u, target_id:$t, text:$x, target_type:Project){ id } }`,
        { u: uid, t: String(dealId), x: text },
      );
    } catch (e) {
      console.error("[deal-intake] phone reminder skipped:", (e as Error).message);
    }
  }
}

export interface WebsiteLead {
  name: string;
  email: string;
  company?: string;
  vertical?: string;
  phone?: string;
  services?: string[];
  timeline?: string;
  message: string;
}

export interface IntakeResult {
  ok: boolean;
  skipped?: boolean; // no Monday token configured
  dealId?: string;
  contactId?: string;
  error?: string;
}

/**
 * Create a Deal Intake record (and, when possible, a linked Contact) from a
 * public website discovery lead. Returns { skipped:true } when no token is set.
 */
export async function addWebsiteLeadToIntake(lead: WebsiteLead): Promise<IntakeResult> {
  const tok = mondayToken();
  if (!tok) return { ok: false, skipped: true };

  const vertical = canonicalVertical(lead.vertical);
  const needsPhone = !(lead.phone && phoneVal(lead.phone)); // no usable phone on this lead

  const contactId = await findOrCreateContact(tok, {
    name: lead.name,
    email: lead.email,
    company: lead.company,
    phone: lead.phone,
    vertical,
  });

  const name = lead.company ? `${lead.company} — ${lead.name}` : lead.name;
  const dealId = await createDealInIntake(tok, {
    name,
    brand: "Surroundings Group",
    source: "Website Inbound",
    stage: "Discovery Set",
    contactId,
    vertical,
    company: lead.company,
    needsPhone,
  });

  const lines = [
    "<b>Website discovery request</b>",
    `Name: ${escapeHtml(lead.name)}`,
    `Email: ${escapeHtml(lead.email)}`,
  ];
  if (lead.phone) lines.push(`Phone: ${escapeHtml(lead.phone)}`);
  if (lead.company) lines.push(`Company: ${escapeHtml(lead.company)}`);
  if (lead.vertical) lines.push(`Industry: ${escapeHtml(lead.vertical)}`);
  if (lead.services?.length) lines.push(`Looking for: ${escapeHtml(lead.services.join(", "))}`);
  if (lead.timeline) lines.push(`Timeline: ${escapeHtml(lead.timeline)}`);
  if (lead.message) lines.push("", escapeHtml(lead.message).replace(/\r\n|\r|\n/g, "<br>"));
  await postItemUpdate(tok, dealId, lines.join("<br>"));

  // No phone on a website lead → nudge the account owner to chase the number.
  if (needsPhone) await notifyPhoneMissing(tok, dealId, name, []);

  return { ok: true, dealId, contactId: contactId ?? undefined };
}
