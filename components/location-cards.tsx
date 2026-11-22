import Image from "next/image";
import Link from "next/link";
import type { ShootArea } from "@/lib/shoot-areas";

/**
 * Location cards — a general shoot area presented like a portfolio piece.
 *
 * Same card language as the project rail above the map: cover image, gold
 * caption, bold title, quiet sub-line. Here the cover comes from a project
 * shot in that area, the sub-line is the industries we shoot there (each a
 * link to its vertical page), and the foot links to the work itself.
 *
 * Areas stay general on purpose (a Florida region, a state, a country) —
 * see lib/shoot-areas.ts.
 */

const GROUP_LABEL: Record<ShootArea["group"], string> = {
  florida: "Florida",
  states: "United States",
  overseas: "Overseas",
};

/** Work links shown per card; the rest live on the portfolio. */
const MAX_LINKS = 2;

export function LocationCards({ areas }: { areas: ShootArea[] }) {
  if (!areas.length) return null;
  return (
    <div className="relative">
      {/* edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-3 z-10 bg-gradient-to-r from-ink to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-8 lg:w-12 z-10 bg-gradient-to-l from-ink to-transparent" aria-hidden />
      <ul className="flex gap-4 overflow-x-auto pb-4 pt-1 px-1 snap-x [scrollbar-width:thin] [scrollbar-color:rgba(247,244,240,0.25)_transparent]">
        {areas.map((area) => (
          <li key={`${area.group}-${area.name}`} className="snap-start shrink-0 w-[250px] sm:w-[272px]">
            <article className="group h-full flex flex-col overflow-hidden rounded-xl bg-canvas/[0.03] border border-canvas/10 hover:border-canvas/30 transition-colors duration-300">
              {area.cover && (
                <Link
                  href={area.cover.href}
                  aria-label={`${area.work[0].title}, shot in ${area.name}`}
                  className="relative block aspect-[4/3] overflow-hidden"
                >
                  <Image
                    src={area.cover.src}
                    alt={area.cover.alt}
                    fill
                    sizes="272px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" aria-hidden />
                  <div className="absolute top-0 right-0 h-px w-10 bg-gold/50 transition-colors duration-300 group-hover:bg-gold" aria-hidden />
                </Link>
              )}
              <div className="flex grow flex-col p-4">
                <p className="caption text-gold text-[0.6rem] mb-1">{GROUP_LABEL[area.group]}</p>
                <h4 className="font-sans font-extrabold text-lg leading-tight text-canvas">{area.name}</h4>
                {area.verticals.length > 0 && (
                  <p className="mt-1.5 text-xs leading-relaxed text-canvas/55">
                    {area.verticals.map((v, i) => (
                      <span key={v.href}>
                        {i > 0 && <span aria-hidden className="mx-1.5 text-canvas/30">·</span>}
                        <Link href={v.href} className="hover:text-gold transition-colors duration-300">
                          {v.label}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
                <ul className="mt-auto pt-4">
                  {area.work.slice(0, MAX_LINKS).map((w) => (
                    <li key={w.href} className="border-t border-canvas/10">
                      <Link
                        href={w.href}
                        className="group/work flex items-center justify-between gap-3 py-2 text-sm font-bold text-canvas/85 hover:text-gold transition-colors duration-300"
                      >
                        <span className="truncate">{w.title}</span>
                        <svg width="13" height="9" viewBox="0 0 14 10" fill="none" aria-hidden className="shrink-0 text-canvas/35 transition-all duration-300 group-hover/work:translate-x-0.5 group-hover/work:text-gold">
                          <path d="M1 5h12m0 0L9 1m4 4L9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                        </svg>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
