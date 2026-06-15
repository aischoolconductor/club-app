import { Hono, type Context as HonoContext } from "hono";
import { cors } from "hono/cors";
import { trpcServer } from "@hono/trpc-server";
import { appRouter } from "./api/router";
import { db } from "./db";
import type { Context } from "./api/context";
import { users, sessions, tickets, events } from "./db/schema";
import { eq, and, gte } from "drizzle-orm";
import { getStripe } from "./lib/stripe";
import { getConfig } from "./lib/config";
import type Stripe from "stripe";

type AppVariables = { trpcCtx: Context };
const app = new Hono<{ Variables: AppVariables }>();

// CORS
app.use(
  "/*",
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") ?? ["http://localhost:5173"],
    credentials: true,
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
  fetch: app.fetch,
};
