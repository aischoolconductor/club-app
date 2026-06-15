import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ClubHeader, ClubFooter, MobileTabBar } from "@/components/app/club-chrome";
import { Mail, Phone, MapPin, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact — VELVET/NOIR" }] }),
  component: ContactPage,
});

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const clubInfo = {
  address: "14 Rue de l'Ombre · Paris 75002",
  email: "concierge@velvetnoir.club",
  phone: "+33 1 82 88 14 02",
  hours: ["Wed–Sat · 19:00 — late", "Sunday brunch · 11:00 — 16:00", "Closed Mon–Tue"],
};

function ContactPage() {
  const [form, setForm] = useState<FormState>({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const update =
    (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) return;

    setSending(true);
    // Simulate API call — in production, POST to backend
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    setSent(true);
    toast.success("Message sent — we'll reply within 24 hours.");
  };

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <ClubHeader />
      <div className="mx-auto grid max-w-5xl gap-10 px-5 pt-10 md:grid-cols-[1fr_360px]">
        <div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Reach the team
          </div>
          <h1 className="mt-1 font-display text-5xl font-bold tracking-tight md:text-6xl">
            Talk to <span className="neon-text">the concierge</span>.
          </h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Press, partnerships, private events, or a question about your invite — leave a note and
            we'll come back within 24 hours.
          </p>

          {sent ? (
            <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-neon-cyan/30 bg-card p-12 text-center">
              <CheckCircle2 className="h-12 w-12 text-neon-lime" />
              <h3 className="mt-4 font-display text-xl font-semibold">Message received</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Our concierge team will respond within 24 hours. Keep an eye on your inbox.
              </p>
              <button
                onClick={() => {
                  setSent(false);
                  setForm({ name: "", email: "", subject: "", message: "" });
                }}
                className="mt-6 rounded-full border border-hairline px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-10 grid gap-4 rounded-3xl border border-hairline bg-card p-6"
            >
              <Field label="Your name" value={form.name} onChange={update("name")} />
              <Field label="Email" type="email" value={form.email} onChange={update("email")} />
              <Field label="Subject" value={form.subject} onChange={update("subject")} />
              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Message
                </label>
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={update("message")}
                  className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-2.5 text-sm outline-none focus:border-neon-cyan transition-colors"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-5 py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-60"
              >
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                  </>
                ) : (
                  "Send message"
                )}
              </button>
            </form>
          )}
        </div>

        <aside className="md:mt-24 space-y-3 text-sm">
          <Info icon={MapPin} label="Address" value={clubInfo.address} />
          <Info icon={Mail} label="Email" value={clubInfo.email} />
          <Info icon={Phone} label="Phone" value={clubInfo.phone} />
          <div className="rounded-2xl border border-hairline bg-card p-4 text-xs text-muted-foreground">
            <div className="mb-1 font-medium text-foreground">Hours</div>
            {clubInfo.hours.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </aside>
      </div>
      <ClubFooter />
      <MobileTabBar />
    </div>
  );
}

function Field({
  label,
  type = "text",
  value,
  onChange,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-2.5 text-sm outline-none focus:border-neon-cyan transition-colors"
      />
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
