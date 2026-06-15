import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Ticket, Users, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [{ title: "Welcome — VELVET/NOIR" }] }),
  component: Onboarding,
});

const slides = [
  {
    title: "Discover events",
    body: "A weekly-curated calendar of music, suppers, and after-hours.",
    icon: Sparkles,
    gradient: "linear-gradient(135deg,#ff2bd6,#7a00ff)",
  },
  {
    title: "Ticket in one tap",
    body: "Buy with Apple Pay or Stripe. Your QR lives in your pocket.",
    icon: Ticket,
    gradient: "linear-gradient(135deg,#00e7ff,#7a00ff)",
  },
  {
    title: "Join the community",
    body: "Members chat, share photos, propose nights, and rate events.",
    icon: Users,
    gradient: "linear-gradient(135deg,#00ffa3,#00e7ff)",
  },
];

function Onboarding() {
  const [i, setI] = useState(0);
  const s = slides[i];
  const Icon = s.icon;
  return (
    <div className="grid min-h-screen place-items-center px-6 py-12">
      <div className="w-full max-w-md text-center">
        <div
          className="relative mx-auto h-64 w-64 overflow-hidden rounded-[2rem]"
          style={{ backgroundImage: s.gradient }}
        >
          <div className="absolute inset-0 scanlines" />
          <div className="grid h-full place-items-center">
            <Icon className="h-20 w-20 text-background" />
          </div>
        </div>
        <h1 className="mt-8 font-display text-4xl font-bold tracking-tight">{s.title}</h1>
        <p className="mt-3 text-muted-foreground">{s.body}</p>

        <div className="mt-8 flex items-center justify-center gap-2">
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all ${idx === i ? "w-8 bg-linear-to-r from-neon-cyan to-neon-magenta" : "w-1.5 bg-hairline"}`}
            />
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <Link
            to="/"
            className="text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
          >
            Skip
          </Link>
          {i < slides.length - 1 ? (
            <button
              onClick={() => setI(i + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta px-5 py-3 text-xs font-semibold uppercase tracking-wider text-background neon-glow"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <Link
              to="/auth/register"
              className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta px-5 py-3 text-xs font-semibold uppercase tracking-wider text-background neon-glow"
            >
              Get started
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
