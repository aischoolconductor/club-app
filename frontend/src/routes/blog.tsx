import { createFileRoute, Link } from "@tanstack/react-router";
import { ClubHeader, ClubFooter, MobileTabBar } from "@/components/app/club-chrome";
import { blogPosts } from "@/lib/mock-data";

export const Route = createFileRoute("/blog")({
  head: () => ({ meta: [{ title: "Journal — VELVET/NOIR" }] }),
  component: BlogIndex,
});

function BlogIndex() {
  const [feat, ...rest] = blogPosts;
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-7xl px-5 pt-10">
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">The Journal</div>
        <h1 className="mt-1 max-w-3xl font-display text-5xl font-bold tracking-tight md:text-6xl">
          Stories from <span className="neon-text">behind the door</span>.
        </h1>

        <Link
          to="/blog/$slug"
          params={{ slug: feat.slug }}
          className="mt-10 grid overflow-hidden rounded-3xl border border-hairline bg-card md:grid-cols-2"
        >
          <div className="relative aspect-[16/10]" style={{ backgroundImage: feat.gradient }}>
            <div className="absolute inset-0 scanlines" />
            <div className="absolute right-5 top-5 text-4xl">{feat.emoji}</div>
          </div>
          <div className="p-8">
            <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Featured · {feat.date}</div>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">{feat.title}</h2>
            <p className="mt-4 text-sm text-muted-foreground md:text-base">{feat.excerpt}</p>
            <div className="mt-6 inline-flex items-center gap-2 text-sm text-neon-cyan">Read story →</div>
          </div>
        </Link>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {rest.map((p) => (
            <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="overflow-hidden rounded-3xl border border-hairline bg-card transition hover:border-neon-cyan/60">
              <div className="relative aspect-[16/9]" style={{ backgroundImage: p.gradient }}>
                <div className="absolute inset-0 scanlines" />
                <div className="absolute right-4 top-4 text-3xl">{p.emoji}</div>
              </div>
              <div className="p-5">
                <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{p.date}</div>
                <h3 className="mt-1 font-display text-xl font-bold">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <ClubFooter />
      <MobileTabBar />
    </div>
  );
}
