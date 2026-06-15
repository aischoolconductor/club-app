import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ClubHeader, MobileTabBar, ClubFooter } from "@/components/app/club-chrome";
import { EventCard } from "@/components/app/event-card";
import type { ClubEvent, EventCategory } from "@/lib/mock-data";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc-client";
import { Filter, Search, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Events — VELVET/NOIR" },
      {
        name: "description",
        content: "Browse upcoming nights, suppers, and listening sessions at VELVET/NOIR.",
      },
      { property: "og:title", content: "Events — VELVET/NOIR" },
      { property: "og:description", content: "Upcoming events at our private club." },
    ],
  }),
  component: EventsHome,
});

type View = "list" | "week" | "month";
const CATEGORIES = ["All", "Music", "Art", "Food", "Talk", "Party"] as const;
const PAGE_SIZE = 50;

type ApiEvent = {
  id: string;
  title: string;
  slug: string;
  date: string;
  end_date: string | null;
  venue: string | null;
  category: string | null;
  capacity: number | null;
  status: string;
  poster_gradient: string | null;
  poster_url: string | null;
  rich_description: string | null;
  description: string | null;
  [key: string]: unknown;
};

function mapApiEvent(api: ApiEvent): ClubEvent {
  return {
    id: api.id,
    slug: api.slug,
    title: api.title,
    date: api.date,
    endDate: api.end_date ?? undefined,
    location: api.venue ?? "TBA",
    capacity: api.capacity ?? 0,
    category: (api.category as EventCategory) ?? "Music",
    status: (api.status as ClubEvent["status"]) ?? "published",
    posterGradient: api.poster_gradient ?? "linear-gradient(135deg, #ff2bd6, #7a00ff, #00e7ff)",
    posterUrl: api.poster_url ?? undefined,
    description: api.rich_description ?? api.description ?? "",
  };
}

