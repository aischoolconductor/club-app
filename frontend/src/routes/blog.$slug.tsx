import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ClubHeader, ClubFooter, MobileTabBar } from "@/components/app/club-chrome";
import { blogPosts } from "@/lib/mock-data";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const p = blogPosts.find((x) => x.slug === params.slug);
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [
      { title: `${loaderData.title} — Journal` },
      { name: "description", content: loaderData.excerpt },
      { property: "og:title", content: loaderData.title },
      { property: "og:description", content: loaderData.excerpt },
    ] : [],
  }),
  notFoundComponent: () => <div className="grid min-h-screen place-items-center">Story not found</div>,
  component: Post,
});

function Post() {
  const p = Route.useLoaderData();
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="relative h-[50vh] min-h-[320px]" style={{ backgroundImage: p.gradient }}>
        <div className="absolute inset-0 scanlines" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-3xl px-5 pb-10">
          <Link to="/blog" className="mb-3 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" /> Journal
          </Link>
          <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{p.date}</div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight md:text-5xl">{p.title}</h1>
        </div>
      </div>
      <article className="mx-auto max-w-3xl px-5 pt-10 text-lg leading-relaxed text-foreground/85">
        <p className="text-xl font-light">{p.excerpt}</p>
        <p className="mt-6">{p.body}</p>
        <p className="mt-6 text-muted-foreground">
          The club is a small republic. What we build inside it depends on the people who walk through the door —
          so we curate, slowly, and we curate with conviction. There is no algorithm here. Just a calendar,
          three coordinators, and a long memory.
        </p>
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
