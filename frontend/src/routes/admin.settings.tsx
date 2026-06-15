import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({ meta: [{ title: "Settings — Admin" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div>
      <AdminTopBar title="Settings" subtitle="Instance" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="General">
          <Row label="Instance name" value="velvetnoir.club" />
          <Row label="Region" value="Europe · fra1" />
          <Row label="Timezone" value="Europe/Paris (UTC+2)" />
          <Row label="Currency" value="EUR (€)" />
        </Card>
        <Card title="Payments">
          <Row label="Stripe account" value="acct_1Q…NoB" status="Connected" />
          <Row label="Refund window" value="48 hours before event" />
          <Row label="Platform fee" value="2.5% + €0.30" />
        </Card>
        <Card title="Notifications">
          <Row label="Push notifications" value="Enabled" status="On" />
          <Row label="Member emails" value="Daily digest at 09:00" />
          <Row label="Reminder before event" value="24h, 2h" />
        </Card>
        <Card title="Danger zone" tone="danger">
          <button className="w-full rounded-full border border-destructive/50 px-4 py-3 text-xs font-medium text-destructive hover:bg-destructive/10">Reset all branding</button>
          <button className="w-full rounded-full border border-destructive/50 px-4 py-3 text-xs font-medium text-destructive hover:bg-destructive/10">Archive instance</button>
        </Card>
      </div>
    </div>
  );
}

function Card({ title, tone, children }: { title: string; tone?: "danger"; children: React.ReactNode }) {
  return (
    <div className={`rounded-3xl border bg-card p-6 ${tone === "danger" ? "border-destructive/30" : "border-hairline"}`}>
      <h2 className={`mb-4 font-display text-lg font-bold ${tone === "danger" ? "text-destructive" : ""}`}>{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Row({ label, value, status }: { label: string; value: string; status?: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm">
      <div>
        <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
        <div className="font-medium">{value}</div>
      </div>
      {status && <span className="chip border-neon-cyan/40 text-neon-cyan">{status}</span>}
    </div>
  );
}
