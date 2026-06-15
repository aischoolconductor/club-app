import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc-client";
import { ArrowLeft, Wallet } from "lucide-react";

export const Route = createFileRoute("/tickets/$id")({
  head: () => ({ meta: [{ title: "Ticket — VELVET/NOIR" }] }),
  component: TicketDetail,
});

interface ApiTicket {
  id: string;
  event_id: string;
  qr_code: string;
  status: "active" | "used" | "refunded";
  purchased_at: string;
  ticket_type_id: string | null;
  event: {
    id: string;
    title: string;
    slug: string;
    date: string;
    venue: string | null;
    poster_gradient: string | null;
    poster_url: string | null;
  } | null;
}

/** Pseudo-QR built from a deterministic 25x25 grid. */
function Qr({ seed }: { seed: string }) {
  const size = 25;
  const cells: boolean[] = [];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  for (let i = 0; i < size * size; i++) {
    h = (h * 1664525 + 1013904223) >>> 0;
    cells.push((h & 1) === 1);
  }
  const finders = [
    [0, 0],
    [0, size - 7],
    [size - 7, 0],
  ];
  return (
    <div
      className="grid aspect-square w-full overflow-hidden rounded-2xl bg-white p-3"
      style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
    >
      {cells.map((on, i) => {
        const r = Math.floor(i / size);
        const c = i % size;
        const inFinder = finders.some(([fr, fc]) => r >= fr && r < fr + 7 && c >= fc && c < fc + 7);
        const finderOn = finders.some(([fr, fc]) => {
          const lr = r - fr;
          const lc = c - fc;
          if (lr < 0 || lc < 0 || lr > 6 || lc > 6) return false;
          if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
          if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
          return false;
        });
        const black = inFinder ? finderOn : on;
        return <div key={i} className={black ? "bg-black" : "bg-white"} />;
      })}
    </div>
  );
}

