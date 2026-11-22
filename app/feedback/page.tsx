import type { Metadata } from "next";
import Link from "next/link";
import { FeedbackForm } from "@/components/feedback-form";

export const metadata: Metadata = {
  title: "Share your feedback",
  description: "Tell us how your project with Surroundings Group went — the good and the bad.",
  robots: { index: false, follow: false },
};

export default function FeedbackPage() {
  return (
    <main className="min-h-screen bg-canvas text-ink">
      <div className="mx-auto w-full max-w-2xl px-5 py-10 sm:py-14">
        {/* Wordmark */}
        <Link
          href="/"
          className="block text-center font-sans text-[13px] font-extrabold uppercase tracking-[0.22em] text-ink"
        >
          Surroundings Group
        </Link>

        {/* Heading */}
        <header className="mt-10 mb-8 text-center">
          <h1 className="font-sans text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
            How did we do?
          </h1>
          <p className="mt-3 text-neutral-500 text-balance">
            This goes straight to our team — honest notes to help us get better, not a public
            review. The good, the not-so-good, all of it. Takes about two minutes.
          </p>
        </header>

        {/* Card */}
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-[0_1px_30px_rgba(15,15,15,0.04)]">
          <FeedbackForm />
        </div>

        <p className="mt-8 text-center text-xs text-neutral-400">
          Surroundings Group · Tampa, FL
        </p>
      </div>
    </main>
  );
}
