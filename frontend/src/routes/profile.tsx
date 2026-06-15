import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { trpc } from "@/lib/trpc-client";
import { Pencil, LogOut, Gift, Ticket, Loader2 } from "lucide-react";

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

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-3xl px-5 pt-10">
        {/* Profile card */}
        <div className="rounded-3xl border border-hairline bg-card p-6 neon-glow">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-magenta font-display text-3xl font-bold text-background">
              IV
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Member · since Sep 2025
              </div>
              <h1 className="mt-1 truncate font-display text-3xl font-bold tracking-tight">
                Iris Volkova
              </h1>
              <div className="mt-0.5 text-sm text-muted-foreground">iris@volkova.io</div>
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
            <Stat label="Loyalty tier" value="Velvet" />
          </div>
        </div>

        {/* Loyalty */}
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

          {/* Redeemed bonuses */}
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

        {/* Visit history */}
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

        <div className="mt-8 flex items-center justify-between rounded-2xl border border-hairline bg-surface/60 p-4 text-sm">
          <Link to="/tickets" className="inline-flex items-center gap-2 text-foreground">
            <Ticket className="h-4 w-4 text-neon-cyan" /> My tickets
          </Link>
          <Link
            to="/auth/login"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </Link>
        </div>
        <div className="mt-3 text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          v1.0.0 · build 2026.06.12
        </div>
      </div>
      <MobileTabBar />
    </div>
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
