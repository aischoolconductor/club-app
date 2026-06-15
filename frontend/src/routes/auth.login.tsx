import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/auth/login")({
  head: () => ({ meta: [{ title: "Sign in — VELVET/NOIR" }] }),
  component: LoginPage,
});

function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,#ff2bd6 0%,#7a00ff 50%,#00e7ff 100%)" }} />
        <div className="absolute inset-0 scanlines opacity-50" />
        <div className="absolute inset-0 bg-background/30" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Link to="/" className="inline-flex items-center gap-2.5 text-foreground">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-background/40 backdrop-blur"><Sparkles className="h-4 w-4" /></div>
            <span className="font-display text-base font-bold">VELVET/NOIR</span>
          </Link>
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-foreground/80">Tonight</div>
            <h2 className="mt-2 max-w-md font-display text-5xl font-bold leading-tight">Midnight Synth — Analog Night</h2>
            <p className="mt-3 max-w-sm text-foreground/90">Doors at 22:00. Live set at 01:00. See you on the floor.</p>
          </div>
        </div>
      </div>

      <div className="grid place-items-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" /> Back
          </Link>
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-magenta neon-glow">
            <Sparkles className="h-5 w-5 text-background" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight">Welcome back.</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to buy tickets and join the floor.</p>

          <form className="mt-8 space-y-4">
            <Field label="Email" type="email" placeholder="you@club.com" />
            <Field label="Password" type="password" placeholder="••••••••" />
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-muted-foreground">
                <input type="checkbox" className="accent-neon-cyan" /> Remember me
              </label>
              <Link to="/auth/reset" className="text-neon-cyan">Forgot password?</Link>
            </div>
            <button className="w-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow">
              Sign in
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            <span className="h-px flex-1 bg-hairline" /> or <span className="h-px flex-1 bg-hairline" />
          </div>
          <Link to="/auth/register" className="block w-full rounded-full border border-hairline py-3 text-center text-sm hover:border-neon-cyan">
            Register with invite code
          </Link>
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
