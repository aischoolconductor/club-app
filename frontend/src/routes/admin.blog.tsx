import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { blogPosts } from "@/lib/mock-data";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/admin/blog")({
  head: () => ({ meta: [{ title: "Journal — Admin" }] }),
  component: AdminBlog,
});

function AdminBlog() {
  return (
    <div>
      <AdminTopBar title="Journal" subtitle="Stories" action={
        <button className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background neon-glow">
          <Plus className="h-3.5 w-3.5" /> New post
        </button>
      } />

      <div className="grid gap-4 md:grid-cols-2">
        {blogPosts.map((p) => (
          <div key={p.slug} className="overflow-hidden rounded-3xl border border-hairline bg-card">
            <div className="relative aspect-[16/8]" style={{ backgroundImage: p.gradient }}>
              <div className="absolute inset-0 scanlines" />
              <div className="absolute right-4 top-4 text-3xl">{p.emoji}</div>
              <span className="absolute left-4 top-4 chip border-neon-cyan/40 text-neon-cyan">Published</span>
            </div>
            <div className="p-5">
              <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{p.date}</div>
              <h3 className="mt-1 font-display text-lg font-bold">{p.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{p.excerpt}</p>
              <div className="mt-4 flex gap-2">
                <button className="rounded-full border border-hairline px-3 py-1.5 text-xs hover:border-neon-cyan">Edit</button>
                <button className="rounded-full border border-hairline px-3 py-1.5 text-xs hover:border-neon-cyan">Preview</button>
                <button className="ml-auto rounded-full border border-hairline px-3 py-1.5 text-xs text-destructive hover:border-destructive">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
