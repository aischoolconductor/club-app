import { createFileRoute } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { trpc } from "@/lib/trpc-client";
import { Copy, Plus, X, Loader2 } from "lucide-react";
import { useEffect, useState, useCallback } from "react";

type InviteCode = {
  id: string;
  code: string;
  type: string;
  usage_limit: number;
  usage_count: number;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
};

export const Route = createFileRoute("/admin/invite-codes")({
  head: () => ({ meta: [{ title: "Invite codes — Admin" }] }),
  component: InviteCodes,
});

function InviteCodes() {
  const [codes, setCodes] = useState<InviteCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGenerate, setShowGenerate] = useState(false);

  const fetchCodes = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await trpc.auth.listInviteCodes.query({ limit: 100 });
      setCodes(rows);
    } catch (err) {
      console.error("Failed to fetch invite codes", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCodes();
  }, [fetchCodes]);

  const activeCount = codes.filter((c) => c.is_active).length;
  const totalUsed = codes.reduce((s, c) => s + c.usage_count, 0);

  return (
    <div>
      <AdminTopBar
        title="Invite codes"
        subtitle="Access"
        action={
          <button
            onClick={() => setShowGenerate(true)}
            className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background neon-glow"
          >
            <Plus className="h-3.5 w-3.5" /> Generate codes
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Mini label="Codes active" value={String(activeCount)} />
        <Mini label="Total uses" value={String(totalUsed)} />
        <Mini label="Total codes" value={String(codes.length)} />
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-hairline bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Code</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Uses</th>
              <th className="px-5 py-3">Expires</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-muted-foreground">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                </td>
              </tr>
            ) : codes.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-muted-foreground">
                  No invite codes yet. Generate one above.
                </td>
              </tr>
            ) : (
              codes.map((c) => <CodeRow key={c.id} code={c} onRevoke={fetchCodes} />)
            )}
          </tbody>
        </table>
      </div>

      {showGenerate && (
        <GenerateModal onClose={() => setShowGenerate(false)} onGenerated={fetchCodes} />
      )}
    </div>
  );
}

function CodeRow({ code: c, onRevoke }: { code: InviteCode; onRevoke: () => void }) {
  const [revoking, setRevoking] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(c.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  const handleRevoke = async () => {
    if (!confirm(`Revoke code ${c.code}?`)) return;
    setRevoking(true);
    try {
      await trpc.auth.revokeInviteCode.mutate({ id: c.id });
      onRevoke();
    } catch (err) {
      console.error("Failed to revoke code", err);
    } finally {
      setRevoking(false);
    }
  };

  const isExpired = c.expires_at && new Date(c.expires_at) < new Date();
  const isExhausted = c.usage_count >= c.usage_limit;
  const isInactive = !c.is_active || isExpired || isExhausted;

  return (
    <tr className="hover:bg-surface/40">
      <td className="px-5 py-3 font-mono text-sm tracking-[0.1em] text-neon-cyan">{c.code}</td>
      <td className="px-5 py-3 capitalize text-muted-foreground">{c.type}</td>
      <td className="px-5 py-3">
        {c.usage_count}/{c.usage_limit}
      </td>
      <td className="px-5 py-3 text-muted-foreground">
        {c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "Never"}
      </td>
      <td className="px-5 py-3">
        <span
          className={`chip ${
            isInactive
              ? "border-hairline text-muted-foreground"
              : "border-neon-cyan/40 text-neon-cyan"
          }`}
        >
          {isInactive ? "inactive" : "active"}
        </span>
      </td>
      <td className="px-5 py-3 text-right">
        <div className="inline-flex gap-2">
          <button
            onClick={handleCopy}
            className="rounded-full border border-hairline p-1.5 hover:border-neon-cyan"
          >
            {copied ? (
              <span className="text-[10px] text-neon-cyan">OK</span>
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
          {c.is_active && (
            <button
              onClick={handleRevoke}
              disabled={revoking}
              className="rounded-full border border-hairline p-1.5 hover:border-destructive"
            >
              {revoking ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <X className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

function GenerateModal({ onClose, onGenerated }: { onClose: () => void; onGenerated: () => void }) {
  const [type, setType] = useState<"single" | "multi" | "batch">("single");
  const [usageLimit, setUsageLimit] = useState(1);
  const [count, setCount] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<string[]>([]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await trpc.auth.generateInviteCodes.mutate({
        type,
        usage_limit: usageLimit,
        count,
      });
      setGenerated(result.map((c: InviteCode) => c.code));
      onGenerated();
    } catch (err) {
      console.error("Failed to generate codes", err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-hairline bg-surface p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Generate codes</h2>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full border border-hairline hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan"
            >
              <option value="single">Single use</option>
              <option value="multi">Multi use</option>
              <option value="batch">Batch</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Usage limit
            </label>
            <input
              type="number"
              min={1}
              max={10000}
              value={usageLimit}
              onChange={(e) => setUsageLimit(Number(e.target.value))}
              className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan"
            />
          </div>

          <div>
            <label className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Count
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full rounded-xl border border-hairline bg-surface/60 px-4 py-3 text-sm outline-none focus:border-neon-cyan"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating}
            className="w-full rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-40"
          >
            {generating ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Generating…
              </span>
            ) : (
              `Generate ${count} code${count > 1 ? "s" : ""}`
            )}
          </button>

          {generated.length > 0 && (
            <div className="mt-4 rounded-xl border border-neon-cyan/40 bg-surface-2 p-3">
              <div className="text-[10px] uppercase tracking-[0.18em] text-neon-cyan mb-2">
                Generated
              </div>
              <div className="space-y-1">
                {generated.map((code) => (
                  <div
                    key={code}
                    className="flex items-center justify-between font-mono text-sm text-neon-cyan"
                  >
                    <span>{code}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(code)}
                      className="rounded-full border border-hairline p-1 hover:border-neon-cyan"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-hairline bg-card p-5">
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-3xl font-bold">{value}</div>
    </div>
  );
}
