import { createFileRoute } from "@tanstack/react-router";
import { ClubHeader, ClubFooter, MobileTabBar } from "@/components/app/club-chrome";
import { Mail, Phone, MapPin } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact — VELVET/NOIR" }] }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto grid max-w-5xl gap-10 px-5 pt-10 md:grid-cols-[1fr_360px]">
        <div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Reach the team</div>
          <h1 className="mt-1 font-display text-5xl font-bold tracking-tight md:text-6xl">
            Talk to <span className="neon-text">the concierge</span>.
          </h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Press, partnerships, private events, or a question about your invite — leave a note and we'll come back within 24 hours.
          </p>

          <form className="mt-10 grid gap-4 rounded-3xl border border-hairline bg-card p-6">
            <Field label="Your name" />
            <Field label="Email" type="email" />
            <Field label="Subject" />
            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Message</label>
              <textarea rows={5} className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-2.5 text-sm outline-none focus:border-neon-cyan" />
            </div>
            <button className="mt-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-5 py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow">
              Send message
            </button>
          </form>
        </div>

        <aside className="md:mt-24 space-y-3 text-sm">
          <Info icon={MapPin} label="Address" value="14 Rue de l'Ombre · Paris 75002" />
          <Info icon={Mail} label="Email" value="concierge@velvetnoir.club" />
          <Info icon={Phone} label="Phone" value="+33 1 82 88 14 02" />
          <div className="rounded-2xl border border-hairline bg-card p-4 text-xs text-muted-foreground">
            <div className="mb-1 font-medium text-foreground">Hours</div>
            Wed–Sat · 19:00 — late<br />Sunday brunch · 11:00 — 16:00<br />Closed Mon–Tue
          </div>
        </aside>
      </div>
      <ClubFooter />
      <MobileTabBar />
    </div>
  );
}

function Field({ label, type = "text" }: { label: string; type?: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</label>
      <input type={type} className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-2.5 text-sm outline-none focus:border-neon-cyan" />
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-hairline bg-card p-4">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="mt-1 font-medium">{value}</div>
    </div>
  );
}
