"use client";

import { motion, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";

// Client-only: d3's projection math yields microscopically different
// floats on server vs browser, so SSR-ing the map guarantees a React
// hydration mismatch. It's decorative — draw it in the browser only,
// with an aspect-matched placeholder to avoid layout shift.
const GlobalReachMap = dynamic(
  () => import("./global-reach-map").then((m) => m.GlobalReachMap),
  {
    ssr: false,
    loading: () => <div className="w-full aspect-[980/480]" aria-hidden />,
  },
);
import { Rule } from "@/components/rule";
import { LocationCards } from "@/components/location-cards";
import type { PortfolioPin, RailItem } from "@/lib/locations";
import type { ShootCoverage } from "@/lib/shoot-areas";

/**
 * Global reach section — dark mode, full-bleed.
 *
 * Wraps the GlobalReachMap with editorial copy positioning the agency
 * as Tampa-rooted with worldwide audience and client reach.
 *
 * Under the map sits "Where we shoot": location cards (general areas shown
 * like portfolio pieces, with work shot there) and a plain-text index of
 * every area. The map is drawn in the browser only, so this is what search
 * engines actually read; it stays general on purpose.
 *
 * Scroll-reveal: header eyebrow + headline + supporting copy + map
 * panel + index cascade in with staggered timing.
 */
export function GlobalReach({
  pins,
  rail,
  coverage,
}: {
  pins: PortfolioPin[];
  rail: RailItem[];
  coverage?: ShootCoverage;
}) {
  const reduce = useReducedMotion();

  const index: [string, string[]][] = coverage
    ? ([
        ["Florida", coverage.florida],
        ["Across the U.S.", coverage.states],
        ["Overseas", coverage.overseas],
      ] as [string, string[]][]).filter(([, names]) => names.length > 0)
    : [];

  const child = reduce
    ? undefined
    : {
        hidden: { opacity: 0, y: 28 },
        shown: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.7, ease: [0.22, 0.61, 0.36, 1] as const },
        },
      };

  const containerProps = reduce
    ? {}
    : {
        initial: "hidden",
        whileInView: "shown",
        viewport: { once: true, amount: 0.2 },
        variants: {
          hidden: {},
          shown: { transition: { staggerChildren: 0.14 } },
        },
      };

  return (
    <section className="bg-ink text-canvas py-24 lg:py-36 px-6 lg:px-12">
      <motion.div {...containerProps} className="max-w-[1440px] mx-auto">
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16 lg:mb-20">
          <div className="lg:col-span-7">
            <motion.p variants={child} className="caption text-gold mb-6">
              ◆ GLOBAL PRESENCE
            </motion.p>
            <motion.h2
              variants={child}
              className="font-sans font-extrabold text-3xl md:text-4xl lg:text-5xl leading-[1.02] tracking-tight text-balance"
            >
              Work that reaches the world.
            </motion.h2>
            <Rule className="bg-gold mt-6" />
          </div>
          <div className="lg:col-span-5 lg:pt-8">
            <motion.p
              variants={child}
              className="text-lg lg:text-xl text-canvas/70 leading-relaxed"
            >
              An owned-media audience on four continents, and a production
              team that goes where the work is, from the Bahamas and the
              Riviera to Dubai and Bangkok. When our clients launch, the
              world is already watching.
            </motion.p>
          </div>
        </header>

        <motion.div
          variants={child}
          className="bg-canvas/[0.03] p-6 lg:p-12 border border-canvas/10"
        >
          <GlobalReachMap pins={pins} rail={rail} served={coverage?.served} />
        </motion.div>

        {index.length > 0 && (
          <motion.div variants={child} className="mt-14 lg:mt-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 lg:items-end mb-8 lg:mb-10">
              <div className="lg:col-span-7">
                <p className="caption text-gold mb-4">◆ ON LOCATION</p>
                <h3 className="font-sans font-extrabold text-2xl lg:text-3xl leading-[1.05] tracking-tight">
                  Where we shoot.
                </h3>
              </div>
              <p className="lg:col-span-5 text-canvas/60 leading-relaxed">
                Our full-time team is based in Florida, with crews in Tampa
                and South Florida. We travel worldwide for photo and video
                production, and our Certified Creator Network adds specialists
                on location around the world.
              </p>
            </div>

            {/* Areas with portfolio work, presented like portfolio pieces */}
            {coverage && <LocationCards areas={coverage.featured} />}

            {/* Every area, as plain text */}
            <dl className="mt-8 lg:mt-10 border-t border-canvas/15">
              {index.map(([label, names]) => (
                <div
                  key={label}
                  className="grid grid-cols-1 sm:grid-cols-[10rem_1fr] gap-x-8 gap-y-2 py-4 lg:py-5 border-b border-canvas/15"
                >
                  <dt className="caption text-canvas/45 text-[0.72rem] sm:pt-1">
                    {label}
                  </dt>
                  <dd>
                    <ul className="flex flex-wrap gap-y-0.5 text-[0.95rem] lg:text-base text-canvas/80 leading-relaxed">
                      {names.map((name) => (
                        <li
                          key={name}
                          className="whitespace-nowrap after:content-['·'] after:mx-2.5 after:text-canvas/30 last:after:content-none"
                        >
                          {name}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}
