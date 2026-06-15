import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { trpc } from "@/lib/trpc-client";
import { ArrowLeft, Image as ImageIcon } from "lucide-react";
import { useState, useCallback, useEffect } from "react";

export const Route = createFileRoute("/admin/events/new")({
  head: () => ({ meta: [{ title: "New event — Admin" }] }),
  component: NewEvent,
});

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function NewEvent() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const handleSaveDraft = useCallback(
    async (data: EventFormValues) => {
      setSaving(true);
      try {
        const event = await trpc.events.create.mutate({
          title: data.title,
          slug: data.slug,
          description: data.description || undefined,
          category: data.category || undefined,
          date: data.date,
          end_date: data.end_date || undefined,
          venue: data.venue || undefined,
          address: data.address || undefined,
          capacity: data.capacity || undefined,
          poster_url: data.poster_url || undefined,
          poster_gradient: data.poster_gradient || undefined,
        });
        navigate({ to: "/admin/events/$id", params: { id: event.id } });
      } catch (err) {
        console.error("Failed to create event", err);
      } finally {
        setSaving(false);
      }
    },
    [navigate],
  );

  return (
    <div>
      <Link
        to="/admin/events"
        className="mb-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3 w-3" /> Events
      </Link>
      <AdminTopBar title="Create event" subtitle="Draft" />
      <EventForm onSaveDraft={handleSaveDraft} saving={saving} />
    </div>
  );
}

export interface EventFormValues {
  title: string;
  slug: string;
  description: string;
  category: string;
  date: string;
  end_date: string;
  venue: string;
  address: string;
  capacity: string;
  poster_url: string;
  poster_gradient: string;
}

const EMPTY_FORM: EventFormValues = {
  title: "",
  slug: "",
  description: "",
  category: "",
  date: "",
  end_date: "",
  venue: "",
  address: "",
  capacity: "",
  poster_url: "",
  poster_gradient: "",
};

const CATEGORIES = ["Music", "Art", "Food", "Talk", "Party"] as const;

export function EventForm({
  defaults,
  onSaveDraft,
  onPublish,
  onCancelEvent,
  onDelete,
  saving,
  status,
}: {
  defaults?: Partial<EventFormValues>;
  onSaveDraft?: (data: EventFormValues) => void;
  onPublish?: (data: EventFormValues) => void;
  onCancelEvent?: () => void;
  onDelete?: () => void;
  saving?: boolean;
  status?: string;
}) {
  const [form, setForm] = useState<EventFormValues>({ ...EMPTY_FORM, ...defaults });

  useEffect(() => {
    if (defaults) {
      setForm((prev) => ({ ...prev, ...defaults }));
    }
  }, [defaults]);

  const set = (key: keyof EventFormValues, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title") {
        next.slug = generateSlug(value);
      }
      return next;
    });
  };

  const canSave = form.title.trim() && form.slug.trim() && form.date;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4 rounded-3xl border border-hairline bg-card p-6">
        <EventField
          label="Title"
          value={form.title}
          onChange={(v) => set("title", v)}
          placeholder="Midnight Synth — Analog Night"
        />
        <EventField
          label="Slug"
          value={form.slug}
          onChange={(v) => set("slug", v)}
          placeholder="midnight-synth"
        />
        <div>
          <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Description
          </label>
          <textarea
            rows={6}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Tell members what makes this night unforgettable."
            className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <EventField
            label="Date & time"
            type="datetime-local"
            value={form.date}
            onChange={(v) => set("date", v)}
          />
          <EventField
            label="End date & time"
            type="datetime-local"
            value={form.end_date}
            onChange={(v) => set("end_date", v)}
          />
          <EventField
            label="Venue"
            value={form.venue}
            onChange={(v) => set("venue", v)}
            placeholder="Main Hall · Lower Floor"
          />
          <EventField
            label="Address"
            value={form.address}
            onChange={(v) => set("address", v)}
            placeholder="12 Rue de la Nuit, Paris"
          />
          <EventField
            label="Capacity"
            type="number"
            value={form.capacity}
            onChange={(v) => set("capacity", v)}
          />
          <EventField
            label="Poster URL"
            value={form.poster_url}
            onChange={(v) => set("poster_url", v)}
            placeholder="https://..."
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Category
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set("category", c === form.category ? "" : c)}
                className={`rounded-full border px-3 py-1.5 text-xs ${
                  form.category === c
                    ? "border-transparent bg-gradient-to-r from-neon-cyan to-neon-magenta text-background"
                    : "border-hairline text-muted-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="rounded-3xl border border-hairline bg-card p-6">
          <div className="mb-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Poster
          </div>
          <div
            className="grid aspect-[16/10] place-items-center overflow-hidden rounded-xl border border-dashed border-hairline"
            style={{
              backgroundImage:
                form.poster_gradient || "linear-gradient(135deg, #ff2bd6, #7a00ff, #00e7ff)",
            }}
          >
            <div className="text-center text-background/90">
              <ImageIcon className="mx-auto h-8 w-8" />
              <div className="mt-2 text-xs">Enter poster URL above</div>
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-hairline bg-card p-6 space-y-2">
          {status && (
            <div className="mb-3 text-center">
              <span
                className={`chip ${
                  status === "published"
                    ? "border-neon-cyan/40 text-neon-cyan"
                    : status === "draft"
                      ? "border-hairline"
                      : "border-destructive/40 text-destructive"
                }`}
              >
                {status}
              </span>
            </div>
          )}
          {onPublish && (
            <button
              onClick={() => onPublish(form)}
              disabled={!canSave || saving}
              className="w-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta py-3 text-xs font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-50"
            >
              {saving ? "Saving…" : "Publish"}
            </button>
          )}
          {onSaveDraft && (
            <button
              onClick={() => onSaveDraft(form)}
              disabled={!canSave || saving}
              className="w-full rounded-full border border-hairline py-3 text-xs font-medium disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save as draft"}
            </button>
          )}
          {onCancelEvent && (
            <button
              onClick={onCancelEvent}
              disabled={saving}
              className="w-full rounded-full border border-destructive/30 py-3 text-xs font-medium text-destructive disabled:opacity-50"
            >
              Cancel event
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              disabled={saving}
              className="w-full text-xs text-destructive hover:underline disabled:opacity-50"
            >
              Delete event
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

function EventField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan"
      />
    </div>
  );
}
