import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { trpc } from "@/lib/trpc-client";
import { Plus, KeyRound, CalendarDays, Users2, Ticket, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Dashboard — Admin" }] }),
  component: Dashboard,
});

function Dashboard() {
  const [stats, setStats] = useState<{
    totalEvents: number;
    activeEvents: number;
    ticketsSold: number;
    totalMembers: number;
    revenue: number;
  } | null>(null);
  const [timeline, setTimeline] = useState<{ week: string; revenue: number; tickets: number }[]>(
    [],
  );
  const [categories, setCategories] = useState<
    { category: string; percentage: number; count: number }[]
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [s, t, c] = await Promise.all([
          trpc.dashboard.getStats.query(),
          trpc.dashboard.getRevenueTimeline.query({ weeks: 12 }),
          trpc.dashboard.getSalesByCategory.query(),
        ]);
        setStats(s);
        setTimeline(t);
        setCategories(c);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (error) {
    return (
      <div>
        <AdminTopBar subtitle="Overview" title="Tonight at the club" />
        <div className="rounded-3xl border border-destructive/30 bg-card p-10 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 text-xs text-neon-cyan hover:underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const categoryGradients: Record<string, string> = {
    Music: "from-neon-cyan to-neon-violet",
    Party: "from-neon-magenta to-neon-violet",
    Food: "from-neon-lime to-neon-cyan",
    Art: "from-neon-violet to-neon-magenta",
    Talk: "from-neon-cyan to-neon-magenta",
  };
  const defaultGradients = [
    "from-neon-cyan to-neon-violet",
    "from-neon-magenta to-neon-violet",
    "from-neon-lime to-neon-cyan",
    "from-neon-violet to-neon-magenta",
    "from-neon-cyan to-neon-magenta",
  ];

  return (
    <div>
      <AdminTopBar
        subtitle="Overview"
        title="Tonight at the club"
        action={
          <div className="flex gap-2">
            <Link
              to="/admin/invite-codes"
              className="inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-xs font-medium hover:border-neon-cyan"
            >
              <KeyRound className="h-3.5 w-3.5" /> Generate codes
            </Link>
            <Link
              to="/admin/events/new"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background neon-glow"
            >
              <Plus className="h-3.5 w-3.5" /> Create event
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={CalendarDays}
          label="Total events"
          value={loading ? null : String(stats?.totalEvents ?? 0)}
          delta="all time"
        />
        <StatCard
          icon={TrendingUp}
          label="Active events"
          value={loading ? null : String(stats?.activeEvents ?? 0)}
          delta="published"
        />
        <StatCard
          icon={Ticket}
          label="Tickets sold"
          value={loading ? null : (stats?.ticketsSold ?? 0).toLocaleString()}
          delta="all time"
          highlight
        />
        <StatCard
          icon={Users2}
          label="Members"
          value={loading ? null : String(stats?.totalMembers ?? 0)}
          delta="total"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-hairline bg-card p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Revenue · last 12 weeks</h2>
            <span className="font-display text-2xl font-bold text-neon-cyan">
              €{(stats?.revenue ?? 0).toLocaleString()}
            </span>
          </div>
          {loading ? (
            <div className="h-40 animate-pulse rounded-xl bg-surface-2" />
          ) : (
            <Sparkline data={timeline} />
          )}
        </div>
        <div className="rounded-3xl border border-hairline bg-card p-6">
          <h2 className="mb-4 font-display text-lg font-bold">Sales by category</h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-8 animate-pulse rounded-lg bg-surface-2" />
              ))}
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              {categories.length === 0 && (
                <p className="text-xs text-muted-foreground">No sales data yet</p>
              )}
              {categories.map((c, i) => {
                const grad =
                  categoryGradients[c.category] ?? defaultGradients[i % defaultGradients.length];
                return (
                  <div key={c.category}>
                    <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                      <span>{c.category}</span>
                      <span>{c.percentage}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className={`h-full bg-gradient-to-r ${grad}`}
                        style={{ width: `${c.percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 rounded-3xl border border-hairline bg-card">
        <div className="flex items-center justify-between border-b border-hairline p-6">
          <h2 className="font-display text-lg font-bold">Upcoming events</h2>
          <Link to="/admin/events" className="text-xs text-neon-cyan hover:underline">
            Manage all →
          </Link>
        </div>
        <UpcomingEvents />
      </div>
    </div>
  );
}

function UpcomingEvents() {
  const [events, setEvents] = useState<
    {
      id: string;
      title: string;
      date: string;
      venue: string;
      capacity: number;
      sold: number;
      poster_gradient?: string;
      poster_url?: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    trpc.events.listAll
      .query({ limit: 5, offset: 0 })
      .then((rows: unknown) => {
        const upcoming = (Array.isArray(rows) ? rows : []).filter(
          (e: { date: string }) => new Date(e.date) > new Date(),
        );
        setEvents(upcoming as typeof events);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="divide-y divide-hairline">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="grid grid-cols-[40px_1fr_auto_120px] items-center gap-4 px-6 py-4"
          >
            <div className="h-10 w-10 animate-pulse rounded-lg bg-surface-2" />
            <div className="space-y-1.5">
              <div className="h-4 w-48 animate-pulse rounded bg-surface-2" />
              <div className="h-3 w-32 animate-pulse rounded bg-surface-2" />
            </div>
            <div className="h-4 w-16 animate-pulse rounded bg-surface-2" />
            <div className="h-1.5 animate-pulse rounded-full bg-surface-2" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="divide-y divide-hairline">
      {events.map((e) => {
        const d = new Date(e.date);
        const filled = e.capacity > 0 ? Math.round(((e.sold ?? 0) / e.capacity) * 100) : 0;
        const initials = e.title
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();
        return (
          <div
            key={e.id}
            className="grid grid-cols-[40px_1fr_auto_120px] items-center gap-4 px-6 py-4 text-sm"
          >
            <div
              className="grid h-10 w-10 place-items-center rounded-lg text-lg font-bold text-background"
              style={{
                backgroundImage:
                  e.poster_gradient ??
                  "linear-gradient(135deg, oklch(0.84 0.18 195), oklch(0.7 0.27 332))",
              }}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <div className="truncate font-medium">{e.title}</div>
              <div className="text-xs text-muted-foreground">
                {d.toLocaleDateString()} · {e.venue ?? "TBD"}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground">Sold</div>
              <div className="font-medium">
                {e.sold}/{e.capacity}
              </div>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full bg-gradient-to-r from-neon-cyan to-neon-magenta"
                style={{ width: `${filled}%` }}
              />
            </div>
          </div>
        );
      })}
      {events.length === 0 && (
        <div className="px-6 py-8 text-center text-sm text-muted-foreground">
          No upcoming events
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  highlight,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string | null;
  delta: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-3xl border p-5 ${highlight ? "neon-border neon-glow" : "border-hairline bg-card"}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-surface-2">
          <Icon className="h-4 w-4 text-neon-cyan" />
        </div>
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          {delta}
        </span>
      </div>
      {value === null ? (
        <div className="h-9 w-24 animate-pulse rounded-lg bg-surface-2" />
      ) : (
        <div className="font-display text-3xl font-bold">{value}</div>
      )}
      <div className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

function Sparkline({ data }: { data: { week: string; revenue: number; tickets: number }[] }) {
  const points = data.map((d) => d.revenue);
  if (points.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-xs text-muted-foreground">
        No data
      </div>
    );
  }
  const max = Math.max(...points, 1);
  const w = 600,
    h = 160;
  const step = w / Math.max(points.length - 1, 1);
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${i * step} ${h - (p / max) * (h - 10) - 5}`)
    .join(" ");
  const area = `${path} L ${w} ${h} L 0 ${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-40 w-full">
      <defs>
        <linearGradient id="g" x1="0" x2="1">
          <stop offset="0%" stopColor="oklch(0.84 0.18 195)" />
          <stop offset="100%" stopColor="oklch(0.7 0.27 332)" />
        </linearGradient>
        <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.84 0.18 195 / 0.35)" />
          <stop offset="100%" stopColor="oklch(0.7 0.27 332 / 0)" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#ga)" />
      <path
        d={path}
        fill="none"
        stroke="url(#g)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((p, i) => (
        <circle
          key={i}
          cx={i * step}
          cy={h - (p / max) * (h - 10) - 5}
          r="3"
          fill="oklch(0.84 0.18 195)"
        />
      ))}
    </svg>
  );
}
