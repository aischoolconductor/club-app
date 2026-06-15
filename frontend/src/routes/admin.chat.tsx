import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminTopBar } from "@/components/app/admin-sidebar";
import { trpc } from "@/lib/trpc-client";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, Ban, MessageSquare, Loader2 } from "lucide-react";

interface CommunityMsg {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar: string | null;
  sender_initials: string;
  text: string;
  created_at: string;
}

export const Route = createFileRoute("/admin/chat")({
  head: () => ({ meta: [{ title: "Chat Moderation — Admin" }] }),
  component: AdminChatPage,
});

function AdminChatPage() {
  const [messages, setMessages] = useState<CommunityMsg[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = () => {
    setLoading(true);
    trpc.chat.getCommunityMessages
      .query({ limit: 100 })
      .then((msgs: CommunityMsg[]) => setMessages(msgs.reverse()))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load messages"),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDelete = async (msgId: string) => {
    try {
      // Backend delete endpoint not yet available — remove locally as placeholder
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
    } catch {
      // ignore
    }
  };

  const handleBanUser = async (userId: string) => {
    // Ban endpoint not yet implemented on backend
    alert(`Ban user ${userId} — endpoint not yet available`);
  };

  return (
    <div>
      <AdminTopBar
        subtitle="Moderation"
        title="Chat"
        action={
          <button
            onClick={fetchMessages}
            className="inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-xs font-medium hover:border-neon-cyan"
          >
            <Loader2 className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      {error && (
        <div className="mb-6 rounded-2xl border border-destructive/30 bg-card p-4">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <div className="rounded-3xl border border-hairline bg-card">
        <div className="divide-y divide-hairline">
          {loading ? (
            [1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-start gap-4 p-5">
                <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-64" />
                </div>
              </div>
            ))
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <MessageSquare className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No community messages yet.</p>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="group flex items-start gap-4 p-5 transition hover:bg-surface/40"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-bold">
                  {m.sender_initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2 text-xs">
                    <span className="font-medium">{m.sender_name}</span>
                    <span className="text-muted-foreground">
                      {new Date(m.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/85">{m.text}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 opacity-0 transition group-hover:opacity-100">
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-hairline text-muted-foreground hover:border-destructive/40 hover:text-destructive"
                    title="Delete message"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleBanUser(m.sender_id)}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-hairline text-muted-foreground hover:border-destructive/40 hover:text-destructive"
                    title="Ban user from chat"
                  >
                    <Ban className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
