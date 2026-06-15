import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClubHeader, ClubFooter, MobileTabBar } from "@/components/app/club-chrome";
import { trpc } from "@/lib/trpc-client";

type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_gradient: string | null;
  emoji: string | null;
  published_at: string | null;
  created_at: string;
};

export const Route = createFileRoute("/blog")({
  head: () => ({ meta: [{ title: "Journal — VELVET/NOIR" }] }),
  component: BlogIndex,
});

const defaultGradient = "linear-gradient(135deg, #ff2bd6 0%, #7a00ff 55%, #00e7ff 100%)";

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function BlogIndex() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    trpc.blog.listPublished
      .query()
      .then((data: BlogPost[]) => setPosts(data))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen pb-24 md:pb-0">
        <ClubHeader />
        <div className="mx-auto max-w-7xl px-5 pt-10">
          <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            The Journal
          </div>
          <h1 className="mt-1 max-w-3xl font-display text-5xl font-bold tracking-tight md:text-6xl">
            Stories from <span className="neon-text">behind the door</span>.
          </h1>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-3xl border border-hairline bg-card animate-pulse"
              >
                <div className="aspect-[16/9] bg-surface-2" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-16 rounded bg-surface-2" />
                  <div className="h-5 w-3/4 rounded bg-surface-2" />
                  <div className="h-4 w-full rounded bg-surface-2" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <ClubFooter />
        <MobileTabBar />
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="min-h-screen pb-24 md:pb-0">
        <ClubHeader />
        <div className="mx-auto max-w-7xl px-5 pt-10">
          <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            The Journal
          </div>
          <h1 className="mt-1 max-w-3xl font-display text-5xl font-bold tracking-tight md:text-6xl">
            Stories from <span className="neon-text">behind the door</span>.
          </h1>
          <div className="mt-16 text-center">
            <div className="text-6xl">📝</div>
            <p className="mt-3 text-muted-foreground">No stories published yet. Check back soon.</p>
          </div>
        </div>
        <ClubFooter />
        <MobileTabBar />
      </div>
    );
  }

  const [feat, ...rest] = posts;

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-7xl px-5 pt-10">
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          The Journal
        </div>
        <h1 className="mt-1 max-w-3xl font-display text-5xl font-bold tracking-tight md:text-6xl">
          Stories from <span className="neon-text">behind the door</span>.
        </h1>

        <Link
          to="/blog/$slug"
          params={{ slug: feat.slug }}
          className="mt-10 grid overflow-hidden rounded-3xl border border-hairline bg-card md:grid-cols-2"
        >
          <div
            className="relative aspect-[16/10]"
            style={{ backgroundImage: feat.cover_gradient ?? defaultGradient }}
          >
            <div className="absolute inset-0 scanlines" />
            {feat.emoji && <div className="absolute right-5 top-5 text-4xl">{feat.emoji}</div>}
          </div>
          <div className="p-8">
            <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Featured · {formatDate(feat.published_at ?? feat.created_at)}
            </div>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">
              {feat.title}
            </h2>
            {feat.excerpt && (
              <p className="mt-4 text-sm text-muted-foreground md:text-base">{feat.excerpt}</p>
            )}
            <div className="mt-6 inline-flex items-center gap-2 text-sm text-neon-cyan">
              Read story →
            </div>
          </div>
        </Link>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {rest.map((p) => (
            <Link
              key={p.slug}
              to="/blog/$slug"
              params={{ slug: p.slug }}
              className="overflow-hidden rounded-3xl border border-hairline bg-card transition hover:border-neon-cyan/60"
            >
              <div
                className="relative aspect-[16/9]"
                style={{ backgroundImage: p.cover_gradient ?? defaultGradient }}
              >
                <div className="absolute inset-0 scanlines" />
                {p.emoji && <div className="absolute right-4 top-4 text-3xl">{p.emoji}</div>}
              </div>
              <div className="p-5">
                <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  {formatDate(p.published_at ?? p.created_at)}
                </div>
                <h3 className="mt-1 font-display text-xl font-bold">{p.title}</h3>
                {p.excerpt && <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>}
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