function EventsHome() {
  const [view, setView] = useState<View>("list");
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("All");
  const [allEvents, setAllEvents] = useState<ClubEvent[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fetchingMore, setFetchingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const fetchEvents = async (category: string, offset: number, append: boolean) => {
    try {
      if (offset === 0) setLoading(true);
      else setFetchingMore(true);
      setError(null);

      const result = await trpc.events.list.query({
        category: category === "All" ? undefined : category,
        limit: PAGE_SIZE,
        offset,
      });

      const mapped = (result.events as ApiEvent[]).map(mapApiEvent);

      if (append) {
        setAllEvents((prev) => [...prev, ...mapped]);
      } else {
        setAllEvents(mapped);
      }
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
      setFetchingMore(false);
    }
  };

  // Initial load + category change
  useEffect(() => {
    fetchEvents(cat, 0, false);
  }, [cat]);

  // Infinite scroll sentinel
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading && !fetchingMore && allEvents.length < total) {
          fetchEvents(cat, allEvents.length, true);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [cat, loading, fetchingMore, allEvents.length, total]);

  const upcoming = useMemo(
    () =>
      allEvents
        .filter((e) => e.status === "published")
        .sort((a, b) => +new Date(a.date) - +new Date(b.date)),
    [allEvents],
  );

  const featured = upcoming[0];

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-hairline">
        <div
          className="absolute inset-0 -z-10 opacity-70"
          style={{ backgroundImage: featured?.posterGradient }}
        />
        <div className="absolute inset-0 -z-10 scanlines" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/40 via-background/70 to-background" />
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-14 md:pb-24 md:pt-20">
          <div className="chip mb-5 border-neon-cyan/40 text-neon-cyan">
            <span className="h-1.5 w-1.5 rounded-full bg-neon-cyan pulse-dot" /> Members & guests
          </div>
          <h1 className="max-w-3xl font-display text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">
            The calendar of <span className="neon-text">the night</span>.
          </h1>
          <p className="mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
            Concerts, suppers, exhibitions and after-hours — curated for the people of VELVET/NOIR.
            Browse anything, ticket with an invite.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {featured && (
              <Link
                to="/events/$slug"
                params={{ slug: featured.slug }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-5 py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow"
              >
                <Sparkles className="h-4 w-4" /> Tonight: {featured.title.split("—")[0].trim()}
              </Link>
            )}
            <Link
              to="/auth/register"
              className="inline-flex items-center rounded-full border border-hairline px-5 py-3 text-sm font-medium text-foreground hover:border-neon-cyan"
            >
              I have an invite code
            </Link>
          </div>
        </div>
      </section>

      {/* Controls */}
      <section className="mx-auto max-w-7xl px-5 pt-10">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:flex-wrap sm:justify-between">
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Calendar
            </div>
            <h2 className="mt-1 truncate font-display text-2xl font-bold tracking-tight">
              Upcoming events
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-hairline bg-surface/60 px-3 py-2 text-xs text-muted-foreground sm:flex">
              <Search className="h-3.5 w-3.5" />
              <input
                placeholder="Search events…"
                className="w-40 bg-transparent outline-none placeholder:text-muted-foreground/70"
              />
            </div>
            <ViewToggle view={view} onChange={setView} />
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                cat === c
                  ? "border-transparent bg-gradient-to-r from-neon-cyan to-neon-magenta text-background"
                  : "border-hairline text-muted-foreground hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {/* Error state */}
      {error && (
        <section className="mx-auto max-w-7xl px-5 pt-8">
          <div className="rounded-3xl border border-neon-magenta/30 bg-surface p-12 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-neon-magenta/10 text-2xl">
              ⚠️
            </div>
            <h3 className="font-display text-lg text-neon-magenta">Failed to load events</h3>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            <button
              onClick={() => fetchEvents(cat, 0, false)}
              className="mt-4 rounded-full border border-hairline px-5 py-2 text-sm text-foreground hover:border-neon-cyan"
            >
              Try again
            </button>
          </div>
        </section>
      )}

      {/* Events grid */}
      {!error && (
        <section className="mx-auto max-w-7xl px-5 pt-8">
          {loading && <SkeletonGrid />}
          {!loading && view === "list" && <ListView events={upcoming} />}
          {!loading && view === "week" && <WeekView events={upcoming} />}
          {!loading && view === "month" && <MonthView events={upcoming} />}

          {/* Infinite scroll sentinel */}
          <div ref={sentinelRef} className="h-4" />
          {fetchingMore && (
            <div className="mt-6 text-center text-xs text-muted-foreground">Loading more…</div>
          )}
        </section>
      )}

      <ClubFooter />
      <MobileTabBar />
    </div>
  );

  function ListView({ events }: { events: ClubEvent[] }) {
    if (events.length === 0) {
      return (
        <div className="my-12 rounded-3xl border border-dashed border-hairline p-12 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-surface text-2xl">
            📅
          </div>
          <h3 className="font-display text-lg">No upcoming events</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Check back soon — new nights drop weekly.
          </p>
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events.map((e) => (
          <EventCard key={e.id} event={e} />
        ))}
      </div>
    );
  }

  function WeekView({ events }: { events: ClubEvent[] }) {
    if (events.length === 0) return <EmptyState />;
    const start = new Date(events[0].date);
    start.setDate(start.getDate() - start.getDay() + 1); // Monday
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
        {days.map((d) => {
          const dayEvents = events.filter(
            (e) => new Date(e.date).toDateString() === d.toDateString(),
          );
          return (
            <div key={d.toISOString()} className="rounded-2xl border border-hairline bg-card p-3">
              <div className="mb-3 flex items-baseline justify-between">
                <div className="font-display text-2xl font-bold">{d.getDate()}</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {d.toLocaleString("en", { weekday: "short" })}
                </div>
              </div>
              <div className="space-y-2">
                {dayEvents.length === 0 && (
                  <div className="text-xs text-muted-foreground/70">—</div>
                )}
                {dayEvents.map((e) => (
                  <Link
                    key={e.id}
                    to="/events/$slug"
                    params={{ slug: e.slug }}
                    className="block rounded-lg border border-hairline bg-surface-2 p-2 text-xs hover:border-neon-cyan/60"
                  >
                    <div className="mb-1 flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-neon-magenta" />
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {new Date(e.date).toLocaleString("en", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        })}
                      </span>
                    </div>
                    <div className="font-medium leading-snug">{e.title}</div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  function MonthView({ events }: { events: ClubEvent[] }) {
    if (events.length === 0) return <EmptyState />;
    const refDate = new Date(events[0].date);
    const month = refDate.getMonth();
    const year = refDate.getFullYear();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    return (
      <div>
        <div className="mb-3 grid grid-cols-7 gap-2 text-center text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {days.map((day) => {
            const dayEvents = events.filter(
              (e) => new Date(e.date).getDate() === day && new Date(e.date).getMonth() === month,
            );
            const hasEvent = dayEvents.length > 0;
            return (
              <div
                key={day}
                className={`aspect-square rounded-xl border p-2 transition ${
                  hasEvent
                    ? "border-neon-cyan/40 bg-gradient-to-br from-neon-cyan/10 to-neon-magenta/10"
                    : "border-hairline bg-surface/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold">{day}</span>
                  {hasEvent && <span className="h-1.5 w-1.5 rounded-full bg-neon-magenta" />}
                </div>
                {hasEvent && (
                  <div className="mt-2 truncate text-[10px] text-muted-foreground">
                    {dayEvents[0].title.split("—")[0]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
}

function EmptyState() {
  return (
    <div className="my-12 rounded-3xl border border-dashed border-hairline p-12 text-center">
      <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-surface text-2xl">
        📅
      </div>
      <h3 className="font-display text-lg">No upcoming events</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Check back soon — new nights drop weekly.
      </p>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-hairline bg-card">
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="p-5 space-y-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-6 w-full" />
            <div className="flex justify-between pt-2">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-12" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const opts: View[] = ["list", "week", "month"];
  return (
    <div className="inline-flex rounded-full border border-hairline bg-surface/60 p-1">
      {opts.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
            view === o
              ? "bg-gradient-to-r from-neon-cyan to-neon-magenta text-background"
              : "text-muted-foreground"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
