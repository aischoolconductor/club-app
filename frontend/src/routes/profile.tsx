import { createFileRoute, Link } from "@tanstack/react-router";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { tickets } from "@/lib/mock-data";
import { Pencil, LogOut, Gift, Ticket } from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — VELVET/NOIR" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-3xl px-5 pt-10">
        <div className="rounded-3xl border border-hairline bg-card p-6 neon-glow">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-magenta font-display text-3xl font-bold text-background">
              IV
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Member · since Sep 2025</div>
              <h1 className="mt-1 truncate font-display text-3xl font-bold tracking-tight">Iris Volkova</h1>
              <div className="mt-0.5 text-sm text-muted-foreground">iris@volkova.io</div>
            </div>
            <Link to="/profile/edit" className="hidden rounded-full border border-hairline px-4 py-2 text-xs hover:border-neon-cyan sm:inline-flex items-center gap-1.5">
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat label="Events attended" value="18" />
            <Stat label="Tickets" value={String(tickets.length)} />
            <Stat label="Loyalty tier" value="Velvet" />
          </div>
        </div>

        {/* Loyalty */}
        <section className="mt-8 rounded-3xl border border-hairline bg-card p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Loyalty</h2>
            <span className="chip border-neon-magenta/40 text-neon-magenta"><Gift className="h-3 w-3" /> 1 bonus available</span>
          </div>
          <div className="mb-2 flex justify-between text-xs text-muted-foreground">
            <span>3 more visits → free ticket</span>
            <span>15 / 18</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full bg-gradient-to-r from-neon-cyan to-neon-magenta" style={{ width: "83%" }} />
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <BonusCard title="Free drink at bar" expires="Expires 30 Jun" />
            <BonusCard title="−20% on Kintsugi Supper" expires="Expires 12 Jul" muted />
          </div>
        </section>

        {/* History */}
        <section className="mt-8 rounded-3xl border border-hairline bg-card p-6">
          <h2 className="mb-4 font-display text-lg font-bold">Visit history</h2>
          <div className="space-y-3">
            {[
              { title: "Mezcal & Smoke", date: "12 May 2026", bonus: "🥃 Free pour earned" },
              { title: "Vinyl Sessions Vol. 11", date: "28 Apr 2026" },
              { title: "Founders Off-Record", date: "10 Apr 2026", bonus: "🎁 Tier upgrade" },
            ].map((h, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl border border-hairline bg-surface/60 px-4 py-3">
                <div>
                  <div className="font-medium">{h.title}</div>
                  <div className="text-xs text-muted-foreground">{h.date}</div>
                </div>
                {h.bonus && <span className="chip border-neon-lime/30 text-neon-lime">{h.bonus}</span>}
              </div>
            ))}
          </div>
        </section>

        <div className="mt-8 flex items-center justify-between rounded-2xl border border-hairline bg-surface/60 p-4 text-sm">
          <Link to="/tickets" className="inline-flex items-center gap-2 text-foreground"><Ticket className="h-4 w-4 text-neon-cyan" /> My tickets</Link>
          <Link to="/auth/login" className="inline-flex items-center gap-2 text-muted-foreground hover:text-destructive">
            <LogOut className="h-4 w-4" /> Sign out
          </Link>
        </div>
        <div className="mt-3 text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground">v1.0.0 · build 2026.06.12</div>
      </div>
      <MobileTabBar />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface/60 p-3 text-center">
      <div className="font-display text-2xl font-bold">{value}</div>
      <div className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
    </div>
  );
}

function BonusCard({ title, expires, muted }: { title: string; expires: string; muted?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${muted ? "border-hairline bg-surface/60 text-muted-foreground" : "neon-border neon-glow"}`}>
      <div className="font-medium">{title}</div>
      <div className="mt-0.5 text-xs text-muted-foreground">{expires}</div>
    </div>
  );
}
