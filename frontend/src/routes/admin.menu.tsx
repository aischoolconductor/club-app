import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { menu } from "@/lib/mock-data";
import type { MenuSection, MenuItem } from "@/lib/mock-data";
import { Plus, Pencil, Trash2, Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/menu")({
  head: () => ({ meta: [{ title: "Menu — Admin" }] }),
  component: AdminMenu,
});

const emojiMap: Record<string, string> = {
  Bar: "🍸",
  Kitchen: "🍽️",
  Specials: "✨",
};

interface EditingItem {
  index: number; // within the section
  category: string;
  name: string;
  description: string;
  price: number;
}

function AdminMenu() {
  const [sections, setSections] = useState<MenuSection[]>(() =>
    menu.map((s) => ({ ...s, items: s.items.map((i) => ({ ...i })) })),
  );
  const [editing, setEditing] = useState<EditingItem | null>(null);
  const [adding, setAdding] = useState<string | null>(null); // category name
  const [saving, setSaving] = useState(false);

  // New item form state
  const [newItem, setNewItem] = useState({ name: "", description: "", price: 0 });
  const [editForm, setEditForm] = useState({ name: "", description: "", price: 0 });

  const startEdit = (cat: string, idx: number) => {
    const item = sections.find((s) => s.category === cat)?.items[idx];
    if (!item) return;
    setEditing({
      index: idx,
      category: cat,
      name: item.name,
      description: item.description,
      price: item.price,
    });
    setEditForm({ name: item.name, description: item.description, price: item.price });
  };

  const cancelEdit = () => setEditing(null);

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    // Simulate save
    await new Promise((r) => setTimeout(r, 500));
    setSections((prev) =>
      prev.map((sec) => {
        if (sec.category !== editing.category) return sec;
        const items = [...sec.items];
        items[editing.index] = { ...items[editing.index], ...editForm };
        return { ...sec, items };
      }),
    );
    setEditing(null);
    setSaving(false);
    toast.success("Item updated");
  };

  const deleteItem = async (cat: string, idx: number) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    setSections((prev) =>
      prev.map((sec) => {
        if (sec.category !== cat) return sec;
        return { ...sec, items: sec.items.filter((_, i) => i !== idx) };
      }),
    );
    setSaving(false);
    toast.success("Item removed");
  };

  const addItem = async (cat: string) => {
    if (!newItem.name.trim() || newItem.price <= 0) {
      toast.error("Name and price are required");
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    const item: MenuItem = { ...newItem };
    setSections((prev) =>
      prev.map((sec) => {
        if (sec.category !== cat) return sec;
        return { ...sec, items: [...sec.items, item] };
      }),
    );
    setNewItem({ name: "", description: "", price: 0 });
    setAdding(null);
    setSaving(false);
    toast.success("Item added");
  };

  return (
    <div>
      <AdminTopBar
        title="House menu"
        subtitle="Bar & kitchen"
        action={
          <button
            onClick={() => setAdding(adding ? null : (sections[0]?.category ?? "Specials"))}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background"
          >
            <Plus className="h-3.5 w-3.5" /> Add item
          </button>
        }
      />

      <div className="space-y-6">
        {sections.map((sec) => (
          <div
            key={sec.category}
            className="overflow-hidden rounded-3xl border border-hairline bg-card"
          >
            <div className="flex items-center justify-between border-b border-hairline px-5 py-3">
              <h2 className="font-display text-lg font-bold">
                {emojiMap[sec.category] ?? ""} {sec.category}
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {sec.items.length} items
                </span>
                {adding !== sec.category && (
                  <button
                    onClick={() => {
                      setAdding(sec.category);
                      setNewItem({ name: "", description: "", price: 0 });
                    }}
                    className="rounded-full border border-hairline px-3 py-1 text-xs hover:border-neon-cyan transition-colors"
                  >
                    + Add
                  </button>
                )}
              </div>
            </div>
            <div className="divide-y divide-hairline">
              {sec.items.map((it, idx) => (
                <div
                  key={`${it.name}-${idx}`}
                  className="flex items-center justify-between px-5 py-3 text-sm"
                >
                  {editing?.category === sec.category && editing?.index === idx ? (
                    <div className="flex-1 grid gap-2 mr-4">
                      <input
                        value={editForm.name}
                        onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                        className="w-full rounded-lg border border-hairline bg-surface px-3 py-1.5 text-sm"
                        placeholder="Name"
                      />
                      <input
                        value={editForm.description}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, description: e.target.value }))
                        }
                        className="w-full rounded-lg border border-hairline bg-surface px-3 py-1.5 text-sm"
                        placeholder="Description"
                      />
                      <input
                        type="number"
                        value={editForm.price}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, price: Number(e.target.value) }))
                        }
                        className="w-24 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-sm"
                        placeholder="Price"
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="font-medium">{it.name}</div>
                      <div className="text-xs text-muted-foreground">{it.description}</div>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <span className="font-display font-bold text-neon-cyan">€{it.price}</span>
                    {editing?.category === sec.category && editing?.index === idx ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={saveEdit}
                          disabled={saving}
                          className="grid h-7 w-7 place-items-center rounded-full bg-neon-lime/20 text-neon-lime hover:bg-neon-lime/30"
                        >
                          {saving ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="grid h-7 w-7 place-items-center rounded-full bg-destructive/20 text-destructive hover:bg-destructive/30"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEdit(sec.category, idx)}
                          className="grid h-7 w-7 place-items-center rounded-full border border-hairline hover:border-neon-cyan"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => deleteItem(sec.category, idx)}
                          disabled={saving}
                          className="grid h-7 w-7 place-items-center rounded-full border border-hairline hover:border-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Add new item form */}
              {adding === sec.category && (
                <div className="px-5 py-4 bg-surface/40">
                  <div className="grid gap-3">
                    <input
                      value={newItem.name}
                      onChange={(e) => setNewItem((f) => ({ ...f, name: e.target.value }))}
                      className="w-full rounded-xl border border-hairline bg-surface px-4 py-2.5 text-sm focus:border-neon-cyan"
                      placeholder="Item name"
                    />
                    <input
                      value={newItem.description}
                      onChange={(e) => setNewItem((f) => ({ ...f, description: e.target.value }))}
                      className="w-full rounded-xl border border-hairline bg-surface px-4 py-2.5 text-sm focus:border-neon-cyan"
                      placeholder="Description"
                    />
                    <input
                      type="number"
                      value={newItem.price || ""}
                      onChange={(e) => setNewItem((f) => ({ ...f, price: Number(e.target.value) }))}
                      className="w-32 rounded-xl border border-hairline bg-surface px-4 py-2.5 text-sm focus:border-neon-cyan"
                      placeholder="Price €"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => addItem(sec.category)}
                        disabled={saving}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background"
                      >
                        {saving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Plus className="h-3.5 w-3.5" />
                        )}
                        {saving ? "Saving…" : "Add"}
                      </button>
                      <button
                        onClick={() => setAdding(null)}
                        className="rounded-full border border-hairline px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
