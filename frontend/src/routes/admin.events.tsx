import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { events } from "@/lib/mock-data";
import { Plus, Search } from "lucide-react";

export const Route = createFileRoute("/admin/events")({
  head: () => ({ meta: [{ title: "Events — Admin" }] }),
  component: AdminEvents,
});

function AdminEvents() {
  return (
    <div>
      <AdminTopBar
        title="Events"
        subtitle="Manage"
        action={
          <Link to="/admin/events/new" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background neon-glow">
            <Plus className="h-3.5 w-3.5" /> Create event
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 rounded-full border border-hairline bg-surface/60 px-3 py-2 text-xs text-muted-foreground">
          <Search className="h-3.5 w-3.5" />
          <input placeholder="Search events…" className="w-48 bg-transparent outline-none" />
        </div>
        {["All", "Published", "Draft", "Cancelled"].map((s, i) => (
          <button key={s} className={`rounded-full border px-3 py-1.5 text-xs ${i === 0 ? "border-transparent bg-gradient-to-r from-neon-cyan to-neon-magenta text-background" : "border-hairline text-muted-foreground"}`}>{s}</button>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-hairline bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Event</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Sold</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {events.map((e) => {
              const filled = Math.round((e.sold / e.capacity) * 100);
              return (
                <tr key={e.id} className="hover:bg-surface/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-base" style={{ backgroundImage: e.posterGradient }}>{e.emoji}</div>
                      <div>
                        <div className="font-medium">{e.title}</div>
                        <div className="text-xs text-muted-foreground">{e.location}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{new Date(e.date).toLocaleDateString()}</td>
                  <td className="px-5 py-3 font-medium">{e.price === 0 ? "Free" : `€${e.price}`}</td>
                  <td className="px-5 py-3">
                    <span className={`chip ${e.status === "published" ? "border-neon-cyan/40 text-neon-cyan" : e.status === "draft" ? "border-hairline" : "border-destructive/40 text-destructive"}`}>{e.status}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-2">
                        <div className="h-full bg-gradient-to-r from-neon-cyan to-neon-magenta" style={{ width: `${filled}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{e.sold}/{e.capacity}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link to="/admin/events/$id" params={{ id: e.id }} className="text-xs text-neon-cyan hover:underline">Edit</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
