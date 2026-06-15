import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { inviteCodes } from "@/lib/mock-data";
import { Copy, Plus, X } from "lucide-react";

export const Route = createFileRoute("/admin/invite-codes")({
  head: () => ({ meta: [{ title: "Invite codes — Admin" }] }),
  component: InviteCodes,
});

function InviteCodes() {
  return (
    <div>
      <AdminTopBar
        title="Invite codes"
        subtitle="Access"
        action={
          <button className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background neon-glow">
            <Plus className="h-3.5 w-3.5" /> Generate codes
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Mini label="Codes active" value="3" />
        <Mini label="Members invited" value="130" />
        <Mini label="Conversion" value="87%" />
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-hairline bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Code</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Uses</th>
              <th className="px-5 py-3">Expires</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {inviteCodes.map((c) => (
              <tr key={c.code} className="hover:bg-surface/40">
                <td className="px-5 py-3 font-mono text-sm tracking-[0.1em] text-neon-cyan">{c.code}</td>
                <td className="px-5 py-3 capitalize text-muted-foreground">{c.type}</td>
                <td className="px-5 py-3">{c.used}/{c.total}</td>
                <td className="px-5 py-3 text-muted-foreground">{c.expiry}</td>
                <td className="px-5 py-3">
                  <span className={`chip ${
                    c.status === "active" ? "border-neon-cyan/40 text-neon-cyan" :
                    c.status === "exhausted" ? "border-hairline" : "border-destructive/40 text-destructive"
                  }`}>{c.status}</span>
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <button className="rounded-full border border-hairline p-1.5 hover:border-neon-cyan"><Copy className="h-3.5 w-3.5" /></button>
                    <button className="rounded-full border border-hairline p-1.5 hover:border-destructive"><X className="h-3.5 w-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-hairline bg-card p-5">
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-3xl font-bold">{value}</div>
    </div>
  );
}
