import { Hono, type Context as HonoContext } from "hono";
import { cors } from "hono/cors";
import { trpcServer } from "@hono/trpc-server";
import { appRouter } from "./api/router";
import { db } from "./db";
import type { Context } from "./api/context";
import { users, sessions, tickets, events, chatMessages } from "./db/schema";
import { eq, and, gte } from "drizzle-orm";
import { getStripe } from "./lib/stripe";
import { getConfig } from "./lib/config";
import type Stripe from "stripe";
import type { Server as BunServer, ServerWebSocket } from "bun";
import { githubAuthApp } from "./auth/github";

type WSData = { userId: string };

type AppVariables = { trpcCtx: Context };
const app = new Hono<{ Variables: AppVariables }>();

// CORS
app.use(
  "/*",
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") ?? ["http://localhost:5173"],
    credentials: true,
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  }),
);

// Stripe webhook — raw body, before tRPC middleware
app.post("/api/webhooks/stripe", async (c) => {
  const config = getConfig();
  if (!config.STRIPE_WEBHOOK_SECRET) {
    return c.json({ error: "Webhook secret not configured" }, 500);
  }

  const sig = c.req.header("stripe-signature");
  if (!sig) return c.json({ error: "Missing stripe-signature" }, 400);

  const body = await c.req.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      config.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err: any) {
    console.error(
      "[stripe-webhook] Signature verification failed:",
      err.message,
    );
    return c.json({ error: "Invalid signature" }, 400);
  }

  // Handle checkout.session.completed
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const meta = session.metadata;

    if (!meta?.eventId || !meta?.userId || !meta?.quantity) {
      console.error("[stripe-webhook] Missing metadata in session", session.id);
      return c.json({ error: "Missing metadata" }, 400);
    }

    const eventId = meta.eventId;
    const userId = meta.userId;
    const quantity = parseInt(meta.quantity, 10);
    const ticketTypeId = meta.ticketTypeId || null;

    // Fetch event slug for QR code
    const [evt] = await db
      .select({ slug: events.slug })
      .from(events)
      .where(eq(events.id, eventId));

    const eventSlug = evt?.slug ?? "unknown";

    // Create tickets
    for (let i = 0; i < quantity; i++) {
      const [ticket] = await db
        .insert(tickets)
        .values({
          user_id: userId,
          event_id: eventId,
          ticket_type_id: ticketTypeId || undefined,
          qr_code: "", // placeholder, updated below
          status: "active",
          stripe_session_id: session.id,
          stripe_payment_intent_id:
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : (session.payment_intent?.id ?? null),
          purchased_at: new Date(),
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning({ id: tickets.id });

      if (ticket) {
        const qrCode = `CLUBAPP-${ticket.id}-${eventSlug}`;
        await db
          .update(tickets)
          .set({ qr_code: qrCode })
          .where(eq(tickets.id, ticket.id));
      }
    }

    console.log(
      `[stripe-webhook] Created ${quantity} ticket(s) for user ${userId}, event ${eventId}`,
    );
  }

  return c.json({ received: true });
});

app.route("/api/auth/github", githubAuthApp);
// Auth middleware: extract user from token
app.use("/trpc/*", async (c, next) => {
  const authHeader = c.req.header("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  let user = null;
  if (token) {
    const [session] = await db
      .select()
      .from(sessions)
      .where(
        and(eq(sessions.token, token), gte(sessions.expires_at, new Date())),
      );
    if (session) {
      const [u] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.user_id));
      user = u ?? null;
    }
  }

  const ctx: Context = { user, db };
  c.set("trpcCtx", ctx);
  await next();
});

// tRPC handler
app.use(
  "/trpc/*",
  trpcServer({
    router: appRouter,
    createContext: (_opts, c) => c.get("trpcCtx"),
  }),
);

// WebSocket clients map: userId -> WebSocket
const chatClients = new Map<string, ServerWebSocket<WSData>>();

