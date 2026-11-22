/**
 * Monday webhook: promote a prospect into a Deal.
 *
 * Trigger: on the "Prospecting Reach Outs" board, when the "Move To Deal"
 * status column changes to "Create Deal", this endpoint creates a deal in the
 * "Deals - new" board's Deal Intake group (mapping Brand + Lead Source,
 * creating/linking a Contact when the prospect has company + email + phone),
 * posts the prospect's context as a note on the new deal, then marks the
 * prospect "Converted" and drops a note on it linking the new deal. The
 * prospect record is kept (not moved).
 *
 * Auth: a shared secret in the query string (?key=PROSPECT_WEBHOOK_SECRET).
 * Monday's one-time registration handshake (a {challenge} POST) is echoed back.
 *
 * Idempotent: it only acts when the prospect's LIVE "Move To Deal" value is
 * still "Create Deal", and it flips that to "Converted" when done, so retries
 * and duplicate events no-op.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  mondayToken,
  mondayGql,
  findOrCreateContact,
  createDealInIntake,
  postItemUpdate,
  notifyPhoneMissing,
  escapeHtml,
  DEALS_BOARD,
} from "@/lib/deal-intake";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROSPECT_BOARD = 9889827523;
const ACCOUNT_URL = "https://nauticalnetwork.monday.com";

// Prospect board columns
const P_FULLNAME = "text_mkzsremz";
const P_COMPANY = "text_mkzsastj";
const P_EMAIL = "email_mkzsmnxs";
const P_PHONE = "phone_mkzs6a83";
const P_VERTICAL = "color_mm96w31q"; // Vertical (recolored to match Deals/Contacts palette)
const P_SOURCE = "color_mkzst6h8";
const P_DEALNAME = "text_mkzv5sa3";
const P_STATUS = "color_mm5f8ptv";
const P_MOVE = "color_mkzsmq2v";
const P_DEAL_LINK = "link_mm96g8qh"; // "→ Deal" link column — clickable pill to the created deal
const P_TYPE = "dropdown_mm96qprr"; // granular company type (cascades from vertical)
const P_TITLE = "text_mm97np35"; // contact job title
const P_BD = "person"; // BD / AE
const P_IDENTIFIER = "multiple_person_mm5ejpb2"; // Deal Identifier (also "who added it")

const TRIGGER_LABEL = "Create Deal";
const CONVERTED_LABEL = "Converted";
// The SG/Nautical brand split is retired — converted deals land under the unified brand.
const DEAL_BRAND = "Surroundings Group";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function textOf(cols: any[], id: string): string {
  return (cols.find((c) => c.id === id)?.text ?? "").trim();
}

// People columns only carry names in `text`; parse `value` JSON for the ids so
// the BD / Deal Identifier can be re-set on the new deal (persons and teams).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function peopleOf(cols: any[], id: string): { id: number | string; kind: string }[] | null {
  const raw = cols.find((c) => c.id === id)?.value;
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    const pt = Array.isArray(v?.personsAndTeams) ? v.personsAndTeams : [];
    const clean = pt.filter((p: { id?: unknown }) => p && p.id != null).map((p: { id: number | string; kind?: string }) => ({ id: p.id, kind: p.kind || "person" }));
    return clean.length ? clean : null;
  } catch {
    return null;
  }
}

function ok(body: Record<string, unknown> = {}): NextResponse {
  return NextResponse.json(body, { status: 200 });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  // Shared-secret gate.
  const secret = process.env.PROSPECT_WEBHOOK_SECRET;
  if (secret && req.nextUrl.searchParams.get("key") !== secret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  // Monday registration handshake.
  if (typeof payload.challenge !== "undefined") {
    return ok({ challenge: payload.challenge });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const event: any = payload.event;
  if (!event || String(event.boardId) !== String(PROSPECT_BOARD)) return ok({ ignored: "board" });
  if (event.columnId !== P_MOVE) return ok({ ignored: "column" });
  const newLabel = event?.value?.label?.text ?? "";
  if (newLabel !== TRIGGER_LABEL) return ok({ ignored: "label" });

  const tok = mondayToken();
  if (!tok) return ok({ ignored: "no-token" });

  const pulseId = String(event.pulseId);

  try {
    // Read the prospect's current fields (and confirm it's still "Create Deal").
    const data = await mondayGql(
      tok,
      `query($ids:[ID!]){ items(ids:$ids){ id name column_values(ids:["${P_FULLNAME}","${P_COMPANY}","${P_EMAIL}","${P_PHONE}","${P_VERTICAL}","${P_TYPE}","${P_TITLE}","${P_SOURCE}","${P_DEALNAME}","${P_STATUS}","${P_MOVE}","${P_BD}","${P_IDENTIFIER}"]){ id text value } } }`,
      { ids: [pulseId] },
    );
    const item = data?.items?.[0];
    if (!item) return ok({ ignored: "item-gone" });

    const cols = item.column_values ?? [];
    if (textOf(cols, P_MOVE) !== TRIGGER_LABEL) return ok({ ignored: "already-processed" });

    const fullName = textOf(cols, P_FULLNAME) || item.name;
    const company = textOf(cols, P_COMPANY);
    const email = textOf(cols, P_EMAIL);
    const phone = textOf(cols, P_PHONE);
    const vertical = textOf(cols, P_VERTICAL);
    const coType = textOf(cols, P_TYPE);
    const title = textOf(cols, P_TITLE);
    const source = textOf(cols, P_SOURCE) || "Prospecting";
    const status = textOf(cols, P_STATUS);
    const dealName = textOf(cols, P_DEALNAME) || company || fullName || item.name;
    // Carry the prospect's BD and Deal Identifier people onto the deal.
    const bd = peopleOf(cols, P_BD);
    const identifiers = peopleOf(cols, P_IDENTIFIER);

    // Link/create a Contact when the prospect has the required fields.
    const contactId = await findOrCreateContact(tok, { name: fullName, email, company, phone, vertical, coType, title });

    const needsPhone = !phone.trim(); // converted with no phone → reminder on the deal

    // Create the deal in Deal Intake.
    const dealId = await createDealInIntake(tok, {
      name: dealName,
      brand: DEAL_BRAND,
      source,
      stage: "Discovery Set",
      contactId,
      vertical,
      coType,
      company,
      bd,
      identifiers,
      needsPhone,
    });

    // No phone → bell-notify the BD/AM + Deal Identifier (owner fallback) to chase it.
    if (needsPhone) {
      const recipients = [...(bd ?? []), ...(identifiers ?? [])]
        .filter((p) => p.kind === "person")
        .map((p) => p.id);
      await notifyPhoneMissing(tok, dealId, dealName, recipients);
    }

    // Note on the new deal.
    const dealNote = [
      "<b>Promoted from Prospecting Reach Outs</b>",
      fullName ? `Name: ${escapeHtml(fullName)}` : "",
      company ? `Company: ${escapeHtml(company)}` : "",
      email ? `Email: ${escapeHtml(email)}` : "",
      phone ? `Phone: ${escapeHtml(phone)}` : "",
      vertical ? `Vertical: ${escapeHtml(vertical)}` : "",
      coType ? `Type: ${escapeHtml(coType)}` : "",
      source ? `Lead Source: ${escapeHtml(source)}` : "",
      status ? `Prospect status: ${escapeHtml(status)}` : "",
      `Prospect: ${ACCOUNT_URL}/boards/${PROSPECT_BOARD}/pulses/${pulseId}`,
    ]
      .filter(Boolean)
      .join("<br>");
    await postItemUpdate(tok, dealId, dealNote);

    // Mark the prospect converted (keeps the record; stops re-triggering) and
    // drop a clickable "→ Deal" pill linking straight to the new deal.
    const dealUrl = `${ACCOUNT_URL}/boards/${DEALS_BOARD}/pulses/${dealId}`;
    await mondayGql(
      tok,
      `mutation($i:ID!,$b:ID!,$c:JSON!){ change_multiple_column_values(item_id:$i, board_id:$b, column_values:$c, create_labels_if_missing:true){ id } }`,
      {
        i: pulseId,
        b: String(PROSPECT_BOARD),
        c: JSON.stringify({
          [P_MOVE]: { label: CONVERTED_LABEL },
          [P_DEAL_LINK]: { url: dealUrl, text: "Open deal →" },
        }),
      },
    );
    await postItemUpdate(tok, pulseId, `Converted to a deal in Deal Intake: ${dealUrl}`);

    return ok({ promoted: true, dealId, contactId: contactId ?? null });
  } catch (err) {
    console.error("[prospect-to-deal] error:", err);
    // 200 so Monday doesn't hammer retries; the error is logged for review.
    return ok({ error: "handler-failed" });
  }
}

// A GET is handy for a quick liveness check (no secret needed, no side effects).
export async function GET(): Promise<NextResponse> {
  return NextResponse.json({ ok: true, hook: "prospect-to-deal" });
}
