import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { tickets, events } from "@/lib/mock-data";
import { ArrowLeft, Wallet } from "lucide-react";

export const Route = createFileRoute("/tickets/$id")({
  loader: ({ params }) => {
    const t = tickets.find((x) => x.id === params.id);
    if (!t) throw notFound();
    return t;
  },
  head: () => ({ meta: [{ title: "Ticket — VELVET/NOIR" }] }),
  notFoundComponent: () => <div className="grid min-h-screen place-items-center">Ticket not found</div>,
  component: TicketDetail,
});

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
  // finder squares corners
  const finders = [[0, 0], [0, size - 7], [size - 7, 0]];
  return (
    <div className="grid aspect-square w-full overflow-hidden rounded-2xl bg-white p-3" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
      {cells.map((on, i) => {
        const r = Math.floor(i / size), c = i % size;
        const inFinder = finders.some(([fr, fc]) => r >= fr && r < fr + 7 && c >= fc && c < fc + 7);
        const finderOn = finders.some(([fr, fc]) => {
          const lr = r - fr, lc = c - fc;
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
  const t = Route.useLoaderData();
  const e = events.find((x) => x.id === t.eventId)!;
  const d = new Date(e.date);
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-md px-5 pt-8">
        <Link to="/tickets" className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3 w-3" /> Tickets
        </Link>

        <div className="overflow-hidden rounded-3xl border border-hairline bg-card neon-glow">
          <div className="relative h-32" style={{ backgroundImage: e.posterGradient }}>
            <div className="absolute inset-0 scanlines" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-card" />
            <div className="absolute right-4 top-4 text-3xl">{e.emoji}</div>
          </div>

          <div className="-mt-6 px-6">
            <div className="chip mb-2 border-neon-cyan/40 text-neon-cyan">{t.status}</div>
            <h1 className="font-display text-2xl font-bold tracking-tight">{e.title}</h1>
            <div className="mt-1 text-xs text-muted-foreground">
              {d.toLocaleString("en", { weekday: "long", day: "numeric", month: "long" })} · {d.toLocaleString("en", { hour: "2-digit", minute: "2-digit", hour12: false })}
            </div>
          </div>

          <div className="p-6">
            <Qr seed={t.qr} />
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <Cell label="Ticket ID" value={t.id} />
              <Cell label="Seat" value={t.seat ?? "GA"} />
              <Cell label="Venue" value={e.location} />
              <Cell label="Purchased" value={new Date(t.purchasedAt).toLocaleDateString()} />
            </div>
          </div>

          <div className="border-t border-dashed border-hairline" />
          <div className="flex items-center justify-between p-4 text-xs">
            <button className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <Wallet className="h-4 w-4" /> Add to wallet
            </button>
            {t.status === "active" && (
              <button className="rounded-full border border-hairline px-3 py-1.5 text-muted-foreground hover:border-destructive hover:text-destructive">
                Request refund
              </button>
            )}
          </div>
        </div>
      </div>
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
