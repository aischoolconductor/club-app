import { createFileRoute, Link } from "@tanstack/react-router";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { tickets, events } from "@/lib/mock-data";
import { QrCode, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/tickets")({
  head: () => ({ meta: [{ title: "My tickets — VELVET/NOIR" }] }),
  component: TicketsPage,
});

function TicketsPage() {
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-4xl px-5 pt-10">
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Members area</div>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-tight">My tickets</h1>
        <p className="mt-2 text-sm text-muted-foreground">Present the QR at the entrance. One scan per ticket.</p>

        <div className="mt-8 space-y-4">
          {tickets.map((t) => {
            const e = events.find((x) => x.id === t.eventId)!;
            const d = new Date(e.date);
            return (
              <Link
                key={t.id}
                to="/tickets/$id"
                params={{ id: t.id }}
                className="block overflow-hidden rounded-3xl border border-hairline bg-card transition hover:border-neon-cyan/60"
              >
                <div className="grid grid-cols-[120px_1fr_auto] items-stretch">
                  <div
                    className="relative grid place-items-center text-3xl"
                    style={{ backgroundImage: e.posterGradient }}
                  >
                    <div className="absolute inset-0 bg-background/30" />
                    <span className="relative">{e.emoji}</span>
                  </div>
                  <div className="p-5">
                    <div className="mb-1 flex items-center gap-2">
                      <span className={`chip ${
                        t.status === "active" ? "border-neon-cyan/40 text-neon-cyan" :
                        t.status === "used" ? "border-hairline" : "border-destructive/40 text-destructive"
                      }`}>{t.status}</span>
                      <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{t.id}</span>
                    </div>
                    <div className="font-display text-lg font-bold">{e.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {d.toLocaleString("en", { weekday: "short", day: "2-digit", month: "short" })} · {d.toLocaleString("en", { hour: "2-digit", minute: "2-digit", hour12: false })} · {e.location}
                    </div>
                  </div>
                  <div className="grid place-items-center border-l border-hairline px-5 text-muted-foreground">
                    <ArrowRight className="h-5 w-5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {tickets.length === 0 && (
          <div className="my-16 rounded-3xl border border-dashed border-hairline p-12 text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-surface text-2xl">🎟️</div>
            <h3 className="font-display text-lg">No tickets yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Browse upcoming events to get started.</p>
            <Link to="/" className="mt-5 inline-block rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-background">
              Browse events
            </Link>
          </div>
        )}

        <div className="mt-10 rounded-2xl border border-hairline bg-surface/60 p-5 text-xs text-muted-foreground">
          <div className="mb-1 flex items-center gap-2 text-foreground"><QrCode className="h-4 w-4 text-neon-cyan" /> Add to wallet (coming soon)</div>
          Apple Wallet & Google Wallet support is in progress.
        </div>
      </div>
      <MobileTabBar />
    </div>
  );
}