// Health check
app.get("/health", (c) =>
  c.json({ status: "ok", timestamp: new Date().toISOString() }),
);

// Club branding public endpoint (REST, no auth needed)
app.get("/api/club", async (c) => {
  const club = await db.query.clubs.findFirst();
  return c.json(club ?? null);
});

export default {
  port: parseInt(process.env.PORT ?? "3001"),
  async fetch(req: Request, server: BunServer<WSData>) {
    const url = new URL(req.url);

    // WebSocket upgrade for real-time chat
    if (
      url.pathname === "/ws/chat" &&
      req.headers.get("upgrade") === "websocket"
    ) {
      const token = url.searchParams.get("token");
      if (!token) return new Response("Missing token", { status: 401 });

      const [session] = await db
        .select()
        .from(sessions)
        .where(
          and(eq(sessions.token, token), gte(sessions.expires_at, new Date())),
        );
      if (!session) return new Response("Invalid token", { status: 401 });

      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.user_id));
      if (!user) return new Response("User not found", { status: 401 });

      // Remove previous connection for this user if any
      const existing = chatClients.get(user.id);
      if (existing) {
        try {
          existing.close();
        } catch {
          /* ignore */
        }
      }

      const success = server.upgrade(req, {
        data: { userId: user.id },
      });
      if (success) return new Response(null);
      return new Response("Upgrade failed", { status: 500 });
    }

    return app.fetch(req);
  },
  websocket: {
    open(ws: ServerWebSocket<WSData>) {
      const userId = ws.data.userId;
      chatClients.set(userId, ws);
      console.log(`[ws] ${userId} connected (${chatClients.size} online)`);
    },
    async message(ws: ServerWebSocket<WSData>, raw: string | Buffer) {
      const userId = ws.data.userId;
      let data: { type: string; text?: string; receiverId?: string };
      try {
        data = JSON.parse(raw.toString());
      } catch {
        ws.send(JSON.stringify({ error: "Invalid JSON" }));
        return;
      }

      if (!data.text?.trim()) {
        ws.send(JSON.stringify({ error: "Text is required" }));
        return;
      }

      if (data.type === "community") {
        // Broadcast to all connected clients
        const [msg] = await db
          .insert(chatMessages)
          .values({
            sender_id: userId,
            receiver_id: null,
            text: data.text,
          })
          .returning();

        const [sender] = await db
          .select({ name: users.name, avatar_url: users.avatar_url })
          .from(users)
          .where(eq(users.id, userId));

        const payload = JSON.stringify({
          type: "community",
          id: msg.id,
          sender_id: userId,
          text: data.text,
          created_at: msg.created_at,
          sender_name: sender?.name ?? "Unknown",
          sender_avatar: sender?.avatar_url,
        });

        for (const client of chatClients.values()) {
          client.send(payload);
        }
      } else if (data.type === "dm" && data.receiverId) {
        const [msg] = await db
          .insert(chatMessages)
          .values({
            sender_id: userId,
            receiver_id: data.receiverId,
            text: data.text,
          })
          .returning();

        const [sender] = await db
          .select({ name: users.name, avatar_url: users.avatar_url })
          .from(users)
          .where(eq(users.id, userId));

        const payload = JSON.stringify({
          type: "dm",
          id: msg.id,
          sender_id: userId,
          receiver_id: data.receiverId,
          text: data.text,
          created_at: msg.created_at,
          sender_name: sender?.name ?? "Unknown",
          sender_avatar: sender?.avatar_url,
        });

        // Send to sender
        ws.send(payload);

        // Send to receiver if online
        const receiverWs = chatClients.get(data.receiverId);
        if (receiverWs) {
          receiverWs.send(payload);
        }
      } else {
        ws.send(JSON.stringify({ error: "Invalid message type" }));
      }
    },
    close(ws: ServerWebSocket<WSData>) {
      const userId = ws.data.userId;
      chatClients.delete(userId);
      console.log(`[ws] ${userId} disconnected (${chatClients.size} online)`);
    },
  },
};
