import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CalendarDays,
  KeyRound,
  Users2,
  LineChart,
  Newspaper,
  Gift,
  UtensilsCrossed,
  Palette,
  Settings,
  Sparkles,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean };
const nav: NavItem[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/events", label: "Events", icon: CalendarDays },
  { to: "/admin/invite-codes", label: "Invite codes", icon: KeyRound },
  { to: "/admin/users", label: "Users", icon: Users2 },
  { to: "/admin/sales", label: "Ticket sales", icon: LineChart },
  { to: "/admin/blog", label: "Journal", icon: Newspaper },
  { to: "/admin/loyalty", label: "Loyalty", icon: Gift },
  { to: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { to: "/admin/branding", label: "Branding", icon: Palette },
  { to: "/admin/settings", label: "Settings", icon: Settings },
] as const;

export function AdminSidebar() {
  const { user, logout } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : (user?.email?.slice(0, 2).toUpperCase() ?? "A");

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-hairline bg-surface/60 px-4 py-5 lg:flex">
      <Link to="/admin" className="mb-6 flex items-center gap-2.5 px-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-neon-cyan to-neon-magenta">
          <Sparkles className="h-4 w-4 text-background" />
        </div>
        <div className="leading-tight">
          <div className="font-display text-sm font-bold">VELVET/NOIR</div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Admin Console
          </div>
        </div>
      </Link>
      <nav className="flex-1 space-y-0.5">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-linear-to-r from-neon-cyan/15 to-neon-magenta/15 text-foreground"
                  : "text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-neon-cyan" : ""}`} />
              <span>{item.label}</span>
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-neon-magenta pulse-dot" />
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-4 rounded-2xl border border-hairline bg-surface-2 p-3 text-xs">
        <div className="mb-2 flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-linear-to-br from-neon-magenta to-neon-violet text-xs font-bold">
            {initials}
          </div>
          <div>
            <div className="font-medium text-foreground">
              {user?.name ?? user?.email ?? "Admin"}
            </div>
            <div className="text-[10px] text-muted-foreground">Admin</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-muted-foreground hover:text-destructive"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </div>
    </aside>
  );
}

export function AdminTopBar({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          {subtitle ?? "Admin"}
        </div>
        <h1 className="mt-1 truncate font-display text-3xl font-bold tracking-tight">{title}</h1>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
