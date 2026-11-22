import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { JsonLd, breadcrumbSchema } from "@/components/json-ld";
import { site } from "@/lib/site";
import {
  LUXURY_STATS_META,
  keyFindings,
  sections,
  type Stat,
} from "@/lib/luxury-stats";

const pageUrl = `${site.url.replace(/\/$/, "")}/luxury-marketing-statistics`;

export const metadata: Metadata = {
  title: LUXURY_STATS_META.title,
  description: LUXURY_STATS_META.description,
  alternates: { canonical: "/luxury-marketing-statistics" },
  // Stays out of search until the proprietary benchmark numbers are added.
  robots: { index: false, follow: false },
};

const lastUpdatedLabel = new Date(LUXURY_STATS_META.lastUpdated).toLocaleDateString(
  "en-US",
  { year: "numeric", month: "long", day: "numeric" },
);

/** One statistic line: figure, self-contained sentence, and its source. */
function StatRow({ s }: { s: Stat }) {
  return (
    <li className="border-t border-neutral-200 py-4">
      <p className="text-lg leading-relaxed text-ink">
        <span className="font-extrabold">{s.value}</span> {s.stat}
      </p>
      <p className="mt-1.5 text-sm text-neutral-500">
        <a
          href={s.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-neutral-300 underline-offset-2 hover:text-ink hover:decoration-ink"
        >
          {s.sourceName}, {s.sourceDate}
        </a>
      </p>
    </li>
  );
}

export default function LuxuryMarketingStatisticsPage() {
  const publishedFindings = keyFindings.filter((f) => f.value.trim() !== "");

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: LUXURY_STATS_META.title,
    description: LUXURY_STATS_META.description,
    datePublished: LUXURY_STATS_META.lastUpdated,
    dateModified: LUXURY_STATS_META.lastUpdated,
    mainEntityOfPage: pageUrl,
    url: pageUrl,
    author: { "@type": "Organization", name: site.name, url: site.url },
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  };

  const datasetSchema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Luxury Marketing Statistics 2026",
    description: LUXURY_STATS_META.description,
    url: pageUrl,
    dateModified: LUXURY_STATS_META.lastUpdated,
    creator: { "@type": "Organization", name: site.name, url: site.url },
    keywords: sections.map((sec) => sec.h2.toLowerCase()),
    variableMeasured: sections.flatMap((sec) =>
      sec.stats.map((s) => `${s.value} ${s.stat}`.trim()),
    ),
  };

  return (
    <>
      <Nav />

      <JsonLd
        data={[
          articleSchema,
          datasetSchema,
          breadcrumbSchema([
            { name: "Home", url: site.url },
            { name: "Luxury Marketing Statistics", url: pageUrl },
          ]),
        ]}
      />

      {/* Hero */}
      <section className="bg-canvas pt-36 lg:pt-44 pb-10 lg:pb-14 px-6 lg:px-12">
        <div className="max-w-[1000px] mx-auto">
          <p className="caption text-neutral-500 mb-6">LUXURY MARKETING STATISTICS</p>
          <h1 className="font-sans text-3xl lg:text-5xl font-extrabold text-ink tracking-tight text-balance">
            {LUXURY_STATS_META.title}
          </h1>
          <p className="mt-6 max-w-[760px] text-lg text-neutral-600 leading-relaxed">
            Surroundings Group is a Tampa based premium digital marketing agency that works across
            luxury verticals, from yachting and private aviation to luxury real estate and
            automotive. This page gathers current, sourced statistics on luxury marketing and
            affluent consumer behavior, and we update it as new research is published.
          </p>
          <p className="mt-6 text-sm text-neutral-500">Last updated {lastUpdatedLabel}</p>
        </div>
      </section>

      {/* Key findings (our own data) */}
      <section className="px-6 lg:px-12 pb-6">
        <div className="max-w-[1000px] mx-auto rounded-3xl border border-neutral-200 bg-white p-7 lg:p-9">
          <h2 className="font-sans text-2xl font-extrabold text-ink">Key findings</h2>
          <p className="mt-2 text-sm text-neutral-500">
            Proprietary benchmarks from Surroundings Group client campaigns, aggregated and
            anonymized.
          </p>
          {publishedFindings.length > 0 ? (
            <ul className="mt-4">
              {publishedFindings.map((f, i) => (
                <StatRow key={i} s={f} />
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-xl bg-neutral-50 px-4 py-3 text-neutral-600">
              The 2026 Surroundings Group Luxury Marketing Benchmark is being finalized and will be
              published here.
            </p>
          )}
        </div>
      </section>

      {/* Vertical sections */}
      {sections.map((sec) => (
        <section key={sec.id} id={sec.id} className="px-6 lg:px-12 py-8 lg:py-10 scroll-mt-28">
          <div className="max-w-[1000px] mx-auto">
            <h2 className="font-sans text-2xl lg:text-3xl font-extrabold text-ink">{sec.h2}</h2>
            <ul className="mt-5">
              {sec.stats.map((s, i) => (
                <StatRow key={i} s={s} />
              ))}
            </ul>
            <p className="mt-5 border-t border-neutral-200 pt-5">
              <Link
                href={sec.cta.href}
                className="text-gold-deep font-semibold underline underline-offset-2 hover:text-ink"
              >
                {sec.cta.label}
              </Link>
            </p>
          </div>
        </section>
      ))}

      {/* Methodology */}
      <section className="px-6 lg:px-12 py-10 lg:py-14">
        <div className="max-w-[1000px] mx-auto border-t border-neutral-200 pt-10">
          <h2 className="font-sans text-2xl font-extrabold text-ink">Methodology</h2>
          <p className="mt-4 max-w-[760px] text-neutral-600 leading-relaxed">
            Every third-party statistic on this page is drawn from an original source, dated, and
            linked to that source. We review and update the page as new research is published, and
            we remove any figure we can no longer trace to its origin. Statistics labeled as
            Surroundings Group benchmarks are aggregated from our own client campaigns, reported in
            anonymized form, and never tied to a named client.
          </p>
          <p className="mt-6 text-sm text-neutral-500">Last updated {lastUpdatedLabel}</p>
        </div>
      </section>

      <Footer />
    </>
  );
}
