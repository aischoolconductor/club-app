import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { users } from "@/lib/mock-data";
import { Search } from "lucide-react";

export const Route = createFileRoute("/admin/users")({
  head: () => ({ meta: [{ title: "Users — Admin" }] }),
  component: UsersPage,
});

function UsersPage() {
  return (
    <div>
      <AdminTopBar title="Members" subtitle="Directory" action={
        <div className="flex items-center gap-2 rounded-full border border-hairline bg-surface/60 px-3 py-2 text-xs text-muted-foreground">
          <Search className="h-3.5 w-3.5" />
          <input placeholder="Search members…" className="w-48 bg-transparent outline-none" />
        </div>
      } />

      <div className="overflow-hidden rounded-3xl border border-hairline bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Member</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Joined</th>
              <th className="px-5 py-3">Attended</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-surface/40">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-neon-cyan to-neon-magenta text-xs font-bold text-background">{u.avatar}</div>
                    <span className="font-medium">{u.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{u.email}</td>
                <td className="px-5 py-3 text-muted-foreground">{u.joinedAt}</td>
                <td className="px-5 py-3">{u.attended}</td>
                <td className="px-5 py-3">
                  <span className={`chip ${u.status === "active" ? "border-neon-cyan/40 text-neon-cyan" : "border-destructive/40 text-destructive"}`}>{u.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
