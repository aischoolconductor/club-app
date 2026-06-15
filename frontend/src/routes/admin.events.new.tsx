import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { ArrowLeft, Image as ImageIcon } from "lucide-react";

export const Route = createFileRoute("/admin/events/new")({
  head: () => ({ meta: [{ title: "New event — Admin" }] }),
  component: NewEvent,
});

function NewEvent() {
  return (
    <div>
      <Link to="/admin/events" className="mb-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3 w-3" /> Events
      </Link>
      <AdminTopBar title="Create event" subtitle="Draft" />
      <EventForm />
    </div>
  );
}

export function EventForm({ defaults }: { defaults?: { title?: string; description?: string; date?: string; price?: number; capacity?: number; location?: string; gradient?: string } } = {}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4 rounded-3xl border border-hairline bg-card p-6">
        <Field label="Title" defaultValue={defaults?.title ?? ""} placeholder="Midnight Synth — Analog Night" />
        <div>
          <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Description</label>
          <textarea rows={6} defaultValue={defaults?.description ?? ""} placeholder="Tell members what makes this night unforgettable." className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date & time" type="datetime-local" defaultValue={defaults?.date ?? "2026-06-30T22:00"} />
          <Field label="Location" defaultValue={defaults?.location ?? ""} placeholder="Main Hall · Lower Floor" />
          <Field label="Price (€)" type="number" defaultValue={defaults?.price?.toString() ?? "0"} />
          <Field label="Capacity" type="number" defaultValue={defaults?.capacity?.toString() ?? "100"} />
        </div>
        <div>
          <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Category</label>
          <div className="flex flex-wrap gap-2">
            {["Music", "Art", "Food", "Talk", "Party"].map((c, i) => (
              <button key={c} className={`rounded-full border px-3 py-1.5 text-xs ${i === 0 ? "border-transparent bg-gradient-to-r from-neon-cyan to-neon-magenta text-background" : "border-hairline text-muted-foreground"}`}>{c}</button>
            ))}
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="rounded-3xl border border-hairline bg-card p-6">
          <div className="mb-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Poster</div>
          <div className="grid aspect-[16/10] place-items-center overflow-hidden rounded-xl border border-dashed border-hairline" style={{ backgroundImage: defaults?.gradient ?? "linear-gradient(135deg,#ff2bd6,#7a00ff,#00e7ff)" }}>
            <div className="text-center text-background/90">
              <ImageIcon className="mx-auto h-8 w-8" />
              <div className="mt-2 text-xs">Drag & drop or click to upload</div>
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-hairline bg-card p-6 space-y-2">
          <button className="w-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta py-3 text-xs font-semibold uppercase tracking-wider text-background neon-glow">Publish</button>
          <button className="w-full rounded-full border border-hairline py-3 text-xs font-medium">Save as draft</button>
          <button className="w-full text-xs text-destructive hover:underline">Delete event</button>
        </div>
      </aside>
    </div>
  );
}

function Field({ label, defaultValue, type = "text", placeholder }: { label: string; defaultValue?: string; type?: string; placeholder?: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</label>
      <input type={type} defaultValue={defaultValue} placeholder={placeholder} className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan" />
    </div>
  );
}
