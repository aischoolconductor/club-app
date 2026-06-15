import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ClubHeader, ClubFooter, MobileTabBar } from "@/components/app/club-chrome";
import { trpc } from "@/lib/trpc-client";
import { ArrowLeft } from "lucide-react";

type BlogPost = {
  id: string;
  slug: string;
  title: string;
  body: string;
  excerpt: string | null;
  cover_gradient: string | null;
  emoji: string | null;
  published_at: string | null;
  created_at: string;
};

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await trpc.blog.getBySlug.query({ slug: params.slug });
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — Journal` },
          ...(loaderData.excerpt ? [{ name: "description", content: loaderData.excerpt }] : []),
          { property: "og:title", content: loaderData.title },
          ...(loaderData.excerpt
            ? [{ property: "og:description", content: loaderData.excerpt }]
            : []),
        ]
      : [],
  }),
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center text-muted-foreground">
      Story not found
    </div>
  ),
  component: Post,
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

function Post() {
  const p = Route.useLoaderData();

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div
        className="relative h-[50vh] min-h-[320px]"
        style={{ backgroundImage: p.cover_gradient ?? defaultGradient }}
      >
        <div className="absolute inset-0 scanlines" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-3xl px-5 pb-10">
          <Link
            to="/blog"
            className="mb-3 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> Journal
          </Link>
          <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {formatDate(p.published_at ?? p.created_at)}
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight md:text-5xl">
            {p.title}
          </h1>
        </div>
      </div>
      <article className="mx-auto max-w-3xl px-5 pt-10 text-lg leading-relaxed text-foreground/85">
        {p.excerpt && <p className="text-xl font-light">{p.excerpt}</p>}
        <div className="mt-6" dangerouslySetInnerHTML={{ __html: p.body }} />
        <blockquote className="my-10 border-l-2 border-neon-magenta pl-6 font-display text-2xl text-foreground">
          "A great night is one you can't fully reconstruct the next morning — only feel."
        </blockquote>
        <p>See you on the floor.</p>
      </article>
      <ClubFooter />
      <MobileTabBar />
    </div>
  );
}
