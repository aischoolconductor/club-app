import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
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
import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { EventForm, type EventFormValues } from "./admin.events.new";

type EventWithTickets = NonNullable<Awaited<ReturnType<typeof trpc.events.getById.query>>>;

export const Route = createFileRoute("/admin/events/$id")({
  head: () => ({ meta: [{ title: "Edit Event — Admin" }] }),
  notFoundComponent: () => <div>Event not found</div>,
  component: EditEvent,
});

function formatDateForInput(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toISOString().slice(0, 16);
}

function EditEvent() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventWithTickets | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchEvent = useCallback(async () => {
    setLoading(true);
    try {
      const data = await trpc.events.getById.query({ id });
      if (!data) throw notFound();
      setEvent(data);
    } catch (err) {
      console.error("Failed to fetch event", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  const buildDefaults = (): Partial<EventFormValues> | undefined => {
    if (!event) return undefined;
    return {
      title: event.title,
      slug: event.slug,
      description: event.description ?? "",
      category: event.category ?? "",
      date: formatDateForInput(event.date),
      end_date: event.end_date ? formatDateForInput(event.end_date) : "",
      venue: event.venue ?? "",
      address: event.address ?? "",
      capacity: event.capacity?.toString() ?? "",
      poster_url: event.poster_url ?? "",
      poster_gradient: event.poster_gradient ?? "",
    };
  };

  const handleSaveDraft = async (data: EventFormValues) => {
    setSaving(true);
    try {
      const updated = await trpc.events.update.mutate({
        id,
        data: {
          title: data.title,
          slug: data.slug,
          description: data.description || undefined,
          category: data.category || undefined,
          date: data.date,
          end_date: data.end_date || undefined,
          venue: data.venue || undefined,
          address: data.address || undefined,
          capacity: data.capacity ? Number(data.capacity) : undefined,
          poster_url: data.poster_url || undefined,
          poster_gradient: data.poster_gradient || undefined,
          status: "draft",
        },
      });
      if (updated) setEvent(updated as EventWithTickets);
    } catch (err) {
      console.error("Failed to save event", err);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (data: EventFormValues) => {
    setSaving(true);
    try {
      const updated = await trpc.events.update.mutate({
        id,
        data: {
          title: data.title,
          slug: data.slug,
          description: data.description || undefined,
          category: data.category || undefined,
          date: data.date,
          end_date: data.end_date || undefined,
          venue: data.venue || undefined,
          address: data.address || undefined,
          capacity: data.capacity ? Number(data.capacity) : undefined,
          poster_url: data.poster_url || undefined,
          poster_gradient: data.poster_gradient || undefined,
          status: "published",
        },
      });
      if (updated) setEvent(updated as EventWithTickets);
    } catch (err) {
      console.error("Failed to publish event", err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEvent = async () => {
    setSaving(true);
    try {
      const updated = await trpc.events.update.mutate({
        id,
        data: { status: "cancelled" },
      });
      if (updated) setEvent(updated as EventWithTickets);
    } catch (err) {
      console.error("Failed to cancel event", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await trpc.events.delete.mutate({ id });
      navigate({ to: "/admin/events" });
    } catch (err) {
      console.error("Failed to delete event", err);
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (loading) {
    return (
      <div>
        <Link
          to="/admin/events"
          className="mb-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Events
        </Link>
        <AdminTopBar title="Loading…" subtitle="…" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4 rounded-3xl border border-hairline bg-card p-6">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-32 w-full" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
          <aside className="space-y-4">
            <Skeleton className="h-48 w-full rounded-3xl" />
            <Skeleton className="h-40 w-full rounded-3xl" />
          </aside>
        </div>
      </div>
    );
  }

  if (!event) {
    return <div>Event not found</div>;
  }

  return (
    <div>
      <Link
        to="/admin/events"
        className="mb-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3 w-3" /> Events
      </Link>
      <AdminTopBar title={`Edit · ${event.title}`} subtitle={event.status} />
      <EventForm
        defaults={buildDefaults()}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
        onCancelEvent={handleCancelEvent}
        onDelete={() => setDeleteOpen(true)}
        saving={saving}
        status={event.status}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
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
