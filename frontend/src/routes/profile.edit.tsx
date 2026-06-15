import { createFileRoute, Link } from "@tanstack/react-router";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/profile/edit")({
  head: () => ({ meta: [{ title: "Edit profile" }] }),
  component: EditProfile,
});

function EditProfile() {
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-xl px-5 pt-10">
        <Link to="/profile" className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3 w-3" /> Profile
        </Link>
        <h1 className="font-display text-3xl font-bold tracking-tight">Edit profile</h1>

        <div className="mt-8 space-y-6 rounded-3xl border border-hairline bg-card p-6">
          <div className="flex items-center gap-5">
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-magenta font-display text-3xl font-bold text-background">IV</div>
            <button className="rounded-full border border-hairline px-4 py-2 text-xs hover:border-neon-cyan">Upload new photo</button>
          </div>

          <Field label="Name" defaultValue="Iris Volkova" />
          <Field label="Email" defaultValue="iris@volkova.io" disabled />
          <Field label="Phone (optional)" defaultValue="+33 6 12 34 56 78" />
          <div>
            <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Bio</label>
            <textarea
              rows={3}
              defaultValue="Lives in the calendar of the night."
              className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-2.5 text-sm outline-none focus:border-neon-cyan"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <button className="text-xs text-destructive hover:underline">Delete account</button>
            <div className="flex gap-2">
              <Link to="/profile" className="rounded-full border border-hairline px-5 py-2.5 text-xs">Cancel</Link>
              <button className="rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-background">Save</button>
            </div>
          </div>
        </div>
      </div>
      <MobileTabBar />
    </div>
  );
}

function Field({ label, defaultValue, disabled }: { label: string; defaultValue: string; disabled?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</label>
      <input
        defaultValue={defaultValue}
        disabled={disabled}
        className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-2.5 text-sm outline-none focus:border-neon-cyan disabled:opacity-60"
      />
    </div>
  );
}
