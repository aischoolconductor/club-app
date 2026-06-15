import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { trpc } from "@/lib/trpc-client";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, XCircle, Clock, Loader2, FileText } from "lucide-react";

type AdminProposal = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  proposed_date: string | null;
  expected_attendees: number | null;
  notes: string | null;
  status: "pending" | "approved" | "rejected";
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  proposer_name: string | null;
  proposer_avatar: string | null;
};

export const Route = createFileRoute("/admin/proposals")({
  head: () => ({ meta: [{ title: "Proposals — Admin" }] }),
  component: AdminProposalsPage,
});

function AdminProposalsPage() {
  const [proposals, setProposals] = useState<AdminProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState<string | null>(null);

  const fetchProposals = () => {
    setLoading(true);
    trpc.proposals.listAllProposals
      .query()
      .then((res: AdminProposal[]) => setProposals(res))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load proposals"),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProposals();
  }, []);

  const handleReview = async (proposalId: string, status: "approved" | "rejected") => {
    setReviewing(proposalId);
    try {
      await trpc.proposals.reviewProposal.mutate({ proposalId, status });
      setProposals((prev) => prev.map((p) => (p.id === proposalId ? { ...p, status } : p)));
    } catch (err: unknown) {
      // silently fail; state unchanged
    } finally {
      setReviewing(null);
    }
  };

  const statusChip = (status: AdminProposal["status"]) => {
    switch (status) {
      case "approved":
        return (
          <span className="chip border-neon-lime/40 text-neon-lime">
            <CheckCircle className="h-3 w-3" /> Approved
          </span>
        );
      case "rejected":
        return (
          <span className="chip border-destructive/40 text-destructive">
            <XCircle className="h-3 w-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="chip border-neon-cyan/40 text-neon-cyan">
            <Clock className="h-3 w-3" /> Pending
          </span>
        );
    }
  };

  return (
    <div>
      <AdminTopBar subtitle="Content" title="Event Proposals" />

      {error && (
        <div className="mb-6 rounded-2xl border border-destructive/30 bg-card p-4">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-hairline bg-card p-5">
              <Skeleton className="mb-2 h-5 w-56" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="mt-3 h-8 w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : proposals.length === 0 ? (
        <div className="rounded-3xl border border-hairline bg-card p-10 text-center">
          <FileText className="mx-auto h-8 w-8 text-muted-foreground/40" />
          <h2 className="mt-3 font-display text-lg font-bold">No proposals yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            When members submit event ideas, they&apos;ll appear here for review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {proposals.map((p) => (
            <div key={p.id} className="rounded-2xl border border-hairline bg-card p-5">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold">{p.title}</h3>
                  {p.proposer_name && (
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <div className="grid h-5 w-5 place-items-center rounded-full bg-surface-2 text-[8px] font-bold">
                        {(p.proposer_name ?? "?")
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </div>
                      {p.proposer_name}
                    </div>
                  )}
                </div>
                {statusChip(p.status)}
              </div>

              <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {p.proposed_date && (
                  <span>
                    {new Date(p.proposed_date).toLocaleDateString("en", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                )}
                {p.expected_attendees && <span>~{p.expected_attendees} guests</span>}
                <span>
                  Submitted{" "}
                  {new Date(p.created_at).toLocaleDateString("en", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>

              {p.notes && (
                <div className="mt-3 rounded-xl border border-hairline bg-surface/60 p-3 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Notes: </span>
                  {p.notes}
                </div>
              )}

              {p.status === "pending" && (
                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => handleReview(p.id, "approved")}
                    disabled={reviewing === p.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-neon-lime to-neon-cyan px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background disabled:opacity-50"
                  >
                    {reviewing === p.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle className="h-3.5 w-3.5" />
                    )}
                    Approve
                  </button>
                  <button
                    onClick={() => handleReview(p.id, "rejected")}
                    disabled={reviewing === p.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-destructive/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-destructive hover:bg-destructive/10 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
