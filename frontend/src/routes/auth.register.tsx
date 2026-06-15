import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, KeyRound, Sparkles, Check, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc-client";

export const Route = createFileRoute("/auth/register")({
  head: () => ({ meta: [{ title: "Register — VELVET/NOIR" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [code, setCode] = useState("VELVET-2026");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const valid = code.length >= 6;

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await trpc.auth.register.mutate({
        email,
        password,
        name: name || undefined,
        invite_code: code,
      });
      localStorage.setItem("auth_token", result.token);
      navigate({ to: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Back to events
        </Link>

        <div className="rounded-3xl border border-hairline bg-card p-8 neon-glow">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-magenta">
            <Sparkles className="h-5 w-5 text-background" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight">
            {step === 1 ? "Enter your invite." : "Almost in."}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {step === 1
              ? "VELVET/NOIR is members-only. Use the code you received from the club or a member."
              : `Invite ${code} accepted. Create your account.`}
          </p>

          <div className="mt-6 flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            <Step n={1} active={step === 1} done={step > 1} label="Code" />
            <span className="h-px flex-1 bg-hairline" />
            <Step n={2} active={step === 2} label="Account" />
          </div>

          {step === 1 ? (
            <form
              className="mt-6 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (valid) setStep(2);
              }}
            >
              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Invite code
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="w-full rounded-xl border border-hairline bg-surface/60 px-12 py-3 font-mono text-sm tracking-[0.18em] outline-none focus:border-neon-cyan"
                  />
                </div>
              </div>
              <button
                disabled={!valid}
                className="w-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-50"
              >
                Validate code
              </button>
            </form>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={handleRegister}>
              <Field
                label="Full name"
                placeholder="Iris Volkova"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Field
                label="Email"
                type="email"
                placeholder="you@club.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Field
                label="Password"
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-60"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Creating…
                  </span>
                ) : (
                  "Create account"
                )}
              </button>
            </form>
          )}

          <div className="mt-6 text-center text-xs text-muted-foreground">
            Already a member?{" "}
            <Link to="/auth/login" className="text-neon-cyan">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step({
  n,
  active,
  done,
  label,
}: {
  n: number;
  active?: boolean;
  done?: boolean;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold ${
          done
            ? "bg-neon-cyan text-background"
            : active
              ? "bg-gradient-to-br from-neon-cyan to-neon-magenta text-background"
              : "bg-surface-2 text-muted-foreground"
        }`}
      >
        {done ? <Check className="h-3 w-3" /> : n}
      </div>
      <span className={active || done ? "text-foreground" : ""}>{label}</span>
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
