import { createFileRoute } from "@tanstack/react-router";
import { ClubHeader, ClubFooter, MobileTabBar } from "@/components/app/club-chrome";
import { menu } from "@/lib/mock-data";

export const Route = createFileRoute("/menu")({
  head: () => ({ meta: [{ title: "Menu — VELVET/NOIR" }] }),
  component: MenuPage,
});

function MenuPage() {
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-5xl px-5 pt-10">
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">House menu</div>
        <h1 className="mt-1 max-w-3xl font-display text-5xl font-bold tracking-tight md:text-6xl">
          Tonight, from <span className="neon-text">the kitchen & bar</span>.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground">
          Small, seasonal and built to be shared. Ask about the off-menu — there is always something.
        </p>

        <div className="mt-12 space-y-12">
          {menu.map((sec) => (
            <section key={sec.category}>
              <div className="mb-5 flex items-end justify-between border-b border-hairline pb-3">
                <h2 className="font-display text-2xl font-bold tracking-tight">{sec.category}</h2>
                <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{sec.items.length} items</span>
              </div>
              <ul className="grid gap-x-10 gap-y-5 md:grid-cols-2">
                {sec.items.map((it) => (
                  <li key={it.name} className="flex items-start justify-between gap-6">
                    <div>
                      <div className="font-display text-lg font-semibold">{it.name}</div>
                      <div className="mt-1 text-sm text-muted-foreground">{it.description}</div>
                    </div>
                    <div className="shrink-0 font-display text-lg font-bold text-neon-cyan">€{it.price}</div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <ClubFooter />
      <MobileTabBar />
    </div>
  );
}
