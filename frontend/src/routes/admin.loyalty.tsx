import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { trpc } from "@/lib/trpc-client";
import { Gift, X, ChevronDown, ChevronUp, Loader2 } from "lucide-react";

type UserVisit = {
  id: string;
  name: string | null;
  email: string;
  avatar_url: string | null;
  role: string;
  visit_count: number;
};

type Bonus = {
  id: string;
  type: string;
  description: string | null;
  value: string;
  expires_at: string | null;
  is_redeemed: boolean;
  redeemed_at: string | null;
  created_at: string;
  user_id: string;
};

export const Route = createFileRoute("/admin/loyalty")({
  head: () => ({ meta: [{ title: "Loyalty — Admin" }] }),
  component: Loyalty,
});

const bonusTypeOptions = [
  { value: "free_ticket", label: "Free Ticket" },
  { value: "bar_discount", label: "Bar Discount" },
  { value: "guest_pass", label: "Guest Pass" },
  { value: "other", label: "Other" },
] as const;

const bonusLabel: Record<string, string> = {
  free_ticket: "Free Ticket",
  bar_discount: "Bar Discount",
  guest_pass: "Guest Pass",
  other: "Bonus",
};

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function Loyalty() {
  const [users, setUsers] = useState<UserVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserVisit | null>(null);
  const [assignForm, setAssignForm] = useState({
    type: "free_ticket" as string,
    description: "",
    value: "",
    expires_at: "",
  });
  const [saving, setSaving] = useState(false);
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [bonusHistory, setBonusHistory] = useState<Bonus[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    trpc.loyalty.listUsersWithVisits
      .query()
      .then((data: UserVisit[]) => setUsers(data))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openAssignModal = (u: UserVisit) => {
    setSelectedUser(u);
    setAssignForm({ type: "free_ticket", description: "", value: "", expires_at: "" });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  const handleAssign = async () => {
    if (!selectedUser || !assignForm.value) return;
    setSaving(true);
    try {
      await trpc.loyalty.assignBonus.mutate({
        userId: selectedUser.id,
        type: assignForm.type as "free_ticket" | "bar_discount" | "guest_pass" | "other",
        description: assignForm.description || undefined,
        value: assignForm.value,
        expires_at: assignForm.expires_at || undefined,
      });
      closeModal();
    } catch {
      // error handled silently
    } finally {
      setSaving(false);
    }
  };

  const toggleBonusHistory = async (userId: string) => {
    if (expandedUser === userId) {
      setExpandedUser(null);
      return;
    }
    setExpandedUser(userId);
    setHistoryLoading(true);
    try {
      const history = await trpc.loyalty.getBonusHistory.query({ userId });
      setBonusHistory(history as Bonus[]);
    } catch {
      setBonusHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const totalBonuses = users.reduce((acc, u) => acc + u.visit_count, 0);
  const tiers = ["Velvet", "Obsidian", "Onyx", "Quartz", "Pearl"];

  return (
    <div>
      <AdminTopBar title="Loyalty" subtitle="Bonuses & visits" />

      {/* Summary cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Total visits", value: String(totalBonuses) },
          { label: "Members", value: String(users.length) },
          { label: "Top visitors", value: String(users.filter((u) => u.visit_count >= 10).length) },
        ].map((s) => (
          <div key={s.label} className="rounded-3xl border border-hairline bg-card p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {s.label}
            </div>
            <div className="mt-1 font-display text-3xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Members table */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-hairline bg-card">
        <div className="flex items-center justify-between border-b border-hairline p-5">
          <h2 className="font-display text-lg font-bold">Members & visits</h2>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">No members found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-hairline text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              <tr>
                <th className="px-5 py-3">Member</th>
                <th className="px-5 py-3">Visits</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {users.map((u, i) => {
                const isExpanded = expandedUser === u.id;
                return (
                  <tr key={u.id} className="hover:bg-surface/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-neon-cyan to-neon-magenta text-xs font-bold text-background">
                          {u.name?.charAt(0)?.toUpperCase() ?? "?"}
                        </div>
                        <div>
                          <div className="font-medium">{u.name ?? u.email}</div>
                          <div className="text-[10px] text-muted-foreground">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="chip border-neon-cyan/40 text-neon-cyan">
                        {u.visit_count}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="chip border-neon-magenta/40 text-neon-magenta">
                        {u.role === "admin" ? "Admin" : tiers[i % tiers.length]}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => toggleBonusHistory(u.id)}
                          className="rounded-full p-2 hover:bg-surface"
                          title="View bonus history"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => openAssignModal(u)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-neon-cyan/40 px-3 py-1.5 text-[10px] uppercase tracking-wider text-neon-cyan hover:bg-neon-cyan/10"
                        >
                          <Gift className="h-3 w-3" /> Bonus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Bonus history expandable panel */}
      {expandedUser && (
        <div className="mt-4 rounded-3xl border border-hairline bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Bonus history</h3>
            <button
              onClick={() => setExpandedUser(null)}
              className="rounded-full p-1.5 hover:bg-surface"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {historyLoading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : bonusHistory.length > 0 ? (
            <div className="space-y-3">
              {bonusHistory.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-hairline bg-surface/60 px-4 py-3"
                >
                  <div>
                    <div className="font-medium">
                      {bonusLabel[b.type] ?? b.type}: {b.value}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Assigned {formatDate(b.created_at)}
                      {b.expires_at && ` · Expires ${formatDate(b.expires_at)}`}
                    </div>
                  </div>
                  <span
                    className={`chip ${b.is_redeemed ? "border-hairline text-muted-foreground" : "border-neon-lime/30 text-neon-lime"}`}
                  >
                    {b.is_redeemed
                      ? `Redeemed ${b.redeemed_at ? formatDate(b.redeemed_at) : ""}`
                      : "Active"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No bonuses assigned yet.
            </p>
          )}
        </div>
      )}

      {/* Assign bonus modal */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-hairline bg-card p-6 neon-border neon-glow">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Assign Bonus</h2>
              <button onClick={closeModal} className="rounded-full p-1.5 hover:bg-surface">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
              Assigning to{" "}
              <span className="text-foreground font-medium">
                {selectedUser.name ?? selectedUser.email}
              </span>
            </p>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Type
                </label>
                <select
                  className="mt-1 w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
                  value={assignForm.type}
                  onChange={(e) => setAssignForm({ ...assignForm, type: e.target.value })}
                >
                  {bonusTypeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Value
                </label>
                <input
                  className="mt-1 w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
                  placeholder="e.g. Free drink at bar, -20% on dinner"
                  value={assignForm.value}
                  onChange={(e) => setAssignForm({ ...assignForm, value: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Description (optional)
                </label>
                <input
                  className="mt-1 w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
                  value={assignForm.description}
                  onChange={(e) => setAssignForm({ ...assignForm, description: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Expiry date (optional)
                </label>
                <input
                  type="date"
                  className="mt-1 w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
                  value={assignForm.expires_at}
                  onChange={(e) => setAssignForm({ ...assignForm, expires_at: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-6 flex gap-2">
              <button
                onClick={handleAssign}
                disabled={saving || !assignForm.value}
                className="flex-1 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-background"
              >
                {saving ? "Assigning…" : "Assign bonus"}
              </button>
              <button
                onClick={closeModal}
                className="rounded-full border border-hairline px-5 py-2 text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
