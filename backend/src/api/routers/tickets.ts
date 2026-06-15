import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { tickets, ticketTypes, events } from "../../db/schema";
import { eq, and, sql, desc } from "drizzle-orm";
import { getStripe } from "../../lib/stripe";
import { getConfig } from "../../lib/config";
import type Stripe from "stripe";

// ─── Helpers ────────────────────────────────────────────────────────────────

function decimalToCents(price: string | number): number {
  const n = typeof price === "string" ? parseFloat(price) : price;
  return Math.round(n * 100);
}

function getClientUrl(): string {
  const config = getConfig();
  if (config.CLUB_DOMAIN) return `https://${config.CLUB_DOMAIN}`;
  return config.CORS_ORIGIN[0] ?? "http://localhost:5173";
}

// ─── Router ──────────────────────────────────────────────────────────────────

export const ticketsRouter = router({
  // ── PUBLIC: Create Stripe Checkout Session ──────────────────────────────

  createCheckoutSession: protectedProcedure
    .input(
      z.object({
        eventId: z.string().uuid(),
        ticketTypeId: z.string().uuid().optional(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Validate event exists, is published
      const [event] = await ctx.db
        .select()
        .from(events)
        .where(
          and(eq(events.id, input.eventId), eq(events.status, "published")),
        );

      if (!event) throw new Error("Event not found or not published");

      // Check user doesn't already have an active ticket for this event
      const [existing] = await ctx.db
        .select()
        .from(tickets)
        .where(
          and(
            eq(tickets.user_id, ctx.user.id),
            eq(tickets.event_id, input.eventId),
            eq(tickets.status, "active"),
          ),
        );

      if (existing)
        throw new Error("You already have an active ticket for this event");

      // Determine ticket type
      let targetType = input.ticketTypeId ?? null;

      if (targetType) {
        const [tt] = await ctx.db
          .select()
          .from(ticketTypes)
          .where(
            and(
              eq(ticketTypes.id, targetType),
              eq(ticketTypes.event_id, input.eventId),
              eq(ticketTypes.is_active, true),
            ),
          );
        if (!tt) throw new Error("Ticket type not found or inactive");
        if (tt.quantity_available < tt.quantity_sold + input.quantity) {
          throw new Error("Not enough tickets available");
        }
      }

      // Atomic reservation: increment sold counter if capacity allows
      if (targetType) {
        const [updated] = await ctx.db
          .update(ticketTypes)
          .set({
            quantity_sold: sql`quantity_sold + ${input.quantity}`,
          })
          .where(
            and(
              eq(ticketTypes.id, targetType),
              sql`quantity_available >= quantity_sold + ${input.quantity}`,
            ),
          )
          .returning({ id: ticketTypes.id });

        if (!updated) throw new Error("Not enough tickets available");
      }

      // Build Stripe line items
      const clientUrl = getClientUrl();
      const stripe = getStripe();
      const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

      if (targetType) {
        const [tt] = await ctx.db
          .select()
          .from(ticketTypes)
          .where(eq(ticketTypes.id, targetType));
        if (!tt) throw new Error("Ticket type not found");

        lineItems.push({
          price_data: {
            currency: "usd",
            product_data: {
              name: `${event.title} — ${tt.name}`,
              description: tt.description ?? undefined,
            },
            unit_amount: decimalToCents(tt.price),
          },
          quantity: input.quantity,
        });
      } else {
        // Free ticket or general admission with no ticket type
        lineItems.push({
          price_data: {
            currency: "usd",
            product_data: {
              name: event.title,
            },
            unit_amount: 0,
          },
          quantity: input.quantity,
        });
      }

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: lineItems,
        metadata: {
          eventId: input.eventId,
          userId: ctx.user.id,
          quantity: String(input.quantity),
          ticketTypeId: targetType ?? "",
        },
        success_url: `${clientUrl}/tickets?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${clientUrl}/events/${event.slug}`,
        customer_email: ctx.user.email ?? undefined,
      });

      if (!session.url) throw new Error("Failed to create checkout session");

      return { sessionUrl: session.url };
    }),

  // ── PROTECTED: List my tickets ──────────────────────────────────────────

  listMyTickets: protectedProcedure
    .input(
      z.object({
        status: z.enum(["active", "used", "refunded"]).optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [eq(tickets.user_id, ctx.user.id)];

      if (input.status) conditions.push(eq(tickets.status, input.status));

      const rows = await ctx.db
        .select()
        .from(tickets)
        .where(and(...conditions))
        .orderBy(desc(tickets.purchased_at))
        .limit(input.limit)
        .offset(input.offset);

      const [{ count }] = await ctx.db
        .select({ count: sql<number>`count(*)::int` })
        .from(tickets)
        .where(and(...conditions));

      // Enrich with event data
      const enriched = await Promise.all(
        rows.map(async (ticket) => {
          const [event] = await ctx.db
            .select({
              id: events.id,
              title: events.title,
              slug: events.slug,
              date: events.date,
              venue: events.venue,
            })
            .from(events)
            .where(eq(events.id, ticket.event_id));

          return { ...ticket, event: event ?? null };
        }),
      );

      return { tickets: enriched, total: count };
    }),

  // ── PROTECTED: Get single ticket ────────────────────────────────────────

  getTicket: protectedProcedure
    .input(z.object({ ticketId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [ticket] = await ctx.db
        .select()
        .from(tickets)
        .where(
          and(eq(tickets.id, input.ticketId), eq(tickets.user_id, ctx.user.id)),
        );

      if (!ticket) throw new Error("Ticket not found");

      const [event] = await ctx.db
        .select()
        .from(events)
        .where(eq(events.id, ticket.event_id));

      return { ...ticket, event: event ?? null };
    }),

  // ── PROTECTED: Request refund ───────────────────────────────────────────

  requestRefund: protectedProcedure
    .input(z.object({ ticketId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [ticket] = await ctx.db
        .select()
        .from(tickets)
        .where(
          and(eq(tickets.id, input.ticketId), eq(tickets.user_id, ctx.user.id)),
        );

      if (!ticket) throw new Error("Ticket not found");
      if (ticket.status !== "active") throw new Error("Ticket is not active");
      if (!ticket.stripe_payment_intent_id) {
        throw new Error("No payment intent found for this ticket");
      }

      // Validate event hasn't passed
      const [event] = await ctx.db
        .select({ date: events.date })
        .from(events)
        .where(eq(events.id, ticket.event_id));

      if (event && new Date(event.date) < new Date()) {
        throw new Error("Cannot refund ticket for past event");
      }

      // Create Stripe refund
      const stripe = getStripe();
      const refund = await stripe.refunds.create({
        payment_intent: ticket.stripe_payment_intent_id,
      });

      // Update ticket status
      await ctx.db
        .update(tickets)
        .set({
          status: "refunded",
          refunded_at: new Date(),
          updated_at: new Date(),
        })
        .where(eq(tickets.id, ticket.id));

      // Decrement sold count on ticket type (if applicable)
      if (ticket.ticket_type_id) {
        await ctx.db
          .update(ticketTypes)
          .set({
            quantity_sold: sql`GREATEST(0, quantity_sold - 1)`,
          })
          .where(eq(ticketTypes.id, ticket.ticket_type_id));
      }

      return { success: true, refundId: refund.id };
    }),
});
