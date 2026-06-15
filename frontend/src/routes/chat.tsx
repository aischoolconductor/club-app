import { createFileRoute } from "@tanstack/react-router";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { chatMessages } from "@/lib/mock-data";
import { Send, Users } from "lucide-react";

export const Route = createFileRoute("/chat")({
  head: () => ({ meta: [{ title: "Community — VELVET/NOIR" }] }),
  component: ChatPage,
});

function ChatPage() {
  return (
    <div className="min-h-screen pb-32 md:pb-0">
      <ClubHeader />
      <div className="mx-auto flex h-[calc(100vh-72px)] max-w-3xl flex-col px-5 pt-6">
        <div className="flex items-center justify-between border-b border-hairline pb-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Community</div>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">Tonight's floor</h1>
          </div>
          <div className="chip border-neon-cyan/40 text-neon-cyan">
            <span className="h-1.5 w-1.5 rounded-full bg-neon-cyan pulse-dot" /> <Users className="h-3 w-3" /> 24 online
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto py-6">
          {chatMessages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.me ? "flex-row-reverse" : ""}`}>
              <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold ${
                m.admin ? "bg-gradient-to-br from-neon-magenta to-neon-violet text-background"
                  : m.me ? "bg-gradient-to-br from-neon-cyan to-neon-violet text-background"
                  : "bg-surface-2 text-foreground"
              }`}>{m.initials}</div>
              <div className={`max-w-[78%] ${m.me ? "items-end" : ""}`}>
                <div className={`mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground ${m.me ? "justify-end" : ""}`}>
                  <span>{m.author}</span>
                  {m.admin && <span className="chip border-neon-magenta/40 text-neon-magenta">Admin</span>}
                  <span>· {m.time}</span>
                </div>
                <div className={`rounded-2xl px-4 py-2.5 text-sm ${
                  m.me ? "bg-gradient-to-br from-neon-cyan to-neon-magenta text-background"
                       : "border border-hairline bg-surface/70"
                }`}>{m.text}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-hairline pt-4 pb-6">
          <div className="flex items-center gap-2 rounded-full border border-hairline bg-surface/60 px-2 py-1.5">
            <input placeholder="Say hello to the room…" className="flex-1 bg-transparent px-3 py-1.5 text-sm outline-none placeholder:text-muted-foreground" />
            <button className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-neon-cyan to-neon-magenta text-background">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <MobileTabBar />
    </div>
  );
}
