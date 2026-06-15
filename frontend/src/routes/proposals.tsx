import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { trpc } from "@/lib/trpc-client";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";

type Proposal = {
  id: string;
  title: string;
  description: string;
  proposed_date: string | null;
  expected_attendees: number | null;
  notes: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export const Route = createFileRoute("/proposals")({
  head: () => ({ meta: [{ title: "My Proposals — VELVET/NOIR" }] }),
  component: ProposalsPage,
});

const statusConfig: Record<
  Proposal["status"],
  { label: string; className: string; icon: typeof Clock }
> = {
  pending: {
    label: "Pending",
    className: "border-neon-cyan/40 text-neon-cyan",
    icon: Clock,
  },
  approved: {
    label: "Approved",
    className: "border-neon-lime/40 text-neon-lime",
    icon: CheckCircle,
  },
  rejected: {
    label: "Rejected",
    className: "border-destructive/40 text-destructive",
    icon: XCircle,
  },
};

function ProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    trpc.proposals.listMyProposals
      .query()
      .then((res: Proposal[]) => setProposals(res))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load proposals"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen pb-32 md:pb-0">
      <ClubHeader />
      <div className="mx-auto max-w-3xl px-5 pt-10">
        <Link
          to="/profile"
          className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Back to profile
        </Link>

        <div className="mb-6">
          <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Proposals
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">My event ideas</h1>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-2xl border border-hairline bg-card p-5">
                <Skeleton className="mb-2 h-5 w-48" />
                <Skeleton className="h-4 w-72" />
                <Skeleton className="mt-3 h-6 w-24 rounded-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-destructive/30 bg-card p-8 text-center">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        ) : proposals.length === 0 ? (
          <div className="rounded-3xl border border-hairline bg-card p-10 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-surface-2">
              <Clock className="h-6 w-6 text-muted-foreground" />
            </div>
            <h2 className="font-display text-lg font-bold">No proposals yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Got an idea for an event? Pitch it from your profile page.
            </p>
            <Link
              to="/profile"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-background neon-glow"
            >
              Propose an event
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {proposals.map((p) => {
              const cfg = statusConfig[p.status];
              const Icon = cfg.icon;
              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-hairline bg-card p-5 transition hover:border-neon-cyan/40"
                >
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-bold">{p.title}</h3>
                    <span className={`chip shrink-0 ${cfg.className}`}>
                      <Icon className="h-3 w-3" /> {cfg.label}
                    </span>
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
                </div>
              );
            })}
          </div>
        )}
      </div>
      <MobileTabBar />
    </div>
  );
}
