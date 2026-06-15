import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";

export const Route = createFileRoute("/auth/reset")({
  head: () => ({ meta: [{ title: "Reset password" }] }),
  component: ResetPage,
});

function ResetPage() {
  return (
    <div className="grid min-h-screen place-items-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link to="/auth/login" className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3 w-3" /> Sign in
        </Link>
        <div className="rounded-3xl border border-hairline bg-card p-8 neon-glow">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-magenta">
            <Sparkles className="h-5 w-5 text-background" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight">Reset password.</h1>
          <p className="mt-2 text-sm text-muted-foreground">We'll send a secure link to your email.</p>

          <form className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Email</label>
              <input type="email" placeholder="you@club.com" className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan" />
            </div>
            <button className="w-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow">
              Send reset link
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
