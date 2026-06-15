import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ClubHeader, MobileTabBar, ClubFooter } from "@/components/app/club-chrome";
import { EventPoster } from "@/components/app/event-card";
import { events } from "@/lib/mock-data";
import { ArrowLeft, Calendar, MapPin, Share2, Ticket, Users } from "lucide-react";

export const Route = createFileRoute("/events/$slug")({
  loader: ({ params }) => {
    const event = events.find((e) => e.slug === params.slug);
    if (!event) throw notFound();
    return event;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — VELVET/NOIR` },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.description },
        ]
      : [],
  }),
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center">
      <div className="text-center">
        <h1 className="font-display text-3xl">Event not found</h1>
        <Link to="/" className="mt-4 inline-block text-neon-cyan">← Back to events</Link>
      </div>
    </div>
  ),
  component: EventDetail,
});

function EventDetail() {
  const event = Route.useLoaderData();
  const d = new Date(event.date);
  const date = d.toLocaleString("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const time = d.toLocaleString("en", { hour: "2-digit", minute: "2-digit", hour12: false });
  const soldOut = event.sold >= event.capacity;
  const filled = Math.round((event.sold / event.capacity) * 100);

  return (
    <div className="min-h-screen pb-32 md:pb-0">
      <ClubHeader />

      <div className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
        <EventPoster event={event} className="h-full w-full rounded-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto flex max-w-7xl items-end justify-between gap-4 px-5 pb-8">
            <div>
              <Link to="/" className="mb-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-3 w-3" /> Calendar
              </Link>
              <div className="chip mb-3 border-foreground/20 bg-background/40 text-foreground">{event.category} · {event.emoji}</div>
              <h1 className="max-w-3xl font-display text-4xl font-bold tracking-tight md:text-6xl">{event.title}</h1>
            </div>
            <button className="hidden h-11 w-11 shrink-0 place-items-center rounded-full border border-hairline bg-background/40 backdrop-blur md:grid">
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-10 md:grid-cols-[1fr_360px]">
        <div>
          <div className="grid gap-4 sm:grid-cols-3">
            <InfoRow icon={Calendar} label="Date & time" value={`${date} · ${time}`} />
            <InfoRow icon={MapPin} label="Venue" value={event.location} />
            <InfoRow icon={Users} label="Capacity" value={`${event.sold}/${event.capacity} sold`} />
          </div>

          <div className="mt-10">
            <h2 className="mb-3 font-display text-2xl font-bold tracking-tight">About the night</h2>
            <p className="text-base leading-relaxed text-foreground/85">{event.description}</p>
            <p className="mt-4 text-base leading-relaxed text-foreground/85">
              Doors open one hour before. The kitchen serves until 23:30. Members may bring one guest with prior notice
              to the concierge. Photography is at the artists' discretion only.
            </p>
          </div>

          <div className="mt-10">
            <h3 className="mb-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">House rules</h3>
            <ul className="grid gap-2 text-sm text-foreground/80 sm:grid-cols-2">
              <li className="rounded-xl border border-hairline bg-surface/60 px-4 py-3">No phones on the dance floor</li>
              <li className="rounded-xl border border-hairline bg-surface/60 px-4 py-3">Dress code: dark elegant</li>
              <li className="rounded-xl border border-hairline bg-surface/60 px-4 py-3">21+ with valid ID</li>
              <li className="rounded-xl border border-hairline bg-surface/60 px-4 py-3">One +1 per member, by request</li>
            </ul>
          </div>
        </div>

        <aside className="md:sticky md:top-24 md:self-start">
          <div className="rounded-3xl border border-hairline bg-card p-6 neon-glow">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Entry</div>
                <div className="font-display text-4xl font-bold">{event.price === 0 ? "Free" : `€${event.price}`}</div>
              </div>
              {event.rating && (
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Rated</div>
                  <div className="font-display text-2xl">★ {event.rating}</div>
                </div>
              )}
            </div>

            <div className="mt-5">
              <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                <span>{soldOut ? "Sold out" : `${event.capacity - event.sold} tickets left`}</span>
                <span>{filled}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full bg-gradient-to-r from-neon-cyan to-neon-magenta" style={{ width: `${filled}%` }} />
              </div>
            </div>

            <button
              disabled={soldOut}
              className="mt-6 w-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta py-3.5 text-sm font-semibold uppercase tracking-wider text-background neon-glow disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="inline-flex items-center gap-2"><Ticket className="h-4 w-4" />{soldOut ? "Sold out" : "Buy ticket"}</span>
            </button>

            <Link
              to="/auth/login"
              className="mt-2 block w-full rounded-full border border-hairline py-2.5 text-center text-xs text-muted-foreground hover:text-foreground"
            >
              Members: sign in to use code
            </Link>

            <div className="mt-6 border-t border-hairline pt-4 text-xs text-muted-foreground">
              Secure checkout via Stripe. Refunds available up to 48h before the event.
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-hairline glass p-3 md:hidden">
        <button className="flex w-full items-center justify-between rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-5 py-3.5 text-sm font-semibold uppercase tracking-wider text-background">
          <span>{event.price === 0 ? "Reserve · Free" : `Buy · €${event.price}`}</span>
          <Ticket className="h-4 w-4" />
        </button>
      </div>

      <ClubFooter />
      <MobileTabBar />
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Calendar; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-hairline bg-card p-4">
      <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}
