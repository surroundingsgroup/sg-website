import Link from "next/link";
import { EVENT_VERTICALS, awayLabel, upcomingEvents, todayEastern, type EventVertical } from "@/lib/events";

/**
 * "Where the industry gathers": the next few shows for one vertical, on its
 * detail page. Links through to the full calendar filtered to the vertical.
 * Renders nothing for a vertical with no listed events.
 */
export function VerticalEvents({ slug }: { slug: string }) {
  const meta = EVENT_VERTICALS.find((v) => v.slug === slug);
  if (!meta) return null;
  const events = upcomingEvents(todayEastern(), slug as EventVertical).slice(0, 4);
  if (events.length === 0) return null;
  const href = `/events?vertical=${slug}`;

  return (
    <section className="bg-canvas py-20 lg:py-28 px-6 lg:px-12">
      <div className="max-w-[1200px] mx-auto">
        <header className="mb-10 lg:mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="caption text-neutral-500 mb-4">◆ Events + trade shows</p>
            <h2 className="font-sans font-extrabold text-3xl md:text-4xl lg:text-5xl tracking-tight text-ink text-balance">
              Where {meta.audience} gathers
            </h2>
            <p className="text-base lg:text-lg text-neutral-600 leading-relaxed mt-5">
              The shows and conferences coming up next. We plan, cover and turn them into content that runs all year.
            </p>
          </div>
          <Link href={href} className="shrink-0 self-start md:self-end text-sm font-medium text-ink underline underline-offset-4 decoration-neutral-300 hover:decoration-ink">
            See the full calendar
          </Link>
        </header>

        <ul className="border-t border-ink/15">
          {events.map(({ event, monthShort, when, year, monthsAway }) => (
            <li key={event.id}>
              <Link
                href={href}
                className="group grid grid-cols-[64px_1fr_auto] md:grid-cols-[88px_1fr_140px_auto] items-center gap-x-4 md:gap-x-6 py-5 lg:py-6 border-b border-ink/10 hover:border-ink/40 transition-colors duration-300"
              >
                <span className="flex flex-col">
                  <span className="font-sans font-extrabold text-2xl lg:text-3xl leading-none tracking-tight text-ink uppercase">{monthShort}</span>
                  <span className="mt-1.5 text-xs text-neutral-500">
                    {when.split(" ")[0]} · {year}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block font-sans font-extrabold text-lg lg:text-xl leading-snug text-ink group-hover:text-neutral-500 transition-colors duration-300 text-balance">
                    {event.name}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-neutral-600">
                    <span>{event.location}</span>
                    <span className="text-neutral-300">·</span>
                    <span>{event.type}</span>
                    {event.covered && (
                      <span className="inline-flex items-center gap-1 text-ink">
                        <span className="text-gold" aria-hidden>◆</span> We&apos;ve shot it
                      </span>
                    )}
                  </span>
                </span>
                <span className="hidden md:block text-sm text-neutral-600">{awayLabel(monthsAway)}</span>
                <span className="flex justify-end text-neutral-400 group-hover:text-ink transition-colors duration-300">
                  <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden>
                    <path d="M0 6h16M11 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
