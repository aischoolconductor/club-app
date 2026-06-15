import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ClubHeader, ClubFooter, MobileTabBar } from "@/components/app/club-chrome";
import { menu } from "@/lib/mock-data";
import type { MenuSection } from "@/lib/mock-data";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/menu")({
  head: () => ({ meta: [{ title: "Menu — VELVET/NOIR" }] }),
  component: MenuPage,
});

const emojiMap: Record<string, string> = {
  Bar: "🍸",
  Kitchen: "🍽️",
  Specials: "✨",
};

function MenuPage() {
  const [menuData, setMenuData] = useState<MenuSection[] | null>(null);
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading — in production, fetch from tRPC / backend
    const t = setTimeout(() => {
      setMenuData(menu);
      setActiveCat(menu[0]?.category ?? null);
      setLoading(false);
    }, 400);
    return () => clearTimeout(t);
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center pb-24 md:pb-0">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-neon-cyan" />
          <span className="text-sm text-muted-foreground">Loading menu…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-5xl px-5 pt-10">
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          House menu
        </div>
        <h1 className="mt-1 max-w-3xl font-display text-5xl font-bold tracking-tight md:text-6xl">
          Tonight, from <span className="neon-text">the kitchen & bar</span>.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground">
          Small, seasonal and built to be shared. Ask about the off-menu — there is always
          something.
        </p>

        {/* Category tabs */}
        {menuData && menuData.length > 1 && (
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCat(null)}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                activeCat === null
                  ? "bg-gradient-to-r from-neon-cyan to-neon-magenta text-background neon-glow"
                  : "border border-hairline text-muted-foreground hover:text-foreground"
              }`}
            >
              All
            </button>
            {menuData.map((sec) => (
              <button
                key={sec.category}
                onClick={() => setActiveCat(sec.category)}
                className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                  activeCat === sec.category
                    ? "bg-gradient-to-r from-neon-cyan to-neon-magenta text-background neon-glow"
                    : "border border-hairline text-muted-foreground hover:text-foreground"
                }`}
              >
                {emojiMap[sec.category] ?? ""} {sec.category}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 space-y-12">
          {menuData
            ?.filter((sec) => !activeCat || sec.category === activeCat)
            .map((sec) => (
              <section key={sec.category}>
                <div className="mb-5 flex items-end justify-between border-b border-hairline pb-3">
                  <h2 className="font-display text-2xl font-bold tracking-tight">
                    {emojiMap[sec.category] ?? ""} {sec.category}
                  </h2>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    {sec.items.length} items
                  </span>
                </div>
                <ul className="grid gap-x-10 gap-y-5 md:grid-cols-2">
                  {sec.items.map((it) => (
                    <li
                      key={it.name}
                      className="flex items-start justify-between gap-6 rounded-xl p-3 transition hover:bg-surface/50"
                    >
                      <div>
                        <div className="font-display text-lg font-semibold">{it.name}</div>
                        <div className="mt-1 text-sm text-muted-foreground">{it.description}</div>
                      </div>
                      <div className="shrink-0 font-display text-lg font-bold text-neon-cyan">
                        €{it.price}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>

        {menuData?.length === 0 && (
          <div className="mt-16 text-center text-muted-foreground">
            <p className="font-display text-xl">Menu coming soon</p>
            <p className="mt-2 text-sm">Check back for new additions from the kitchen & bar.</p>
          </div>
        )}
      </div>
      <ClubFooter />
      <MobileTabBar />
    </div>
  );
}
