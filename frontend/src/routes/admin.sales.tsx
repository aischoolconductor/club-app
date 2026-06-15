import { useState, useEffect, useCallback } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { trpc } from "@/lib/trpc-client";
import { Download } from "lucide-react";

export const Route = createFileRoute("/admin/sales")({
  head: () => ({ meta: [{ title: "Ticket sales — Admin" }] }),
  component: Sales,
});

interface SaleRow {
  orderId: string;
  eventTitle: string;
  eventId: string;
  buyerName: string;
  buyerEmail: string;
  date: string;
  total: string;
  status: string;
  quantity: number;
}

function Sales() {
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [eventFilter, setEventFilter] = useState<string>("");
  const [events, setEvents] = useState<{ id: string; title: string }[]>([]);
  const [summary, setSummary] = useState({ totalRevenue: 0, totalTickets: 0 });
  const LIMIT = 20;

  useEffect(() => {
    trpc.events.listAll
      .query({ limit: 100, offset: 0 })
      .then((rows: unknown) => {
        if (Array.isArray(rows)) {
          setEvents(rows.map((e: { id: string; title: string }) => ({ id: e.id, title: e.title })));
        }
      })
      .catch(() => {});
  }, []);

  const fetchSales = useCallback(async (eventId: string, off: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await trpc.dashboard.listSales.query({
        limit: LIMIT,
        offset: off,
        eventId: eventId || undefined,
      });
      const s = result.sales as SaleRow[];
      setSales(s);
      setTotal(result.total);
      const revenue = s.reduce((sum, r) => sum + parseFloat(r.total || "0"), 0);
      const tickets = s.reduce((sum, r) => sum + (r.quantity || 1), 0);
      setSummary({ totalRevenue: revenue, totalTickets: tickets });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sales");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSales(eventFilter, offset);
  }, [eventFilter, offset, fetchSales]);

  const exportCsv = () => {
    const header = ["Event", "Buyer", "Email", "Date", "Total", "Status"];
    const rows = sales.map((s) => [
      s.eventTitle,
      s.buyerName,
      s.buyerEmail,
      new Date(s.date).toLocaleDateString(),
      `€${parseFloat(s.total || "0").toFixed(2)}`,
      s.status,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (d: string) => {
    return new Date(d).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div>
      <AdminTopBar
        title="Ticket sales"
        subtitle="Revenue"
        action={
          <button
            onClick={exportCsv}
            disabled={sales.length === 0}
            className="inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-xs hover:border-neon-cyan disabled:opacity-30"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        }
      />

      {error && (
        <div className="mb-4 rounded-2xl border border-destructive/30 bg-card p-4 text-sm text-destructive">
          {error}
          <button
            onClick={() => fetchSales(eventFilter, offset)}
            className="ml-3 text-xs text-neon-cyan hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {loading && sales.length === 0 ? (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-3xl border border-hairline bg-card p-6">
                <div className="h-3 w-20 animate-pulse rounded bg-surface-2" />
                <div className="mt-1 h-9 w-28 animate-pulse rounded bg-surface-2" />
              </div>
            ))}
          </>
        ) : (
          <>
            <KPI label="Total revenue" value={`€${summary.totalRevenue.toFixed(2)}`} delta="" />
            <KPI label="Tickets" value={String(summary.totalTickets)} delta="" />
            <KPI
              label="Avg order"
              value={`€${summary.totalTickets > 0 ? (summary.totalRevenue / sales.length).toFixed(2) : "0.00"}`}
              delta=""
            />
          </>
        )}
      </div>

      <div className="mt-6 rounded-3xl border border-hairline bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Transactions</h2>
          {events.length > 0 && (
            <select
              value={eventFilter}
              onChange={(e) => {
                setEventFilter(e.target.value);
                setOffset(0);
              }}
              className="rounded-full border border-hairline bg-surface/60 px-3 py-1.5 text-xs text-muted-foreground outline-none focus:border-neon-cyan"
            >
              <option value="">All events</option>
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-hairline">
          <table className="w-full text-sm">
            <thead className="border-b border-hairline text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              <tr>
                <th className="px-5 py-3">Event</th>
                <th className="px-5 py-3">Buyer</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {loading && sales.length === 0
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-5 py-3">
                        <div className="h-4 w-40 animate-pulse rounded bg-surface-2" />
                      </td>
                      <td className="px-5 py-3">
                        <div className="h-4 w-28 animate-pulse rounded bg-surface-2" />
                      </td>
                      <td className="px-5 py-3">
                        <div className="h-4 w-24 animate-pulse rounded bg-surface-2" />
                      </td>
                      <td className="px-5 py-3">
                        <div className="h-4 w-16 animate-pulse rounded bg-surface-2" />
                      </td>
                      <td className="px-5 py-3">
                        <div className="h-5 w-14 animate-pulse rounded-full bg-surface-2" />
                      </td>
                    </tr>
                  ))
                : sales.map((s) => (
                    <tr key={s.orderId} className="hover:bg-surface/40">
                      <td className="px-5 py-3 font-medium">{s.eventTitle}</td>
                      <td className="px-5 py-3 text-muted-foreground">{s.buyerName}</td>
                      <td className="px-5 py-3 text-muted-foreground">{formatDate(s.date)}</td>
                      <td className="px-5 py-3">€{parseFloat(s.total || "0").toFixed(2)}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`chip ${
                            s.status === "paid"
                              ? "border-neon-cyan/40 text-neon-cyan"
                              : s.status === "refunded"
                                ? "border-destructive/40 text-destructive"
                                : "border-hairline"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {!loading && sales.length === 0 && (
          <div className="py-10 text-center text-sm text-muted-foreground">No sales found</div>
        )}

        {total > LIMIT && (
          <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Showing {offset + 1}–{Math.min(offset + LIMIT, total)} of {total}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setOffset(Math.max(0, offset - LIMIT))}
                disabled={offset === 0}
                className="rounded-full border border-hairline px-3 py-1.5 hover:border-neon-cyan disabled:opacity-30"
              >
                Previous
              </button>
              <button
                onClick={() => setOffset(offset + LIMIT)}
                disabled={offset + LIMIT >= total}
                className="rounded-full border border-hairline px-3 py-1.5 hover:border-neon-cyan disabled:opacity-30"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function KPI({ label, value, delta }: { label: string; value: string; delta: string }) {
  const pos = delta.startsWith("+");
  return (
    <div className="rounded-3xl border border-hairline bg-card p-6">
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="font-display text-3xl font-bold">{value}</span>
        {delta && (
          <span className={`text-xs ${pos ? "text-neon-cyan" : "text-destructive"}`}>{delta}</span>
        )}
      </div>
    </div>
  );
}
