import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/auth/admin")({
  head: () => ({ meta: [{ title: "Admin sign in" }] }),
  component: AdminLogin,
});

function AdminLogin() {
  return (
    <div className="grid min-h-screen place-items-center px-6 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-6 inline-block text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">← Back</Link>
        <div className="rounded-3xl border border-hairline bg-card p-8 neon-glow">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-magenta">
            <Sparkles className="h-5 w-5 text-background" />
          </div>
          <div className="mt-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-neon-cyan">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin Panel
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Sign in to manage the club.</h1>

          <form className="mt-6 space-y-4">
            <Field label="Admin email" placeholder="admin@velvetnoir.club" />
            <Field label="Password" type="password" placeholder="••••••••" />
            <Link to="/admin" className="block w-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta py-3 text-center text-sm font-semibold uppercase tracking-wider text-background neon-glow">
              Enter console
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({ label, type = "text", placeholder }: { label: string; type?: string; placeholder?: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</label>
      <input type={type} placeholder={placeholder} className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan" />
    </div>
  );
}
