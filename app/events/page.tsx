import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";
import { Rule } from "@/components/rule";
import { JsonLd, breadcrumbSchema } from "@/components/json-ld";
import { EventsExplorer } from "@/components/events-explorer";
import { todayEastern } from "@/lib/events";
import { site } from "@/lib/site";

const pageUrl = `${site.url.replace(/\/$/, "")}/events`;

export const metadata: Metadata = {
  title: "Events + Trade Shows Calendar",
  description:
    "The boat shows, trade shows, conferences and concours across marine, real estate, multifamily, private aviation, travel, hospitality, automotive and luxury. Always sorted by what's next.",
  alternates: { canonical: "/events" },
  openGraph: {
    title: "Events + Trade Shows Calendar | Surroundings Group",
    description: "Where luxury industries gather, sorted by what's next. Plan photo, video and social coverage with our team.",
    url: pageUrl,
    type: "website",
  },
};

// The list rolls forward as events pass, so rebuild the page daily.
export const revalidate = 86400;

const PHASES = [
  {
    title: "Before the show",
    copy: "Teasers, booth and launch reveals, and the outreach that gets the right people to your stand.",
  },
  {
    title: "On the floor",
    copy: "Photo, video and same-day social from a crew that knows your category and moves fast in a crowd.",
  },
  {
    title: "After it closes",
    copy: "Recap edits, launch films and a library of content that keeps working long after the show.",
  },
];

export default function EventsPage() {
  const today = todayEastern();

  return (
    <>
      <Nav />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: site.url },
          { name: "Events", url: pageUrl },
        ])}
      />

      <PageHero
        eyebrow="Events + trade shows"
        title="Where our industries gather"
        subhead="The boat shows, trade shows, conferences and concours our clients plan their year around, always sorted by what's next. Select any event to plan coverage with our team."
      />

      <section className="bg-canvas px-6 lg:px-12 pb-20 lg:pb-28">
        <div className="max-w-[1200px] mx-auto">
          <EventsExplorer today={today} />
        </div>
      </section>

      {/* How we cover a show */}
      <section className="bg-ink text-canvas py-20 lg:py-28 px-6 lg:px-12">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
            <div className="lg:col-span-5">
              <p className="caption text-gold mb-5">◆ Event coverage</p>
              <h2 className="font-sans font-extrabold text-3xl md:text-4xl lg:text-5xl tracking-tight text-canvas leading-[1.1] text-balance">
                One crew, the whole show.
              </h2>
              <Rule className="bg-gold mt-6" />
            </div>
            <div className="lg:col-span-7">
              <p className="text-xl lg:text-2xl font-light text-canvas leading-[1.4] text-balance">
                A show is a few days on the calendar and a year of content if it&apos;s captured right. We plan it with you,
                cover it on the ground, and turn it into the work you run long after the booth comes down.
              </p>
              <ul className="mt-10 border-t border-canvas/15">
                {PHASES.map((p) => (
                  <li key={p.title} className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-1 py-5 border-b border-canvas/10">
                    <p className="md:col-span-4 font-sans font-extrabold text-lg text-canvas">{p.title}</p>
                    <p className="md:col-span-8 text-base text-canvas/70 leading-snug">{p.copy}</p>
                  </li>
                ))}
              </ul>
              <Link
                href="/services/experiences"
                className="mt-10 inline-block bg-gold text-ink px-8 py-4 text-sm font-medium tracking-wide hover:bg-canvas transition-colors duration-300"
              >
                See our event work
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />
      <Footer />
    </>
  );
}
