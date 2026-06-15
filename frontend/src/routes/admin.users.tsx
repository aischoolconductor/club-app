import { useState, useEffect, useCallback } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { trpc } from "@/lib/trpc-client";
import { Search, Ban, CheckCircle } from "lucide-react";

export const Route = createFileRoute("/admin/users")({
  head: () => ({ meta: [{ title: "Users — Admin" }] }),
  component: UsersPage,
});

interface UserRow {
  id: string;
  name: string | null;
  email: string;
  avatar_url: string | null;
  role: string;
  banned_at: string | null;
  created_at: string;
  attended: number;
}

function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banConfirm, setBanConfirm] = useState<string | null>(null);
  const [banning, setBanning] = useState(false);
  const LIMIT = 20;

  const fetchUsers = useCallback(async (q: string, off: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await trpc.dashboard.listUsers.query({
        search: q || undefined,
        limit: LIMIT,
        offset: off,
      });
      setUsers(result.users as UserRow[]);
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers(search, offset);
  }, [search, offset, fetchUsers]);

  const handleBan = async (userId: string) => {
    setBanning(true);
    try {
      const result = await trpc.dashboard.banUser.mutate({ userId });
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, banned_at: result.banned ? new Date().toISOString() : null }
            : u,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to ban user");
    } finally {
      setBanning(false);
      setBanConfirm(null);
    }
  };

  const getInitials = (name: string | null) => {
    if (!name) return "??";
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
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
        title="Members"
        subtitle="Directory"
        action={
          <div className="flex items-center gap-2 rounded-full border border-hairline bg-surface/60 px-3 py-2 text-xs text-muted-foreground">
            <Search className="h-3.5 w-3.5" />
            <input
              placeholder="Search members…"
              className="w-48 bg-transparent outline-none"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setOffset(0);
              }}
            />
          </div>
        }
      />

      {error && (
        <div className="mb-4 rounded-2xl border border-destructive/30 bg-card p-4 text-sm text-destructive">
          {error}
          <button
            onClick={() => fetchUsers(search, offset)}
            className="ml-3 text-xs text-neon-cyan hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-hairline bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Member</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Joined</th>
              <th className="px-5 py-3">Attended</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 w-16" />
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {loading && users.length === 0
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 animate-pulse rounded-full bg-surface-2" />
                        <div className="h-4 w-28 animate-pulse rounded bg-surface-2" />
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="h-4 w-40 animate-pulse rounded bg-surface-2" />
                    </td>
                    <td className="px-5 py-3">
                      <div className="h-4 w-24 animate-pulse rounded bg-surface-2" />
                    </td>
                    <td className="px-5 py-3">
                      <div className="h-4 w-10 animate-pulse rounded bg-surface-2" />
                    </td>
                    <td className="px-5 py-3">
                      <div className="h-5 w-14 animate-pulse rounded-full bg-surface-2" />
                    </td>
                    <td className="px-5 py-3" />
                  </tr>
                ))
              : users.map((u) => {
                  const isBanned = u.banned_at !== null;
                  return (
                    <tr key={u.id} className="hover:bg-surface/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-neon-cyan to-neon-magenta text-xs font-bold text-background">
                            {getInitials(u.name)}
                          </div>
                          <span className="font-medium">{u.name ?? "Unnamed"}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {u.created_at ? formatDate(u.created_at) : "—"}
                      </td>
                      <td className="px-5 py-3">{u.attended}</td>
                      <td className="px-5 py-3">
                        {isBanned ? (
                          <span className="chip border-destructive/40 text-destructive">
                            banned
                          </span>
                        ) : (
                          <span className="chip border-neon-cyan/40 text-neon-cyan">active</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {banConfirm === u.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleBan(u.id)}
                              disabled={banning}
                              className="rounded-lg bg-destructive/20 px-2.5 py-1 text-[11px] font-medium text-destructive hover:bg-destructive/30 disabled:opacity-50"
                            >
                              {banning ? "…" : "Confirm"}
                            </button>
                            <button
                              onClick={() => setBanConfirm(null)}
                              className="rounded-lg px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setBanConfirm(u.id)}
                            className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            title={isBanned ? "Unban" : "Ban"}
                          >
                            {isBanned ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              <Ban className="h-4 w-4" />
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>

        {!loading && users.length === 0 && (
          <div className="px-5 py-10 text-center text-sm text-muted-foreground">
            No members found
          </div>
        )}
      </div>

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
  );
}
