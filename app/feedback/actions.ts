"use server";

import { Resend } from "resend";

/**
 * Server action for the client feedback form.
 *
 * On a valid submission it (best-effort) does BOTH:
 *   1. Emails the feedback to the team via Resend.
 *   2. Creates an item on the "Client Feedback Survey" Monday board.
 * If one channel fails the other still records the feedback; we only
 * surface an error to the client if both fail.
 *
 * Questions mirror the team's Monday survey (board 18414963993):
 * responsiveness/communication, shoot day, creative-vision alignment,
 * and deliverable quality — each a 1–5 rating plus an optional comment.
 *
 * Env vars:
 *   RESEND_API_KEY       — Resend key (shared with the contact form)
 *   FEEDBACK_TO_EMAIL    — destination inbox(es), comma-separated.
 *                          Default: billy@surroundingsgroup.com
 *   CONTACT_FROM_EMAIL   — sender (shared with contact form)
 *   MONDAY_API_TOKEN     — Monday token (falls back to MONDAY_DEAL_TOKEN)
 */

const BOARD = "18414963993";
const COL = {
  contact: "text_mm909gft",
  email: "email_mm90ttbg",
  projectName: "short_textu28tuow9",
  projectDate: "date0kthy39l",
  rResponsiveness: "rating7sqd9m49",
  cResponsiveness: "long_textia1d45sf",
  rShootDay: "rating9e83mx1i",
  cShootDay: "long_textgdtjm8op",
  rVision: "rating5ti81pb1",
  cVision: "long_textleixprg5",
  rQuality: "ratingfm6h5gf1",
  cQuality: "long_textrk72q8he",
  other: "long_text_mm90d06t",
  testimonial: "color_mm90tqk7",
} as const;

const DEFAULT_TO = "billy@surroundingsgroup.com";
const DEFAULT_FROM = "Surroundings Group <interested@surroundingsgroup.com>";

export interface FeedbackInput {
  name: string;
  company: string;
  email: string;
  projectName: string;
  projectDate: string;
  responsiveness: number;
  responsivenessNote: string;
  shootDay: number;
  shootDayNote: string;
  vision: number;
  visionNote: string;
  quality: number;
  qualityNote: string;
  other: string;
  testimonial: "" | "yes" | "no";
  /** Honeypot — real users leave this empty. */
  website?: string;
}

export interface FeedbackResult {
  ok: boolean;
  error?: string;
}

function clean(v: unknown, max = 5000): string {
  return String(v ?? "").trim().slice(0, max);
}
function rating(v: unknown): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 1 && n <= 5 ? n : 0;
}
function escapeHtml(s: string): string {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] as string));
}
function stars(n: number): string {
  return n ? "★".repeat(n) + "☆".repeat(5 - n) + ` (${n}/5)` : "—";
}

interface Clean {
  name: string; company: string; email: string; projectName: string; projectDate: string;
  responsiveness: number; responsivenessNote: string;
  shootDay: number; shootDayNote: string;
  vision: number; visionNote: string;
  quality: number; qualityNote: string;
  other: string;
  testimonial: string;
}

async function sendEmail(d: Clean): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("no RESEND_API_KEY");
  const resend = new Resend(key);
  const to = (process.env.FEEDBACK_TO_EMAIL ?? DEFAULT_TO).split(",").map((s) => s.trim()).filter(Boolean);
  const from = process.env.CONTACT_FROM_EMAIL ?? DEFAULT_FROM;
  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 14px 6px 0;color:#6d6760;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:6px 0;color:#0f0f0f">${value || "—"}</td></tr>`;
  const q = (label: string, score: number, note: string) =>
    `<p style="margin:18px 0 2px;color:#0f0f0f;font-weight:600">${label}</p>` +
    `<p style="margin:0;color:#0f0f0f">${stars(score)}</p>` +
    (note ? `<p style="margin:4px 0 0;color:#4d4842;white-space:pre-wrap">${escapeHtml(note)}</p>` : "");
  const subject = `Client feedback — ${d.company || d.name}${d.projectName ? ` (${d.projectName})` : ""}`;
  const html = `
    <div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f0f0f">
      <h2 style="margin:0 0 16px">New client feedback</h2>
      <table style="border-collapse:collapse;font-size:14px">
        ${row("From", escapeHtml(d.name))}
        ${row("Company", escapeHtml(d.company))}
        ${row("Email", escapeHtml(d.email))}
        ${row("Project", escapeHtml(d.projectName))}
        ${row("Project date", escapeHtml(d.projectDate))}
        ${row("OK as testimonial?", d.testimonial || "—")}
      </table>
      ${q("Responsiveness & communication", d.responsiveness, d.responsivenessNote)}
      ${q("Shoot day — organized & seamless", d.shootDay, d.shootDayNote)}
      ${q("Assets aligned with creative vision & brand goals", d.vision, d.visionNote)}
      ${q("Overall quality of final deliverables", d.quality, d.qualityNote)}
      ${d.other ? `<p style="margin:22px 0 2px;color:#0f0f0f;font-weight:600">Anything else</p><p style="margin:0;color:#4d4842;white-space:pre-wrap">${escapeHtml(d.other)}</p>` : ""}
    </div>`;
  const res = await resend.emails.send({ from, to, replyTo: d.email || undefined, subject, html });
  if (res.error) throw new Error(res.error.message);
}

