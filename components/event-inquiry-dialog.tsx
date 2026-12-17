"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { submitEventInquiry } from "@/app/events/actions";

export type EventInquiryTarget =
  | { mode: "inquiry"; eventName: string; when: string; location: string; vertical: string }
  | { mode: "suggest" };

const INTERESTS = [
  "Photo + video coverage",
  "Booth, launch or reveal content",
  "Same-day social coverage",
  "Not sure yet",
];

const inputCls =
  "w-full bg-canvas border border-neutral-300 px-4 py-3 text-base text-ink focus:outline-none focus:border-ink transition-colors";

/**
 * Lead form for the events calendar. Two modes: plan coverage for a listed
 * event, or suggest one we don't list. Emails the team via submitEventInquiry.
 */
export function EventInquiryDialog({ target, onClose }: { target: EventInquiryTarget; onClose: () => void }) {
  const isSuggest = target.mode === "suggest";
  const [interest, setInterest] = useState(INTERESTS[0]);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  const panelRef = useRef<HTMLDivElement>(null);

  // Escape closes; lock page scroll while open; focus the panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const res = await submitEventInquiry(fd);
      if (res.ok) setSent(true);
      else setError(res.error ?? "Something went wrong. Please try again.");
    });
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-6" role="dialog" aria-modal="true" aria-label={isSuggest ? "Suggest an event" : "Plan event coverage"}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/70 backdrop-blur-[2px]" />

      <div ref={panelRef} tabIndex={-1} className="relative z-10 w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-canvas text-ink outline-none">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center text-canvas/70 hover:text-canvas transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>

        <div className="bg-ink text-canvas px-6 sm:px-8 pt-8 pb-7">
          <p className="caption text-gold mb-3">◆ {isSuggest ? "Suggest an event" : "Plan coverage"}</p>
          <p className="font-sans font-extrabold text-2xl sm:text-3xl leading-[1.1] tracking-tight text-balance pr-8">
            {isSuggest ? "Tell us where your industry gathers." : target.eventName}
          </p>
          {!isSuggest && (
            <p className="mt-3 text-sm text-canvas/70">
              {target.when} · {target.location}
            </p>
          )}
        </div>

        {sent ? (
          <div className="px-6 sm:px-8 py-10">
            <p className="caption text-neutral-500 mb-3">◆ Received</p>
            <p className="font-sans font-extrabold text-2xl text-ink mb-3">Thanks. We&apos;ll be in touch shortly.</p>
            <p className="text-neutral-600 leading-relaxed">
              {isSuggest
                ? "We'll look into it and add it to the calendar if it's a fit."
                : "Someone from our team will reach out within one business day to talk through coverage."}
            </p>
            <button type="button" onClick={onClose} className="mt-8 bg-ink text-canvas px-8 py-4 text-sm font-medium tracking-wide hover:bg-deep transition-colors duration-300">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="px-6 sm:px-8 py-7 space-y-5">
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0, pointerEvents: "none" }}
            />
            <input type="hidden" name="kind" value={target.mode} />
            {!isSuggest && (
              <>
                <input type="hidden" name="event_name" value={target.eventName} />
                <input type="hidden" name="event_when" value={target.when} />
                <input type="hidden" name="event_location" value={target.location} />
                <input type="hidden" name="event_vertical" value={target.vertical} />
                <input type="hidden" name="interest" value={interest} />
                <fieldset>
                  <legend className="caption text-neutral-600 mb-2">What are you thinking?</legend>
                  <div className="flex flex-wrap gap-2">
                    {INTERESTS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setInterest(opt)}
                        aria-pressed={interest === opt}
                        className={`px-3.5 py-2 text-sm border transition-colors ${interest === opt ? "bg-ink text-canvas border-ink" : "border-neutral-300 text-neutral-700 hover:border-ink"}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            {isSuggest && (
              <>
                <Field label="Event" name="event_name" required />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="When" name="event_when" placeholder="Month or dates" />
                  <Field label="Where" name="event_location" />
                </div>
              </>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Your name" name="name" required autoComplete="name" />
              <Field label="Email" name="email" type="email" required autoComplete="email" />
            </div>
            <Field label="Company" name="company" autoComplete="organization" />
            <div>
              <label htmlFor="ev-message" className="caption text-neutral-600 mb-2 block">
                {isSuggest ? "Why it matters" : "Anything we should know?"}
              </label>
              <textarea id="ev-message" name="message" rows={3} className={`${inputCls} resize-none`} placeholder={isSuggest ? "Who goes, what it's known for" : "Booth, launch, dates you'll be there, deliverables"} />
            </div>

            {error && <p className="text-sm text-error">{error}</p>}

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={pending}
                className="bg-ink text-canvas px-8 py-4 text-sm font-medium tracking-wide hover:bg-deep transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {pending ? "Sending…" : isSuggest ? "Suggest event" : "Send inquiry"}
              </button>
              <p className="text-sm text-neutral-500">We reply within one business day.</p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
  placeholder,
  autoComplete = "off",
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
}) {
  const id = `ev-${name}`;
  return (
    <div>
      <label htmlFor={id} className="caption text-neutral-600 mb-2 block">
        {label}
        {required && <span className="text-neutral-500 ml-1">*</span>}
      </label>
      <input id={id} name={name} type={type} required={required} placeholder={placeholder} autoComplete={autoComplete} className={inputCls} />
    </div>
  );
}
