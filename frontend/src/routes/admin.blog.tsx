import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { trpc } from "@/lib/trpc-client";
import { Plus, X, Edit3, Trash2, Eye, EyeOff } from "lucide-react";

type BlogPost = {
  id: string;
  slug: string;
  title: string;
  body: string;
  excerpt: string | null;
  cover_gradient: string | null;
  emoji: string | null;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

const emptyForm = {
  title: "",
  slug: "",
  body: "",
  excerpt: "",
  cover_gradient: "",
  emoji: "",
};

export const Route = createFileRoute("/admin/blog")({
  head: () => ({ meta: [{ title: "Journal — Admin" }] }),
  component: AdminBlog,
});

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const statusChip = (s: string) => {
  const map: Record<string, string> = {
    published: "border-neon-cyan/40 text-neon-cyan",
    draft: "border-neon-violet/40 text-neon-violet",
    archived: "border-hairline text-muted-foreground",
  };
  return `chip ${map[s] ?? map.draft}`;
};

function AdminBlog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchPosts = () => {
    setLoading(true);
    trpc.blog.listAll
      .query()
      .then((data: BlogPost[]) => setPosts(data))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (p: BlogPost) => {
    setEditing(p);
    setForm({
      title: p.title,
      slug: p.slug,
      body: p.body,
      excerpt: p.excerpt ?? "",
      cover_gradient: p.cover_gradient ?? "",
      emoji: p.emoji ?? "",
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSave = async () => {
    if (!form.title || !form.slug || !form.body) return;
    setSaving(true);
    try {
      if (editing) {
        await trpc.blog.update.mutate({ id: editing.id, data: form });
      } else {
        await trpc.blog.create.mutate(form);
      }
      closeForm();
      fetchPosts();
    } catch {
      // error handled silently
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    try {
      await trpc.blog.delete.mutate({ id });
      fetchPosts();
    } catch {
      // error handled silently
    }
  };

  const handleToggleStatus = async (p: BlogPost) => {
    const next = p.status === "published" ? "draft" : "published";
    try {
      await trpc.blog.update.mutate({ id: p.id, data: { status: next } });
      fetchPosts();
    } catch {
      // error handled silently
    }
  };

  return (
    <div>
      <AdminTopBar
        title="Journal"
        subtitle={`${posts.length} posts`}
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background neon-glow"
          >
            <Plus className="h-3.5 w-3.5" /> New post
          </button>
        }
      />

      {/* Create / Edit Form */}
      {showForm && (
        <div className="mb-6 rounded-3xl border border-hairline bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">{editing ? "Edit Post" : "New Post"}</h2>
            <button onClick={closeForm} className="rounded-full p-1.5 hover:bg-surface">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Title
              </label>
              <input
                className="mt-1 w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Slug
              </label>
              <input
                className="mt-1 w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Emoji
              </label>
              <input
                className="mt-1 w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
                value={form.emoji}
                onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                maxLength={10}
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Cover Gradient (CSS)
              </label>
              <input
                className="mt-1 w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
                value={form.cover_gradient}
                onChange={(e) => setForm({ ...form, cover_gradient: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Excerpt
              </label>
              <textarea
                className="mt-1 w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Body (HTML)
              </label>
              <textarea
                className="mt-1 w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-sm font-mono focus:border-neon-cyan focus:outline-none"
                rows={8}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-5 py-2 text-xs font-semibold uppercase tracking-wider text-background"
            >
              {saving ? "Saving…" : editing ? "Update" : "Create"}
            </button>
            <button
              onClick={closeForm}
              className="rounded-full border border-hairline px-5 py-2 text-xs"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Posts table */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-3xl border border-hairline bg-card p-5">
              <div className="h-4 w-20 rounded bg-surface-2" />
              <div className="mt-2 h-5 w-3/4 rounded bg-surface-2" />
              <div className="mt-2 h-3 w-full rounded bg-surface-2" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-3xl border border-hairline bg-card p-10 text-center text-muted-foreground">
          No posts yet. Click "New post" to write one.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-hairline bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-hairline text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              <tr>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {posts.map((p) => (
                <tr key={p.id} className="hover:bg-surface/40">
                  <td className="px-5 py-3">
                    <span className="font-medium">{p.title}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={statusChip(p.status)}>{p.status}</span>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {formatDate(p.published_at ?? p.created_at)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleToggleStatus(p)}
                        title={p.status === "published" ? "Unpublish" : "Publish"}
                        className="rounded-full p-2 hover:bg-surface"
                      >
                        {p.status === "published" ? (
                          <EyeOff className="h-3.5 w-3.5 text-neon-violet" />
                        ) : (
                          <Eye className="h-3.5 w-3.5 text-neon-cyan" />
                        )}
                      </button>
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded-full p-2 hover:bg-surface"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="rounded-full p-2 hover:bg-surface"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
