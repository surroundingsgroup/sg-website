"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  EVENT_VERTICALS,
  upcomingEvents,
  verticalLabel,
  type EventRegion,
  type EventVertical,
} from "@/lib/events";
import { EventInquiryDialog, type EventInquiryTarget } from "@/components/event-inquiry-dialog";

type VerticalFilter = "all" | EventVertical;
type RegionFilter = "all" | EventRegion;

const DEFAULT_VISIBLE = 12;

/** Lowercase, accents stripped, so "dusseldorf" finds "Düsseldorf". */
const fold = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * The events calendar: every recurring show and conference across our
 * verticals, sorted by what's coming next. Filter by vertical (also via
 * ?vertical=marine) and region; select any event to plan coverage, or
 * suggest one we don't list. `today` comes from the server (Eastern) so the
 * server and client render the same list.
 */
export function EventsExplorer({ today }: { today: string }) {
  // The static page renders the unfiltered list; once the browser has the URL,
  // a ?vertical= deep link picks that vertical.
  return (
    <Suspense fallback={<Explorer today={today} initialVertical="all" />}>
      <ExplorerFromUrl today={today} />
    </Suspense>
  );
}

function ExplorerFromUrl({ today }: { today: string }) {
  const v = useSearchParams().get("vertical");
  const initial: VerticalFilter = v && EVENT_VERTICALS.some((x) => x.slug === v) ? (v as EventVertical) : "all";
  return <Explorer today={today} initialVertical={initial} />;
}

