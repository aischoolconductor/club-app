import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef, useCallback } from "react";
import { ClubHeader, MobileTabBar } from "@/components/app/club-chrome";
import { trpc } from "@/lib/trpc-client";
import { createChatSocket } from "@/lib/chat-socket";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, Users, Loader2, LogIn } from "lucide-react";

interface ChatMsg {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar: string | null;
  sender_initials: string;
  text: string;
  created_at: string;
}

export const Route = createFileRoute("/chat")({
  head: () => ({ meta: [{ title: "Community — VELVET/NOIR" }] }),
  component: ChatPage,
});

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

function formatChatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function ChatPage() {
  const token = getToken();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [online, setOnline] = useState<number | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Fetch history
  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    trpc.chat.getCommunityMessages
      .query({ limit: 50 })
      .then((msgs: ChatMsg[]) => {
        if (cancelled) return;
        setMessages(msgs.reverse());
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load messages");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  // WebSocket
  useEffect(() => {
    if (!token) return;
    const ws = createChatSocket(token);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "online_count") {
          setOnline(data.count);
        } else if (data.type === "community" || data.id) {
          const msg: ChatMsg = data.type === "community" ? (data.message ?? data) : data;
          setMessages((prev) => [...prev, msg]);
        }
      } catch {
        // ignore malformed messages
      }
    };

    ws.onopen = () => {
      /* connected */
    };
    ws.onclose = () => {
      /* disconnected */
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [token]);

  // Auto-scroll on new messages
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || !token || sending) return;
    setSending(true);
    try {
      await trpc.chat.sendCommunityMessage.mutate({ text: trimmed });
      wsRef.current?.send(JSON.stringify({ type: "community", text: trimmed }));
      setText("");
    } catch (err: unknown) {
      // message may have been sent via WS already; ignore duplicate error
      setText("");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Not authenticated
  if (!token) {
    return (
      <div className="min-h-screen pb-32 md:pb-0">
        <ClubHeader />
        <div className="grid min-h-[60vh] place-items-center px-5">
          <div className="max-w-sm text-center">
            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-surface-2">
              <LogIn className="h-7 w-7 text-muted-foreground" />
            </div>
            <h1 className="font-display text-2xl font-bold">Sign in to join the chat</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Members can chat with the community during events and after-hours.
            </p>
            <Link
              to="/auth/login"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-magenta px-6 py-3 text-sm font-semibold uppercase tracking-wider text-background neon-glow"
            >
              <LogIn className="h-4 w-4" /> Sign in
            </Link>
          </div>
        </div>
        <MobileTabBar />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 md:pb-0">
      <ClubHeader />
      <div className="mx-auto flex h-[calc(100vh-72px)] max-w-3xl flex-col px-5 pt-6">
        <div className="flex items-center justify-between border-b border-hairline pb-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Community
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">Tonight's floor</h1>
          </div>
          <div className="chip border-neon-cyan/40 text-neon-cyan">
            <span className="h-1.5 w-1.5 rounded-full bg-neon-cyan pulse-dot" />{" "}
            <Users className="h-3 w-3" /> {online != null ? `${online} online` : "..."}
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto py-6">
          {loading ? (
            <>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-10 w-64 rounded-2xl" />
                  </div>
                </div>
              ))}
            </>
          ) : error ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-muted-foreground">
                Could not load messages. Try refreshing.
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">No messages yet. Say hello!</p>
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="flex gap-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-bold">
                  {m.sender_initials}
                </div>
                <div className="max-w-[78%]">
                  <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    <span>{m.sender_name}</span>
                    <span>· {formatChatTime(m.created_at)}</span>
                  </div>
                  <div className="rounded-2xl border border-hairline bg-surface/70 px-4 py-2.5 text-sm">
                    {m.text}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-hairline pt-4 pb-6">
          <div className="flex items-center gap-2 rounded-full border border-hairline bg-surface/60 px-2 py-1.5">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Say hello to the room…"
              maxLength={2000}
              disabled={sending}
              className="flex-1 bg-transparent px-3 py-1.5 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!text.trim() || sending}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-neon-cyan to-neon-magenta text-background disabled:opacity-40"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>
      <MobileTabBar />
    </div>
  );
}
