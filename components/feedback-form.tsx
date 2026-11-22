"use client";

import { useEffect, useState } from "react";
import { submitFeedback, type FeedbackInput } from "@/app/feedback/actions";

/** Surroundings Group's Google review link (opens the write-a-review dialog). */
const REVIEW_URL = "https://search.google.com/local/writereview?placeid=ChIJtbs4yZbDwogRPpiYOGSIxZ8";

const inputCls =
  "w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-ink placeholder:text-neutral-400 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30";
const labelCls = "block text-sm font-semibold text-ink mb-2";

/** A 1–5 star picker. */
function Stars({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const active = hover || value;
  return (
    <div className="flex gap-1.5" role="radiogroup" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(value === n ? 0 : n)}
          className={`text-3xl leading-none transition-colors ${
            n <= active ? "text-gold" : "text-neutral-300"
          } hover:text-gold`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

/** One survey question: prompt + stars + optional comment. */
function Question({
  label,
  rating,
  setRating,
  note,
  setNote,
  placeholder,
}: {
  label: string;
  rating: number;
  setRating: (n: number) => void;
  note: string;
  setNote: (s: string) => void;
  placeholder: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
      <p className="text-ink font-semibold leading-snug mb-3">{label}</p>
      <Stars value={rating} onChange={setRating} />
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={placeholder}
        className={`${inputCls} mt-4 min-h-[64px] resize-y bg-white`}
      />
    </div>
  );
}

export function FeedbackForm() {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectDate, setProjectDate] = useState("");

  const [responsiveness, setResponsiveness] = useState(0);
  const [responsivenessNote, setResponsivenessNote] = useState("");
  const [shootDay, setShootDay] = useState(0);
  const [shootDayNote, setShootDayNote] = useState("");
  const [vision, setVision] = useState(0);
  const [visionNote, setVisionNote] = useState("");
  const [quality, setQuality] = useState(0);
  const [qualityNote, setQualityNote] = useState("");
  const [other, setOther] = useState("");

  const [testimonial, setTestimonial] = useState<"" | "yes" | "no">("");
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // Prefill from the link, e.g. ?company=Windstar&project=Brand%20Film&date=2026-10-01
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const set = (k: string, fn: (v: string) => void) => {
      const v = p.get(k);
      if (v) fn(v);
    };
    set("name", setName);
    set("company", setCompany);
    set("project", setProjectName);
    set("date", setProjectDate);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const input: FeedbackInput = {
      name, company, email, projectName, projectDate,
      responsiveness, responsivenessNote,
      shootDay, shootDayNote,
      vision, visionNote,
      quality, qualityNote,
      other,
      testimonial, website,
    };
    try {
      const res = await submitFeedback(input);
      if (res.ok) setDone(true);
      else setError(res.error || "Something went wrong. Please try again.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="text-center py-6">
        <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-gold/25 text-gold-deep">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12l5 5 9-10" />
          </svg>
        </div>
        <h2 className="font-sans text-2xl font-extrabold text-ink">Thank you</h2>
        <p className="mt-2 text-neutral-500">
          Your feedback went straight to our team — we read every word, and it genuinely helps us get better.
        </p>

        <div className="mt-7 rounded-2xl border border-neutral-200 bg-neutral-50 p-6">
          <p className="font-sans text-lg font-extrabold text-ink">Enjoyed working with us?</p>
          <p className="mt-1 mb-5 text-sm text-neutral-500">
            A quick public review means the world to a small team — it takes about 30 seconds.
          </p>
          <a
            href={REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-full bg-gold px-7 py-3.5 font-semibold text-ink transition hover:brightness-95"
          >
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
              <path fill="#0f0f0f" d="M44.5 20H24v8.5h11.8C34.7 33.9 30 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z" />
            </svg>
            Leave a Google review
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* honeypot — visually hidden */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden" tabIndex={-1}>
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className={labelCls}>Your name <span className="text-gold-deep">*</span></label>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Reyes" autoComplete="name" />
        </div>
        <div>
          <label className={labelCls}>Company</label>
          <input className={inputCls} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Windstar" autoComplete="organization" />
        </div>
        <div>
          <label className={labelCls}>Email <span className="text-gold-deep">*</span></label>
          <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" />
        </div>
        <div>
          <label className={labelCls}>Project</label>
          <input className={inputCls} value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="Brand film + launch" />
        </div>
        <div>
          <label className={labelCls}>Project date <span className="font-normal text-neutral-400 text-xs">Optional</span></label>
          <input className={inputCls} type="date" value={projectDate} onChange={(e) => setProjectDate(e.target.value)} />
        </div>
      </div>

      <div className="pt-1">
        <p className="font-sans text-lg font-extrabold text-ink mb-1">How did we do?</p>
        <p className="text-sm text-neutral-500 mb-4">Rate each area, and add a note wherever you&apos;d like.</p>
        <div className="space-y-4">
          <Question
            label="Our team's responsiveness and communication during the project"
            rating={responsiveness} setRating={setResponsiveness}
            note={responsivenessNote} setNote={setResponsivenessNote}
            placeholder="Anything to add about our responsiveness or communication? (optional)"
          />
          <Question
            label="How organized and seamless our content shoot day was"
            rating={shootDay} setRating={setShootDay}
            note={shootDayNote} setNote={setShootDayNote}
            placeholder="Anything to add about the shoot day? (optional)"
          />
          <Question
            label="How well the final assets aligned with your creative vision and brand goals"
            rating={vision} setRating={setVision}
            note={visionNote} setNote={setVisionNote}
            placeholder="Anything to add about how the assets aligned with your vision? (optional)"
          />
          <Question
            label="The overall quality of the final creative deliverables"
            rating={quality} setRating={setQuality}
            note={qualityNote} setNote={setQualityNote}
            placeholder="Anything to add about the quality of your deliverables? (optional)"
          />
        </div>
      </div>

      <div>
        <label className={`${labelCls} mb-1`}>Anything else you want us to know?</label>
        <p className="text-sm text-neutral-500 mb-2">
          Your honest thoughts on the whole experience, good or bad. This part is open space for whatever is on your mind.
        </p>
        <textarea
          className={`${inputCls} min-h-[120px] resize-y`}
          value={other}
          onChange={(e) => setOther(e.target.value)}
          placeholder="Tell us what you really think…"
        />
      </div>

      <div>
        <label className={labelCls}>Can we share your feedback as a testimonial?</label>
        <div className="flex gap-3">
          {(["yes", "no"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setTestimonial(testimonial === v ? "" : v)}
              className={`rounded-full border px-6 py-2.5 text-sm font-semibold capitalize transition-colors ${
                testimonial === v ? "border-ink bg-ink text-canvas" : "border-neutral-300 bg-white text-ink hover:border-ink"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-ink px-6 py-4 text-base font-semibold text-canvas transition-colors hover:bg-neutral-800 disabled:opacity-60"
      >
        {submitting ? "Sending…" : "Send feedback"}
      </button>
    </form>
  );
}