function TicketDetail() {
  const { id } = Route.useParams();
  const [ticket, setTicket] = useState<ApiTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRefund, setShowRefund] = useState(false);
  const [refunding, setRefunding] = useState(false);
  const [refundError, setRefundError] = useState<string | null>(null);
  const [refundDone, setRefundDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    trpc.tickets.getTicket
      .query({ ticketId: id })
      .then((data: ApiTicket) => {
        if (cancelled) return;
        setTicket(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load ticket");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleRefund = async () => {
    setRefunding(true);
    setRefundError(null);
    try {
      await trpc.tickets.requestRefund.mutate({ ticketId: id });
      setRefundDone(true);
      setShowRefund(false);
      setTicket((prev) => (prev ? { ...prev, status: "refunded" } : prev));
    } catch (err: unknown) {
      setRefundError(err instanceof Error ? err.message : "Refund request failed");
    } finally {
      setRefunding(false);
    }
  };

  const statusColors: Record<string, string> = {
    active: "border-neon-cyan/40 text-neon-cyan",
    used: "border-hairline text-muted-foreground",
    refunded: "border-destructive/40 text-destructive",
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen pb-24 md:pb-0">
        <ClubHeader />
        <div className="mx-auto max-w-md px-5 pt-8">
          <Skeleton className="mb-6 h-4 w-20" />
          <div className="overflow-hidden rounded-3xl border border-hairline bg-card">
            <Skeleton className="h-32 w-full rounded-none" />
            <div className="-mt-6 space-y-3 px-6">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-7 w-56" />
              <Skeleton className="h-4 w-44" />
            </div>
            <div className="p-6">
              <Skeleton className="aspect-square w-full rounded-2xl" />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
              </div>
            </div>
            <div className="border-t border-dashed border-hairline p-4">
              <Skeleton className="h-8 w-full rounded-full" />
            </div>
          </div>
        </div>
        <MobileTabBar />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen pb-24 md:pb-0">
        <ClubHeader />
        <div className="grid min-h-[60vh] place-items-center">
          <div className="text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-neon-magenta/10 text-2xl">
              ⚠️
            </div>
            <h1 className="font-display text-2xl text-neon-magenta">Failed to load ticket</h1>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            <Link to="/tickets" className="mt-4 inline-block text-neon-cyan">
              ← Back to tickets
            </Link>
          </div>
        </div>
        <MobileTabBar />
      </div>
    );
  }

  // Not found
  if (!ticket) {
    return (
      <div className="min-h-screen pb-24 md:pb-0">
        <ClubHeader />
        <div className="grid min-h-[60vh] place-items-center">
          <div className="text-center">
            <h1 className="font-display text-3xl">Ticket not found</h1>
            <Link to="/tickets" className="mt-4 inline-block text-neon-cyan">
              ← Back to tickets
            </Link>
          </div>
        </div>
        <MobileTabBar />
      </div>
    );
  }

  const e = ticket.event;
  const d = e ? new Date(e.date) : null;
  const isPast = d ? d < new Date() : false;
  const canRefund = ticket.status === "active" && !isPast && !refundDone;
  const gradient = e?.poster_gradient ?? "linear-gradient(135deg, #ff2bd6, #7a00ff, #00e7ff)";

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-md px-5 pt-8">
        <Link
          to="/tickets"
          className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Tickets
        </Link>

        <div className="overflow-hidden rounded-3xl border border-hairline bg-card neon-glow">
          <div className="relative h-32" style={{ backgroundImage: gradient }}>
            <div className="absolute inset-0 scanlines" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-card" />
          </div>

          <div className="-mt-6 px-6">
            <div className={`chip mb-2 ${statusColors[ticket.status]}`}>{ticket.status}</div>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              {e?.title ?? "Unknown event"}
            </h1>
            <div className="mt-1 text-xs text-muted-foreground">
              {d
                ? `${d.toLocaleString("en", { weekday: "long", day: "numeric", month: "long" })} · ${d.toLocaleString("en", { hour: "2-digit", minute: "2-digit", hour12: false })}`
                : "Date TBA"}
            </div>
          </div>

          <div className="p-6">
            <Qr seed={ticket.qr_code} />
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <Cell label="Ticket ID" value={ticket.id.slice(0, 8)} />
              <Cell label="Status" value={ticket.status} />
              <Cell label="Venue" value={e?.venue ?? "TBA"} />
              <Cell
                label="Purchased"
                value={
                  ticket.purchased_at ? new Date(ticket.purchased_at).toLocaleDateString() : "—"
                }
              />
            </div>
          </div>

          <div className="border-t border-dashed border-hairline" />
          <div className="flex items-center justify-between p-4 text-xs">
            <button className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <Wallet className="h-4 w-4" /> Add to wallet
            </button>
            {canRefund && (
              <button
                onClick={() => setShowRefund(true)}
                className="rounded-full border border-hairline px-3 py-1.5 text-muted-foreground hover:border-destructive hover:text-destructive"
              >
                Request refund
              </button>
            )}
            {refundDone && <span className="text-xs text-muted-foreground">Refunded</span>}
          </div>
        </div>
      </div>

      {/* Refund confirmation dialog */}
      {showRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-sm rounded-3xl border border-hairline bg-card p-6 neon-glow">
            <h2 className="font-display text-xl font-bold">Confirm refund</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to request a refund for this ticket? This action cannot be
              undone.
            </p>
            {refundError && <p className="mt-3 text-sm text-destructive">{refundError}</p>}
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowRefund(false);
                  setRefundError(null);
                }}
                disabled={refunding}
                className="flex-1 rounded-full border border-hairline py-2.5 text-sm text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleRefund}
                disabled={refunding}
                className="flex-1 rounded-full bg-destructive py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {refunding ? "Processing…" : "Yes, refund"}
              </button>
            </div>
          </div>
        </div>
      )}

      <MobileTabBar />
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-hairline bg-surface/60 p-3">
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-0.5 truncate font-medium text-foreground">{value}</div>
    </div>
  );
}
