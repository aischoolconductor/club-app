import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { trpc } from "@/lib/trpc-client";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

type EventRow = Awaited<ReturnType<typeof trpc.events.listAll.query>>[number];

export const Route = createFileRoute("/admin/events")({
  head: () => ({ meta: [{ title: "Events — Admin" }] }),
  component: AdminEvents,
});

const STATUS_TABS = ["All", "Published", "Draft", "Cancelled"] as const;
type StatusFilter = (typeof STATUS_TABS)[number];

function statusToFilter(s: StatusFilter): "published" | "draft" | "cancelled" | undefined {
  if (s === "All") return undefined;
  return s.toLowerCase() as "published" | "draft" | "cancelled";
}

function AdminEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchEvents = async (status?: "published" | "draft" | "cancelled") => {
    setLoading(true);
    try {
      const rows = await trpc.events.listAll.query({ status, limit: 100 });
      setEvents(rows);
    } catch (err) {
      console.error("Failed to fetch events", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(statusToFilter(statusFilter));
  }, [statusFilter]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await trpc.events.delete.mutate({ id: deleteId });
      setEvents((prev) => prev.filter((e) => e.id !== deleteId));
      setDeleteId(null);
    } catch (err) {
      console.error("Failed to delete event", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminTopBar
        title="Events"
        subtitle="Manage"
        action={
          <Link
            to="/admin/events/new"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background neon-glow"
          >
            <Plus className="h-3.5 w-3.5" /> Create event
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 rounded-full border border-hairline bg-surface/60 px-3 py-2 text-xs text-muted-foreground">
          <Search className="h-3.5 w-3.5" />
          <input placeholder="Search events…" className="w-48 bg-transparent outline-none" />
        </div>
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-full border px-3 py-1.5 text-xs ${
              statusFilter === s
                ? "border-transparent bg-gradient-to-r from-neon-cyan to-neon-magenta text-background"
                : "border-hairline text-muted-foreground"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-hairline bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Event</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Venue</th>
              <th className="px-5 py-3">Capacity</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-3">
                      <Skeleton className="h-10 w-48" />
                    </td>
                    <td className="px-5 py-3">
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className="px-5 py-3">
                      <Skeleton className="h-4 w-28" />
                    </td>
                    <td className="px-5 py-3">
                      <Skeleton className="h-4 w-16" />
                    </td>
                    <td className="px-5 py-3">
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </td>
                    <td className="px-5 py-3">
                      <Skeleton className="h-4 w-12" />
                    </td>
                  </tr>
                ))
              : events.map((e) => (
                  <tr key={e.id} className="hover:bg-surface/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-base font-bold text-white/80"
                          style={{
                            backgroundImage: e.poster_gradient
                              ? e.poster_gradient
                              : "linear-gradient(135deg, #ff2bd6, #7a00ff, #00e7ff)",
                          }}
                        >
                          {e.title.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium">{e.title}</div>
                          <div className="text-xs text-muted-foreground">{e.venue ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {new Date(e.date).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{e.venue ?? "—"}</td>
                    <td className="px-5 py-3">{e.capacity ?? "—"}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`chip ${
                          e.status === "published"
                            ? "border-neon-cyan/40 text-neon-cyan"
                            : e.status === "draft"
                              ? "border-hairline"
                              : "border-destructive/40 text-destructive"
                        }`}
                      >
                        {e.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to="/admin/events/$id"
                          params={{ id: e.id }}
                          className="text-xs text-neon-cyan hover:underline"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => setDeleteId(e.id)}
                          className="text-xs text-destructive hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete event</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The event and all associated data will be permanently
              removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
