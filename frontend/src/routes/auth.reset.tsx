import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Sparkles, Loader2, CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc-client";

export const Route = createFileRoute("/auth/reset")({
  head: () => ({ meta: [{ title: "Reset password" }] }),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();

  // Check for token in URL query params
  const searchParams =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const tokenParam = searchParams?.get("token") ?? null;

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleRequestReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // will be added in backend Phase 2
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (trpc.auth as any).requestPasswordReset.mutate({ email });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!tokenParam) return;
    setError("");
    setLoading(true);
    try {
      // will be added in backend Phase 2
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (trpc.auth as any).resetPassword.mutate({
        token: tokenParam,
        new_password: newPassword,
      });
      navigate({ to: "/auth/login" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/auth/login"
          className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Sign in
        </Link>
        <div className="rounded-3xl border border-hairline bg-card p-8 neon-glow">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-neon-cyan to-neon-magenta">
            <Sparkles className="h-5 w-5 text-background" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight">Reset password.</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {tokenParam ? "Enter your new password." : "We'll send a secure link to your email."}
          </p>

          {tokenParam ? (
            <form className="mt-6 space-y-4" onSubmit={handleResetPassword}>
              <Field
                label="New password"
                type="password"
                placeholder="Min 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button
                type="submit"
                disabled={loading || newPassword.length < 8}
                className="w-full rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-60"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Resetting…
                  </span>
                ) : (
                  "Reset password"
                )}
              </button>
            </form>
          ) : sent ? (
            <div className="mt-6 space-y-4 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-neon-cyan" />
              <p className="text-sm text-muted-foreground">Check your email for a reset link.</p>
            </div>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={handleRequestReset}>
              <Field
                label="Email"
                type="email"
                placeholder="you@club.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-60"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                  </span>
                ) : (
                  "Send reset link"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
}: {
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan"
      />
    </div>
  );
}
