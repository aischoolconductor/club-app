import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { menu } from "@/lib/mock-data";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/admin/menu")({
  head: () => ({ meta: [{ title: "Menu — Admin" }] }),
  component: AdminMenu,
});

function AdminMenu() {
  return (
    <div>
      <AdminTopBar title="House menu" subtitle="Bar & kitchen" action={
        <button className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background"><Plus className="h-3.5 w-3.5" /> Add item</button>
      } />
      <div className="space-y-6">
        {menu.map((sec) => (
          <div key={sec.category} className="overflow-hidden rounded-3xl border border-hairline bg-card">
            <div className="flex items-center justify-between border-b border-hairline px-5 py-3">
              <h2 className="font-display text-lg font-bold">{sec.category}</h2>
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{sec.items.length} items</span>
            </div>
            <div className="divide-y divide-hairline">
              {sec.items.map((it) => (
                <div key={it.name} className="flex items-center justify-between px-5 py-3 text-sm">
                  <div>
                    <div className="font-medium">{it.name}</div>
                    <div className="text-xs text-muted-foreground">{it.description}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-display font-bold text-neon-cyan">€{it.price}</span>
                    <button className="rounded-full border border-hairline px-3 py-1 text-xs hover:border-neon-cyan">Edit</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
