import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc-client";
import { QrCode, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/tickets")({
  head: () => ({ meta: [{ title: "My tickets — VELVET/NOIR" }] }),
  component: TicketsPage,
});

type TicketStatus = "active" | "used" | "refunded";

interface ApiTicket {
  id: string;
  event_id: string;
  qr_code: string;
  status: TicketStatus;
  purchased_at: string;
  ticket_type_id: string | null;
  event: {
    id: string;
    title: string;
    slug: string;
    date: string;
    venue: string | null;
  } | null;
}

interface ListResponse {
  tickets: ApiTicket[];
  total: number;
}

const statusColors: Record<TicketStatus, string> = {
  active: "border-neon-cyan/40 text-neon-cyan",
  used: "border-hairline text-muted-foreground",
  refunded: "border-destructive/40 text-destructive",
};

function TicketsPage() {
  const [tickets, setTickets] = useState<ApiTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    trpc.tickets.listMyTickets
      .query({})
      .then((data: ListResponse) => {
        if (cancelled) return;
        setTickets(data.tickets);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load tickets");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-4xl px-5 pt-10">
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Members area
        </div>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-tight">My tickets</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Present the QR at the entrance. One scan per ticket.
        </p>

        {/* Error state */}
        {error && !loading && (
          <div className="my-16 rounded-3xl border border-destructive/30 bg-destructive/5 p-12 text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-neon-magenta/10 text-2xl">
              ⚠️
            </div>
            <h3 className="font-display text-lg text-neon-magenta">Failed to load tickets</h3>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="mt-8 space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="grid grid-cols-[120px_1fr_auto] items-stretch overflow-hidden rounded-3xl border border-hairline bg-card"
              >
                <Skeleton className="h-full min-h-[88px] rounded-none" />
                <div className="space-y-3 p-5">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3 w-36" />
                </div>
                <div className="grid place-items-center border-l border-hairline px-5">
                  <Skeleton className="h-5 w-5 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Ticket list */}
        {!loading && !error && tickets.length > 0 && (
          <div className="mt-8 space-y-4">
            {tickets.map((t) => {
              const e = t.event;
              const d = e ? new Date(e.date) : null;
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
                      style={{
                        backgroundImage: "linear-gradient(135deg, #ff2bd6, #7a00ff, #00e7ff)",
                      }}
                    >
                      <div className="absolute inset-0 bg-background/30" />
                      <span className="relative">🎟️</span>
                    </div>
                    <div className="p-5">
                      <div className="mb-1 flex items-center gap-2">
                        <span className={`chip ${statusColors[t.status]}`}>{t.status}</span>
                        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                          {t.id.slice(0, 8)}
                        </span>
                      </div>
                      <div className="font-display text-lg font-bold">
                        {e?.title ?? "Unknown event"}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {d
                          ? `${d.toLocaleString("en", { weekday: "short", day: "2-digit", month: "short" })} · ${d.toLocaleString("en", { hour: "2-digit", minute: "2-digit", hour12: false })}`
                          : ""}
                        {e?.venue ? ` · ${e.venue}` : ""}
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
        )}

        {/* Empty state */}
        {!loading && !error && tickets.length === 0 && (
          <div className="my-16 rounded-3xl border border-dashed border-hairline p-12 text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-surface text-2xl">
              🎟️
            </div>
            <h3 className="font-display text-lg">No tickets yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse upcoming events to get started.
            </p>
            <Link
              to="/"
              className="mt-5 inline-block rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-background"
            >
              Browse events
            </Link>
          </div>
        )}

        <div className="mt-10 rounded-2xl border border-hairline bg-surface/60 p-5 text-xs text-muted-foreground">
          <div className="mb-1 flex items-center gap-2 text-foreground">
            <QrCode className="h-4 w-4 text-neon-cyan" /> Add to wallet (coming soon)
          </div>
          Apple Wallet & Google Wallet support is in progress.
        </div>
      </div>
      <MobileTabBar />
    </div>
  );
}