async function sendToMonday(d: Clean): Promise<void> {
  const token = process.env.MONDAY_API_TOKEN || process.env.MONDAY_DEAL_TOKEN;
  if (!token) throw new Error("no Monday token");
  const cols: Record<string, unknown> = {};
  if (d.name) cols[COL.contact] = d.name;
  if (d.email) cols[COL.email] = { email: d.email, text: d.email };
  if (d.projectName) cols[COL.projectName] = d.projectName;
  if (/^\d{4}-\d{2}-\d{2}$/.test(d.projectDate)) cols[COL.projectDate] = { date: d.projectDate };
  if (d.responsiveness) cols[COL.rResponsiveness] = { rating: d.responsiveness };
  if (d.responsivenessNote) cols[COL.cResponsiveness] = { text: d.responsivenessNote };
  if (d.shootDay) cols[COL.rShootDay] = { rating: d.shootDay };
  if (d.shootDayNote) cols[COL.cShootDay] = { text: d.shootDayNote };
  if (d.vision) cols[COL.rVision] = { rating: d.vision };
  if (d.visionNote) cols[COL.cVision] = { text: d.visionNote };
  if (d.quality) cols[COL.rQuality] = { rating: d.quality };
  if (d.qualityNote) cols[COL.cQuality] = { text: d.qualityNote };
  if (d.other) cols[COL.other] = { text: d.other };
  if (d.testimonial) cols[COL.testimonial] = { label: d.testimonial };

  const itemName = `${d.company || d.name}`.slice(0, 255) || "Client feedback";
  const res = await fetch("https://api.monday.com/v2", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: token, "API-Version": "2025-04" },
    body: JSON.stringify({
      query:
        "mutation($b:ID!,$n:String!,$c:JSON!){ create_item(board_id:$b, item_name:$n, column_values:$c, create_labels_if_missing:true){ id } }",
      variables: { b: BOARD, n: itemName, c: JSON.stringify(cols) },
    }),
  });
  const json = (await res.json()) as { errors?: { message: string }[] };
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
}

export async function submitFeedback(input: FeedbackInput): Promise<FeedbackResult> {
  // Honeypot — bots fill the hidden field. Pretend success, record nothing.
  if (clean(input.website)) return { ok: true };

  const d: Clean = {
    name: clean(input.name, 120),
    company: clean(input.company, 160),
    email: clean(input.email, 160),
    projectName: clean(input.projectName, 200),
    projectDate: clean(input.projectDate, 10),
    responsiveness: rating(input.responsiveness),
    responsivenessNote: clean(input.responsivenessNote),
    shootDay: rating(input.shootDay),
    shootDayNote: clean(input.shootDayNote),
    vision: rating(input.vision),
    visionNote: clean(input.visionNote),
    quality: rating(input.quality),
    qualityNote: clean(input.qualityNote),
    other: clean(input.other),
    testimonial: input.testimonial === "yes" ? "Yes" : input.testimonial === "no" ? "No" : "",
  };

  if (!d.name) return { ok: false, error: "Please add your name." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return { ok: false, error: "Please add a valid email." };
  const hasRating = d.responsiveness || d.shootDay || d.vision || d.quality;
  const hasNote = d.responsivenessNote || d.shootDayNote || d.visionNote || d.qualityNote || d.other;
  if (!hasRating && !hasNote) return { ok: false, error: "Please rate at least one area, or leave a comment." };

  const [emailRes, mondayRes] = await Promise.allSettled([sendEmail(d), sendToMonday(d)]);
  if (emailRes.status === "rejected" && mondayRes.status === "rejected") {
    console.error("[feedback] both channels failed:", emailRes.reason, mondayRes.reason);
    return { ok: false, error: "Something went wrong submitting your feedback. Please try again." };
  }
  if (emailRes.status === "rejected") console.error("[feedback] email failed:", emailRes.reason);
  if (mondayRes.status === "rejected") console.error("[feedback] monday failed:", mondayRes.reason);
  return { ok: true };
}
