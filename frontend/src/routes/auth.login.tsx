import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { Sparkles, ArrowLeft, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc-client";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";

export const Route = createFileRoute("/auth/login")({
  head: () => ({
    meta: [{ title: "Sign in — VELVET/NOIR" }],
    scripts: [
      {
        src: "https://accounts.google.com/gsi/client",
        async: true,
        defer: true,
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await trpc.auth.login.mutate({ email, password });
      localStorage.setItem("auth_token", result.token);
      navigate({ to: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (typeof window === "undefined" || !window.google) return;
    const g = window.google;

    const id = setTimeout(() => {
      g.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response: { credential: string }) => {
          setError("");
          setLoading(true);
          try {
            const result = await trpc.auth.googleAuth.mutate({
              credential: response.credential,
            });
            localStorage.setItem("auth_token", result.token);
            navigate({ to: "/" });
          } catch (err) {
            setError(err instanceof Error ? err.message : "Google sign-in failed");
          } finally {
            setLoading(false);
          }
        },
      });

      if (googleBtnRef.current) {
        g.accounts.id.renderButton(googleBtnRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "signin_with",
          shape: "pill",
          width: googleBtnRef.current.offsetWidth || 320,
        });
      }

      g.accounts.id.prompt();
    }, 200);

    return () => clearTimeout(id);
  }, [navigate]);

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(135deg,#ff2bd6 0%,#7a00ff 50%,#00e7ff 100%)",
          }}
        />
        <div className="absolute inset-0 scanlines opacity-50" />
        <div className="absolute inset-0 bg-background/30" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Link to="/" className="inline-flex items-center gap-2.5 text-foreground">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-background/40 backdrop-blur">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-display text-base font-bold">VELVET/NOIR</span>
          </Link>
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-foreground/80">
              Tonight
            </div>
            <h2 className="mt-2 max-w-md font-display text-5xl font-bold leading-tight">
              Midnight Synth — Analog Night
            </h2>
            <p className="mt-3 max-w-sm text-foreground/90">
              Doors at 22:00. Live set at 01:00. See you on the floor.
            </p>
          </div>
        </div>
      </div>

      <div className="grid place-items-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> Back
          </Link>
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-neon-cyan to-neon-magenta neon-glow">
            <Sparkles className="h-5 w-5 text-background" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight">Welcome back.</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to buy tickets and join the floor.
          </p>

          {/* Social sign-in */}
          <div className="mt-6 space-y-3">
            <div ref={googleBtnRef} className="flex justify-center [&>div]:w-full" />
            <a
              href="http://localhost:3001/api/auth/github"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-hairline bg-[#24292e] py-3 text-sm font-medium text-white transition hover:brightness-110"
            >
              <GitHubLogo className="h-4 w-4" />
              Continue with GitHub
            </a>
            <p className="text-center text-[10px] text-muted-foreground/60">
              Social sign-in works only for existing club members.
            </p>
          </div>

          <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            <span className="h-px flex-1 bg-hairline" /> or{" "}
            <span className="h-px flex-1 bg-hairline" />
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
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
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-muted-foreground">
                <input type="checkbox" className="accent-neon-cyan" /> Remember me
              </label>
              <Link to="/auth/reset" className="text-neon-cyan">
                Forgot password?
              </Link>
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-60"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                </span>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            <span className="h-px flex-1 bg-hairline" /> new{" "}
            <span className="h-px flex-1 bg-hairline" />
          </div>
          <Link
            to="/auth/register"
            className="mt-3 block w-full rounded-full border border-hairline py-3 text-center text-sm hover:border-neon-cyan"
          >
            Register with invite code
          </Link>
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

function GitHubLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              type: string;
              theme: string;
              size: string;
              text: string;
              shape: string;
              width: number;
            },
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}
