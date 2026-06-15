import { Link } from "@tanstack/react-router";
import type { ClubEvent } from "@/lib/mock-data";
import { Users, MapPin, Ticket } from "lucide-react";

export function EventPoster({ event, className = "" }: { event: ClubEvent; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${className}`}
      style={{
        backgroundImage: event.posterUrl ? `url(${event.posterUrl})` : event.posterGradient,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 scanlines opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
      <div className="absolute left-3 top-3 chip border-foreground/20 bg-background/30 text-foreground">
        {event.category}
      </div>
      {event.emoji && (
        <div className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-background/40 text-base backdrop-blur">
          {event.emoji}
        </div>
      )}
    </div>
  );
}

export function EventCard({ event }: { event: ClubEvent }) {
  const d = new Date(event.date);
  const day = d.toLocaleString("en", { day: "2-digit" });
  const month = d.toLocaleString("en", { month: "short" }).toUpperCase();
  const time = d.toLocaleString("en", { hour: "2-digit", minute: "2-digit", hour12: false });
  const sold = event.sold ?? 0;
  const soldOut = event.capacity > 0 && sold >= event.capacity;

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-hairline bg-card transition hover:border-neon-cyan/60">
      <Link to="/events/$slug" params={{ slug: event.slug }}>
        <EventPoster event={event} className="aspect-[16/10]" />
        <div className="absolute left-4 top-4 flex flex-col items-center rounded-xl bg-background/70 px-2.5 py-1.5 text-center backdrop-blur">
          <span className="text-lg font-bold leading-none">{day}</span>
          <span className="text-[9px] tracking-[0.2em] text-muted-foreground">{month}</span>
        </div>
        <div className="p-5 pb-3">
          <div className="mb-2 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            <span>{time}</span>
            <span className="h-1 w-1 rounded-full bg-muted-foreground/60" />
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {event.location.split("·")[0].trim()}
            </span>
          </div>
          <h3 className="font-display text-xl font-bold leading-tight tracking-tight">
            {event.title}
          </h3>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Entry
              </div>
              <div className="text-lg font-semibold">
                {event.price != null ? (event.price === 0 ? "Free" : `€${event.price}`) : "Tickets"}
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Users className="h-3.5 w-3.5" />
              {soldOut ? (
                <span className="text-neon-magenta">Sold out</span>
              ) : event.capacity > 0 ? (
                `${event.capacity} cap`
              ) : (
                ""
              )}
            </div>
          </div>
        </div>
      </Link>

      {/* Buy button */}
      <div className="px-5 pb-4">
        <Link
          to="/events/$slug"
          params={{ slug: event.slug }}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-hairline bg-surface/60 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition hover:border-neon-cyan/40 hover:text-neon-cyan"
        >
          <Ticket className="h-3.5 w-3.5" />
          {soldOut ? "Sold out" : "Get tickets"}
        </Link>
      </div>
    </div>
  );
}
