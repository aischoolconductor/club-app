import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { events, users } from "@/lib/mock-data";
import { Download } from "lucide-react";

export const Route = createFileRoute("/admin/sales")({
  head: () => ({ meta: [{ title: "Ticket sales — Admin" }] }),
  component: Sales,
});

function Sales() {
  const sample = events.slice(0, 6).flatMap((e, i) => [
    { evt: e, buyer: users[i % users.length], date: "2026-06-0" + ((i % 9) + 1), status: i % 5 === 0 ? "refunded" : i % 7 === 0 ? "used" : "active" as const },
    { evt: e, buyer: users[(i + 1) % users.length], date: "2026-06-1" + ((i % 9)), status: "active" as const },
  ]);

  return (
    <div>
      <AdminTopBar title="Ticket sales" subtitle="Revenue" action={
        <button className="inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-xs hover:border-neon-cyan">
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      } />

      <div className="grid gap-4 lg:grid-cols-3">
        <KPI label="This month" value="€18,420" delta="+24%" />
        <KPI label="Tickets" value="284" delta="+12%" />
        <KPI label="Avg order" value="€64.80" delta="−2%" />
      </div>

      <div className="mt-6 rounded-3xl border border-hairline bg-card p-6">
        <h2 className="mb-4 font-display text-lg font-bold">Weekly revenue</h2>
        <div className="flex h-48 items-end gap-3">
          {[34, 52, 28, 64, 80, 44, 96, 72, 88, 100, 76, 92].map((v, i) => (
            <div key={i} className="flex-1">
              <div className="rounded-t-lg bg-gradient-to-t from-neon-cyan via-neon-violet to-neon-magenta opacity-90" style={{ height: `${v}%` }} />
              <div className="mt-2 text-center text-[10px] text-muted-foreground">W{i + 1}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-hairline bg-card">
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
            {sample.map((s, i) => (
              <tr key={i} className="hover:bg-surface/40">
                <td className="px-5 py-3 font-medium">{s.evt.title}</td>
                <td className="px-5 py-3 text-muted-foreground">{s.buyer.name}</td>
                <td className="px-5 py-3 text-muted-foreground">{s.date}</td>
                <td className="px-5 py-3">€{s.evt.price}</td>
                <td className="px-5 py-3">
                  <span className={`chip ${
                    s.status === "active" ? "border-neon-cyan/40 text-neon-cyan" :
                    s.status === "used" ? "border-hairline" : "border-destructive/40 text-destructive"
                  }`}>{s.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
        <span className={`text-xs ${pos ? "text-neon-cyan" : "text-destructive"}`}>{delta}</span>
      </div>
    </div>
  );
}
