import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { users } from "@/lib/mock-data";
import { Gift } from "lucide-react";

export const Route = createFileRoute("/admin/loyalty")({
  head: () => ({ meta: [{ title: "Loyalty — Admin" }] }),
  component: Loyalty,
});

function Loyalty() {
  return (
    <div>
      <AdminTopBar title="Loyalty" subtitle="Bonuses" />

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Bonuses issued", value: "187" },
          { label: "Redeemed", value: "112" },
          { label: "Top tier members", value: "24" },
        ].map((s) => (
          <div key={s.label} className="rounded-3xl border border-hairline bg-card p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{s.label}</div>
            <div className="mt-1 font-display text-3xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-hairline bg-card">
        <div className="flex items-center justify-between border-b border-hairline p-5">
          <h2 className="font-display text-lg font-bold">Members & check-ins</h2>
          <button className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background"><Gift className="h-3.5 w-3.5" /> Assign bonus</button>
        </div>
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Member</th>
              <th className="px-5 py-3">Check-ins</th>
              <th className="px-5 py-3">Tier</th>
              <th className="px-5 py-3">Active bonus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {users.map((u, i) => (
              <tr key={u.id} className="hover:bg-surface/40">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-neon-cyan to-neon-magenta text-xs font-bold text-background">{u.avatar}</div>
                    <span className="font-medium">{u.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3">{u.attended}</td>
                <td className="px-5 py-3">
                  <span className="chip border-neon-magenta/40 text-neon-magenta">{["Velvet","Obsidian","Onyx","Quartz","Pearl"][i]}</span>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{i % 2 === 0 ? "Free drink at bar" : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
