import { Link, useRouterState } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { Calendar, Ticket, MessagesSquare, User, Sparkles, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const tabs = [
  { to: "/", label: "Events", icon: Calendar },
  { to: "/tickets", label: "Tickets", icon: Ticket },
  { to: "/chat", label: "Chat", icon: MessagesSquare },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function ClubHeader() {
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : (user?.email?.slice(0, 2).toUpperCase() ?? "?");

  return (
    <header className="sticky top-0 z-40 glass border-b border-hairline">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="relative grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-neon-cyan to-neon-magenta neon-glow">
            <Sparkles className="h-4 w-4 text-background" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-base font-bold tracking-tight">VELVET/NOIR</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Private Club · Est. 2024
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {[
            { to: "/", label: "Events" },
            { to: "/blog", label: "Journal" },
            { to: "/menu", label: "Menu" },
            { to: "/contact", label: "Contact" },
          ].map((l) => (
            <NavLink key={l.to} to={l.to} label={l.label} />
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isLoading ? (
            <div className="h-8 w-8 animate-pulse rounded-full bg-surface-2" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 rounded-full border border-hairline px-3 py-1.5 text-sm transition hover:border-neon-cyan"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-linear-to-br from-neon-cyan to-neon-magenta text-[11px] font-bold text-background">
                  {initials}
                </span>
                <span className="hidden max-w-[120px] truncate sm:inline">
                  {user.name ?? user.email}
                </span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-hairline bg-surface p-2 shadow-xl">
                  <div className="border-b border-hairline px-3 pb-2 mb-1">
                    <div className="text-sm font-medium truncate">{user.name ?? user.email}</div>
                    <div className="text-[10px] text-muted-foreground">{user.email}</div>
                    <span className="mt-1 inline-block chip text-[10px] border-neon-cyan/40 text-neon-cyan">
                      {user.role === "admin" ? "Admin" : "Member"}
                    </span>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                  >
                    <User className="h-4 w-4" /> Profile
                  </Link>
                  <Link
                    to="/tickets"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                  >
                    <Ticket className="h-4 w-4" /> My tickets
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-neon-cyan hover:bg-surface-2"
                    >
                      <Settings className="h-4 w-4" /> Admin panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-surface-2 hover:text-destructive"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/auth/login"
                className="hidden rounded-full border border-hairline px-4 py-2 text-xs font-medium tracking-wide text-muted-foreground transition hover:border-neon-cyan hover:text-foreground sm:inline-block"
              >
                Sign in
              </Link>
              <Link
                to="/auth/register"
                className="rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background neon-glow"
              >
                Invite code
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function NavLink({ to, label }: { to: string; label: string }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
  return (
    <Link
      to={to}
      className={`relative rounded-full px-3.5 py-2 text-sm transition ${
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
      {active && (
        <span className="absolute inset-x-3 -bottom-0.5 h-px bg-linear-to-r from-neon-cyan via-neon-magenta to-transparent" />
      )}
    </Link>
  );
}

export function MobileTabBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline glass md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = t.to === "/" ? pathname === "/" : pathname.startsWith(t.to);
          return (
            <li key={t.to}>
              <Link
                to={t.to}
                className={`flex flex-col items-center gap-1 py-2.5 text-[10px] uppercase tracking-[0.18em] ${
                  active ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                <span
                  className={`grid h-9 w-9 place-items-center rounded-full ${
                    active
                      ? "bg-linear-to-br from-neon-cyan to-neon-magenta text-background neon-glow"
                      : ""
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function ClubFooter() {
  return (
    <footer className="mt-24 border-t border-hairline">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 py-10 text-sm md:grid-cols-4">
        <div>
          <div className="mb-3 font-display text-base font-bold">VELVET/NOIR</div>
          <p className="text-xs text-muted-foreground">
            A private club for night people. By invitation only.
          </p>
        </div>
        <FooterCol
          title="Club"
          links={[
            ["Events", "/"],
            ["Journal", "/blog"],
            ["Menu", "/menu"],
          ]}
        />
        <FooterCol
          title="Members"
          links={[
            ["Sign in", "/auth/login"],
            ["Apply by code", "/auth/register"],
            ["My tickets", "/tickets"],
          ]}
        />
        <FooterCol
          title="Contact"
          links={[
            ["Reach the team", "/contact"],
            ["Admin", "/admin"],
          ]}
        />
      </div>
      <div className="border-t border-hairline px-5 py-4 text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        © 2026 VELVET/NOIR · Members only
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="mb-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        {title}
      </div>
      <ul className="space-y-2">
        {links.map(([label, to]) => (
          <li key={to}>
            <Link to={to} className="text-foreground/85 hover:text-neon-cyan">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
