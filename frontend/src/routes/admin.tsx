import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminSidebar } from "@/components/app/admin-sidebar";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — VELVET/NOIR" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="min-w-0 flex-1 px-6 py-8 lg:px-10">
        <Outlet />
      </main>
    </div>
  );
}
