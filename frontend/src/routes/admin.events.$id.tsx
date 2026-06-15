import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { events } from "@/lib/mock-data";
import { ArrowLeft } from "lucide-react";
import { EventForm } from "./admin.events.new";

export const Route = createFileRoute("/admin/events/$id")({
  loader: ({ params }) => {
    const e = events.find((x) => x.id === params.id);
    if (!e) throw notFound();
    return e;
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `${loaderData.title} — Admin` : "Event" }] }),
  notFoundComponent: () => <div>Event not found</div>,
  component: EditEvent,
});

function EditEvent() {
  const e = Route.useLoaderData();
  return (
    <div>
      <Link to="/admin/events" className="mb-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3 w-3" /> Events
      </Link>
      <AdminTopBar title={`Edit · ${e.title}`} subtitle={e.status} />
      <EventForm
        defaults={{
          title: e.title,
          description: e.description,
          date: e.date.slice(0, 16),
          location: e.location,
          price: e.price,
          capacity: e.capacity,
          gradient: e.posterGradient,
        }}
      />
    </div>
  );
}
