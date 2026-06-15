import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { Sparkles, Upload, Save, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc-client";
import type { ClubBranding, ClubInfo } from "@/lib/club-config";
import { DEFAULT_BRANDING } from "@/lib/club-config";

export const Route = createFileRoute("/admin/branding")({
  head: () => ({ meta: [{ title: "Branding — Admin" }] }),
  component: Branding,
});

const presets = [
  { name: "Neon", primary: "#00e7ff", accent: "#ff2bd6" },
  { name: "Noir & Gold", primary: "#c9a84c", accent: "#f0d78c" },
  { name: "Midnight Burgundy", primary: "#8b1e3f", accent: "#d4a373" },
  { name: "Emerald Glass", primary: "#0d7a5f", accent: "#c9a84c" },
];

function Branding() {
  const [p, setP] = useState(presets[0]);
  const [name, setName] = useState("VELVET/NOIR");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load current branding from API
  useEffect(() => {
    trpc.clubs.getClub
      .query()
      .then((club: ClubInfo) => {
        if (club) {
          setName(club.name);
          setP({
            name: "Custom",
            primary: club.branding.primary_color,
            accent: club.branding.accent_color,
          });
        }
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      await trpc.clubs.updateBranding.mutate({
        logo_url: null,
        favicon_url: null,
        primary_color: p.primary,
        accent_color: p.accent,
        font_heading: "Space Grotesk",
        font_body: "Inter",
        club_tagline: null,
      });
      await trpc.clubs.updateClub.mutate({ name });
    } catch (e) {
      console.error("Failed to save branding", e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <AdminTopBar title="Branding" subtitle="White-label" />
      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="space-y-6 rounded-3xl border border-hairline bg-card p-6">
          <div>
            <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Club name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan"
            />
          </div>
          <div>
            <div className="mb-1.5 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Logo
            </div>
            <div className="flex items-center gap-4">
              <div
                className="grid h-16 w-16 place-items-center rounded-2xl text-background"
                style={{ background: `linear-gradient(135deg, ${p.primary}, ${p.accent})` }}
              >
                <Sparkles className="h-6 w-6" />
              </div>
              <button className="inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-xs hover:border-neon-cyan">
                <Upload className="h-3.5 w-3.5" /> Upload logo
              </button>
            </div>
          </div>
          <div>
            <div className="mb-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Theme presets
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {presets.map((pre) => (
                <button
                  key={pre.name}
                  onClick={() => setP(pre)}
                  className={`rounded-2xl border p-3 text-left transition ${p.name === pre.name ? "border-neon-cyan" : "border-hairline"}`}
                >
                  <div
                    className="h-10 w-full rounded-lg"
                    style={{ background: `linear-gradient(135deg, ${pre.primary}, ${pre.accent})` }}
                  />
                  <div className="mt-2 text-xs font-medium">{pre.name}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Color label="Primary" value={p.primary} onChange={(v) => setP({ ...p, primary: v })} />
            <Color label="Accent" value={p.accent} onChange={(v) => setP({ ...p, accent: v })} />
          </div>
          <label className="flex items-center justify-between rounded-2xl border border-hairline bg-surface/60 px-4 py-3 text-sm">
            <span>Enable dark mode by default</span>
            <input
              type="checkbox"
              defaultChecked
              className="h-4 w-8 appearance-none rounded-full bg-surface-2 transition checked:bg-neon-cyan"
            />
          </label>
        </div>

        <aside className="rounded-3xl border border-hairline bg-card p-6">
          <div className="mb-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Live preview
          </div>
          <div className="overflow-hidden rounded-2xl border border-hairline bg-background">
            <div className="flex items-center gap-3 border-b border-hairline px-4 py-3">
              <div
                className="grid h-8 w-8 place-items-center rounded-lg text-background"
                style={{ background: `linear-gradient(135deg, ${p.primary}, ${p.accent})` }}
              >
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="font-display text-sm font-bold">{name}</div>
            </div>
            <div
              className="relative h-32"
              style={{ background: `linear-gradient(135deg, ${p.primary}, ${p.accent})` }}
            >
              <div className="absolute inset-0 scanlines" />
              <div className="absolute inset-0 bg-background/30" />
            </div>
            <div className="p-4">
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                SAT · 14 JUN · 22:00
              </div>
              <div className="mt-1 font-display text-lg font-bold">Midnight Synth</div>
              <button
                className="mt-3 w-full rounded-full py-2.5 text-xs font-semibold uppercase tracking-wider text-background"
                style={{ background: `linear-gradient(135deg, ${p.primary}, ${p.accent})` }}
              >
                Buy ticket · €45
              </button>
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="mt-4 w-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta py-3 text-xs font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-50"
          >
            {saving ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving...
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <Save className="h-3.5 w-3.5" /> Publish branding
              </span>
            )}
          </button>
        </aside>
      </div>
    </div>
  );
}

function Color({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-xl border border-hairline bg-surface/60 px-3 py-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-10 cursor-pointer rounded-md border-0 bg-transparent p-0"
        />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-transparent font-mono text-sm outline-none"
        />
      </div>
    </div>
  );
}
