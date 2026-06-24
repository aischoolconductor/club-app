import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { useAuth } from "@/lib/auth-context";
import { trpc } from "@/lib/trpc-client";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Pencil,
  LogOut,
  Gift,
  Ticket,
  Loader2,
  Lightbulb,
  CalendarDays,
  Users,
  FileText,
  X,
} from "lucide-react";

type CheckIn = {
  id: string;
  checked_in_at: string;
  method: string;
  event: { id: string; title: string; slug: string } | null;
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
};

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — VELVET/NOIR" }] }),
  component: ProfilePage,
});

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const bonusLabel: Record<string, string> = {
  free_ticket: "Free Ticket",
  bar_discount: "Bar Discount",
  guest_pass: "Guest Pass",
  other: "Bonus",
};

function ProfilePage() {
  const { user, logout } = useAuth();
  const [visitCount, setVisitCount] = useState<number | null>(null);
  const [checkins, setCheckins] = useState<CheckIn[]>([]);
  const [bonuses, setBonuses] = useState<Bonus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      trpc.loyalty.getUserVisitCount.query({}),
      trpc.checkins.getUserCheckIns.query(),
      trpc.loyalty.listMyBonuses.query(),
    ])
      .then(([count, ci, bn]: [number, CheckIn[], Bonus[]]) => {
        setVisitCount(count);
        setCheckins(ci);
        setBonuses(bn);
      })
      .catch(() => {
        setVisitCount(0);
        setCheckins([]);
        setBonuses([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeBonuses = bonuses.filter((b) => !b.is_redeemed);
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : (user?.email?.slice(0, 2).toUpperCase() ?? "?");

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-3xl px-5 pt-10">
        <div className="rounded-3xl border border-hairline bg-card p-6 neon-glow">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-linear-to-br from-neon-cyan to-neon-magenta font-display text-3xl font-bold text-background">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                {user?.role === "admin" ? "Admin" : "Member"}
              </div>
              <h1 className="mt-1 truncate font-display text-3xl font-bold tracking-tight">
                {user?.name ?? user?.email ?? "Member"}
              </h1>
              <div className="mt-0.5 text-sm text-muted-foreground">{user?.email}</div>
            </div>
            <Link
              to="/profile/edit"
              className="hidden rounded-full border border-hairline px-4 py-2 text-xs hover:border-neon-cyan sm:inline-flex items-center gap-1.5"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat label="Visits" value={loading ? "…" : String(visitCount ?? 0)} />
            <Stat label="Bonuses" value={String(activeBonuses.length)} />
            <Stat label="Role" value={user?.role === "admin" ? "Admin" : "Member"} />
          </div>
        </div>

        <section className="mt-8 rounded-3xl border border-hairline bg-card p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Loyalty</h2>
            {activeBonuses.length > 0 && (
              <span className="chip border-neon-magenta/40 text-neon-magenta">
                <Gift className="h-3 w-3" /> {activeBonuses.length} bonus
                {activeBonuses.length > 1 ? "es" : ""} available
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : activeBonuses.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {activeBonuses.map((b) => (
                <div key={b.id} className="rounded-2xl border p-4 neon-border neon-glow">
                  <div className="font-medium">{bonusLabel[b.type] ?? b.type}</div>
                  <div className="mt-0.5 text-sm text-muted-foreground">{b.value}</div>
                  {b.expires_at && (
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      Expires {formatDate(b.expires_at)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">No active bonuses.</p>
          )}

          {bonuses.some((b) => b.is_redeemed) && (
            <div className="mt-4">
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Redeemed
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {bonuses
                  .filter((b) => b.is_redeemed)
                  .map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-hairline bg-surface/60 p-4 text-muted-foreground"
                    >
                      <div className="font-medium">{bonusLabel[b.type] ?? b.type}</div>
                      <div className="mt-0.5 text-sm">{b.value}</div>
                      {b.redeemed_at && (
                        <div className="mt-0.5 text-xs">Redeemed {formatDate(b.redeemed_at)}</div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </section>

        <section className="mt-8 rounded-3xl border border-hairline bg-card p-6">
          <h2 className="mb-4 font-display text-lg font-bold">Visit history</h2>
          {loading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : checkins.length > 0 ? (
            <div className="space-y-3">
              {checkins.map((ci) => (
                <div
                  key={ci.id}
                  className="flex items-center justify-between rounded-xl border border-hairline bg-surface/60 px-4 py-3"
                >
                  <div>
                    <div className="font-medium">{ci.event?.title ?? "Unknown Event"}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(ci.checked_in_at)} ·{" "}
                      {new Date(ci.checked_in_at).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  <span className="chip border-hairline text-muted-foreground capitalize">
                    {ci.method}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">No visits yet.</p>
          )}
        </section>

        <ProposeEventModal />

        <div className="mt-8 flex items-center justify-between rounded-2xl border border-hairline bg-surface/60 p-4 text-sm">
          <Link to="/tickets" className="inline-flex items-center gap-2 text-foreground">
            <Ticket className="h-4 w-4 text-neon-cyan" /> My tickets
          </Link>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
        <div className="mt-3 text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          v1.0.0 · build 2026.06.12
        </div>
      </div>
      <MobileTabBar />
    </div>
  );
}

function ProposeEventModal() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [proposedDate, setProposedDate] = useState("");
  const [expectedAttendees, setExpectedAttendees] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await trpc.proposals.submitProposal.mutate({
        title: title.trim(),
        description: description.trim(),
        proposedDate: proposedDate || undefined,
        expectedAttendees: expectedAttendees ? Number(expectedAttendees) : undefined,
        notes: notes.trim() || undefined,
      });
      toast.success("Proposal submitted!");
      setOpen(false);
      setTitle("");
      setDescription("");
      setProposedDate("");
      setExpectedAttendees("");
      setNotes("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit proposal");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {!open ? (
        <section className="mt-8 rounded-3xl border border-hairline bg-card p-6 neon-glow">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">Propose Your Event</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Have an idea for a night? Pitch it to the curators.
              </p>
            </div>
            <button
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-background neon-glow"
            >
              <Lightbulb className="h-3.5 w-3.5" /> Propose
            </button>
          </div>
        </section>
      ) : (
        <section className="mt-8 rounded-3xl border border-hairline bg-card p-6 neon-glow">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Propose Your Event</h2>
            <button
              onClick={() => setOpen(false)}
              className="grid h-8 w-8 place-items-center rounded-full border border-hairline text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Event title *
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Midnight Synth — Analog Night"
                maxLength={255}
                className="border-hairline bg-surface/60 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Description *
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the vibe, format, and why it belongs at the club…"
                rows={4}
                className="resize-none border-hairline bg-surface/60 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <CalendarDays className="h-3 w-3" /> Proposed date
                </label>
                <Input
                  type="datetime-local"
                  value={proposedDate}
                  onChange={(e) => setProposedDate(e.target.value)}
                  className="border-hairline bg-surface/60 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <Users className="h-3 w-3" /> Expected attendees
                </label>
                <Input
                  type="number"
                  value={expectedAttendees}
                  onChange={(e) => setExpectedAttendees(e.target.value)}
                  placeholder="50"
                  min={1}
                  className="border-hairline bg-surface/60 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                <FileText className="h-3 w-3" /> Notes for curators
              </label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Anything else the curators should know?"
                rows={2}
                className="resize-none border-hairline bg-surface/60 text-sm"
              />
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <button
              onClick={handleSubmit}
              disabled={!title.trim() || !description.trim() || submitting}
              className="w-full rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-40"
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                </span>
              ) : (
                "Submit Proposal"
              )}
            </button>
          </div>
        </section>
      )}
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface/60 p-3 text-center">
      <div className="font-display text-2xl font-bold">{value}</div>
      <div className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </div>
    </div>
  );
}
