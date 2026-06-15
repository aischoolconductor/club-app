import { Link, useRouterState } from "@tanstack/react-router";
import { Calendar, Ticket, MessagesSquare, User, Sparkles } from "lucide-react";

const tabs = [
  { to: "/", label: "Events", icon: Calendar },
  { to: "/tickets", label: "Tickets", icon: Ticket },
  { to: "/chat", label: "Chat", icon: MessagesSquare },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function ClubHeader() {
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
