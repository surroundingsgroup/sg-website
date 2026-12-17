"use server";

import { Resend } from "resend";

/**
 * Server action for the events calendar (/events).
 *
 * Two kinds: an inquiry about covering a listed event, or a suggestion for an
 * event we don't list yet. Same delivery as the contact form: emailed to
 * CONTACT_TO_EMAIL via Resend, with the sender as reply-to. Honeypot field
 * "website" silently drops bots.
 */

export interface EventInquiryResult {
  ok: boolean;
  error?: string;
}

const DEFAULT_TO = "interested@surroundingsgroup.com,billy@surroundingsgroup.com";
const DEFAULT_FROM = "Surroundings Group <interested@surroundingsgroup.com>";

function recipients(value: string | undefined): string[] {
  const list = (value ?? DEFAULT_TO).split(",").map((s) => s.trim()).filter(Boolean);
  return list.length > 0 ? list : DEFAULT_TO.split(",");
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const field = (fd: FormData, k: string, max = 500) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function submitEventInquiry(formData: FormData): Promise<EventInquiryResult> {
  if (field(formData, "website")) return { ok: true };

  const isSuggest = field(formData, "kind") === "suggest";
  const d = {
    eventName: field(formData, "event_name", 200),
    when: field(formData, "event_when", 100),
    location: field(formData, "event_location", 200),
    vertical: field(formData, "event_vertical", 100),
    interest: field(formData, "interest", 100),
    name: field(formData, "name", 200),
    email: field(formData, "email", 200),
    company: field(formData, "company", 200),
    message: field(formData, "message", 5000),
  };

  if (!d.name) return { ok: false, error: "Please enter your name." };
  if (!d.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return { ok: false, error: "Please enter a valid email address." };
  if (isSuggest && !d.eventName) return { ok: false, error: "Please tell us which event." };

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[Events] Missing RESEND_API_KEY env var");
    return { ok: false, error: "Something went wrong on our side. Please try again or email us directly." };
  }

  const subject = isSuggest
    ? `Event suggestion: ${d.eventName}${d.company ? ` (${d.company})` : ""}`
    : `Event coverage inquiry: ${d.eventName}, ${d.name}${d.company ? ` (${d.company})` : ""}`;

  const rows: [string, string][] = [
    [isSuggest ? "Suggested event" : "Event", d.eventName],
    ["When", d.when],
    ["Where", d.location],
    ["Vertical", d.vertical],
    ["Interested in", d.interest],
    ["Name", d.name],
    ["Email", d.email],
    ["Company", d.company],
  ].filter(([, v]) => v) as [string, string][];

  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#F7F4F0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#0F0F0F;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F4F0;padding:32px 16px;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #E5E0D8;">
<tr><td style="background:#0F0F0F;padding:24px 32px;">
<p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#FFBD83;">${isSuggest ? "Event suggestion" : "Event coverage inquiry"}</p>
<p style="margin:8px 0 0;font-size:20px;font-weight:700;color:#F7F4F0;">${esc(d.eventName || "(no event)")}</p>
</td></tr>
<tr><td style="padding:24px 32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${rows.map(([k, v]) => `<tr><td style="padding:6px 0;width:130px;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#6B6B6B;vertical-align:top;">${esc(k)}</td><td style="padding:6px 0;font-size:15px;">${esc(v)}</td></tr>`).join("")}
</table>
${d.message ? `<p style="margin:20px 0 0;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#6B6B6B;">Notes</p><p style="margin:6px 0 0;font-size:15px;line-height:1.55;white-space:pre-wrap;">${esc(d.message)}</p>` : ""}
<p style="margin:24px 0 0;font-size:12px;color:#8A8A8A;">From the events calendar at surroundingsgroup.com/events. Reply to answer ${esc(d.name)} directly.</p>
</td></tr></table></td></tr></table></body></html>`;

  const text = [
    isSuggest ? "Event suggestion" : "Event coverage inquiry",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    d.message ? `\nNotes:\n${d.message}` : "",
  ].join("\n");

  try {
    const res = await new Resend(apiKey).emails.send({
      from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
      to: recipients(process.env.CONTACT_TO_EMAIL),
      replyTo: d.email,
      subject,
      html,
      text,
    });
    if (res.error) {
      console.error("[Events] Resend error:", res.error);
      return { ok: false, error: "We couldn't send that just now. Please try again in a moment." };
    }
    return { ok: true };
  } catch (err) {
    console.error("[Events] Send failed:", err);
    return { ok: false, error: "We couldn't send that just now. Please try again in a moment." };
  }
}