function Explorer({ today, initialVertical }: { today: string; initialVertical: VerticalFilter }) {
  const [vertical, setVertical] = useState<VerticalFilter>(initialVertical);
  const [region, setRegion] = useState<RegionFilter>("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [inquiry, setInquiry] = useState<EventInquiryTarget | null>(null);
  const closeInquiry = useCallback(() => setInquiry(null), []);

  function pickVertical(v: VerticalFilter) {
    setVertical(v);
    setExpanded(false);
    const url = new URL(window.location.href);
    if (v === "all") url.searchParams.delete("vertical");
    else url.searchParams.set("vertical", v);
    window.history.replaceState(null, "", url.toString());
  }

  const events = useMemo(() => {
    const q = fold(query.trim());
    return upcomingEvents(today).filter(
      ({ event }) =>
        (vertical === "all" || event.vertical === vertical) &&
        (region === "all" || event.region === region) &&
        (!q || fold(`${event.name} ${event.location} ${event.type} ${verticalLabel(event.vertical)}`).includes(q)),
    );
  }, [today, vertical, region, query]);
  const shown = expanded ? events : events.slice(0, DEFAULT_VISIBLE);

  const chip = (active: boolean) =>
    `px-3.5 py-2 text-sm border transition-colors duration-200 ${active ? "bg-ink text-canvas border-ink" : "border-neutral-300 text-neutral-700 hover:border-ink hover:text-ink"}`;

  return (
    <div>
      {/* Filters */}
      <div className="mb-8 space-y-6">
        <div>
          <p className="caption text-neutral-500 mb-3">Vertical</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => pickVertical("all")} className={chip(vertical === "all")} aria-pressed={vertical === "all"}>
              All
            </button>
            {EVENT_VERTICALS.map((v) => (
              <button key={v.slug} type="button" onClick={() => pickVertical(v.slug)} className={chip(vertical === v.slug)} aria-pressed={vertical === v.slug}>
                {v.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
          <div className="w-full sm:max-w-sm">
            <label htmlFor="event-search" className="caption text-neutral-500 mb-3 block">
              Search
            </label>
            <input
              id="event-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setExpanded(false);
              }}
              placeholder="Show, city or type"
              autoComplete="off"
              className="w-full bg-canvas border border-neutral-300 px-4 py-2 text-base sm:text-sm text-ink placeholder:text-neutral-400 focus:outline-none focus:border-ink transition-colors"
            />
          </div>
          <div className="shrink-0">
            <p className="caption text-neutral-500 mb-3">Region</p>
            <div className="inline-flex border border-neutral-300">
              {(["all", "US", "International"] as RegionFilter[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRegion(r);
                    setExpanded(false);
                  }}
                  aria-pressed={region === r}
                  className={`px-3.5 py-2 text-sm transition-colors ${region === r ? "bg-ink text-canvas" : "text-neutral-700 hover:text-ink"}`}
                >
                  {r === "all" ? "All" : r === "US" ? "US" : "International"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Agenda */}
      {shown.length > 0 ? (
        <ul className="border-t border-ink/15">
          {shown.map(({ event, monthShort, dayLabel, when, year, away }) => (
            <li key={event.id}>
              <button
                type="button"
                onClick={() =>
                  setInquiry({ mode: "inquiry", eventName: event.name, when, location: event.location, vertical: verticalLabel(event.vertical) })
                }
                className="group w-full text-left grid grid-cols-[64px_1fr_auto] md:grid-cols-[88px_1fr_150px_130px_auto] items-center gap-x-4 md:gap-x-6 py-5 lg:py-6 border-b border-ink/10 hover:border-ink/40 transition-colors duration-300"
              >
                {/* When */}
                <span className="flex flex-col">
                  <span className="font-sans font-extrabold text-2xl lg:text-3xl leading-none tracking-tight text-ink uppercase">{monthShort}</span>
                  <span className="mt-1.5 text-xs text-neutral-500">
                    {dayLabel} · {year}
                  </span>
                </span>

                {/* Name + place */}
                <span className="min-w-0">
                  <span className="block font-sans font-extrabold text-lg lg:text-xl leading-snug text-ink group-hover:text-neutral-500 transition-colors duration-300 text-balance">
                    {event.name}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-neutral-600">
                    <span>{event.location}</span>
                    <span className="text-neutral-300">·</span>
                    <span>{event.type}</span>
                    <span className="md:hidden text-neutral-300">·</span>
                    <span className="md:hidden">{verticalLabel(event.vertical)}</span>
                    {event.covered && (
                      <span className="inline-flex items-center gap-1 text-ink">
                        <span className="text-gold" aria-hidden>◆</span> We&apos;ve shot it
                      </span>
                    )}
                  </span>
                </span>

                {/* Vertical (desktop) */}
                <span className="hidden md:block caption text-neutral-500">{verticalLabel(event.vertical)}</span>

                {/* How far out (desktop) */}
                <span className="hidden md:block text-sm text-neutral-600">{away}</span>

                {/* Action */}
                <span className="flex items-center gap-2 justify-end text-neutral-400 group-hover:text-ink transition-colors duration-300">
                  <span className="hidden lg:inline text-sm font-medium">Plan coverage</span>
                  <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden>
                    <path d="M0 6h16M11 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="border border-dashed border-neutral-300 px-6 py-14 text-center text-neutral-600">No events match. Try another search, or suggest the event below.</div>
      )}

      <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        {events.length > DEFAULT_VISIBLE ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="self-start border border-ink px-6 py-3 text-sm font-medium tracking-wide text-ink hover:bg-ink hover:text-canvas transition-colors duration-300"
          >
            {expanded ? "Show fewer" : `Show all ${events.length} events`}
          </button>
        ) : (
          <span />
        )}
        <button type="button" onClick={() => setInquiry({ mode: "suggest" })} className="self-start text-sm text-neutral-600 underline underline-offset-4 decoration-neutral-300 hover:text-ink hover:decoration-ink">
          Don&apos;t see your event? Suggest it
        </button>
      </div>

      <p className="mt-6 text-sm text-neutral-500 max-w-2xl">
        Exact dates are the organizer&apos;s announced dates. Where next year&apos;s aren&apos;t out yet we show typical timing, so confirm with the organizer before you book travel.
      </p>

      {inquiry && <EventInquiryDialog target={inquiry} onClose={closeInquiry} />}
    </div>
  );
}
