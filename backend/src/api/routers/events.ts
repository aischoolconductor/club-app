import { z } from "zod";
import { router, publicProcedure, adminProcedure } from "../trpc";
import { events, ticketTypes } from "../../db/schema";
import { eq, and, gte, lte, ilike, sql, desc, asc } from "drizzle-orm";

const eventInput = z.object({
  title: z.string().min(1).max(255),
  slug: z.string().min(1).max(300),
  description: z.string().optional(),
  rich_description: z.string().optional(),
  category: z.string().optional(),
  date: z.string().datetime(),
  end_date: z.string().datetime().optional(),
  venue: z.string().optional(),
  address: z.string().optional(),
  capacity: z.number().int().positive().optional(),
  poster_url: z.string().url().optional(),
  poster_gradient: z.string().optional(),
  gallery_urls: z.array(z.string().url()).optional(),
});

export const eventsRouter = router({
  // PUBLIC: List events (published only, with filters)
  list: publicProcedure
    .input(
      z.object({
        category: z.string().optional(),
        from: z.string().datetime().optional(),
        to: z.string().datetime().optional(),
        search: z.string().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [eq(events.status, "published")];

      if (input.category) conditions.push(eq(events.category, input.category));
      if (input.from) conditions.push(gte(events.date, new Date(input.from)));
      if (input.to) conditions.push(lte(events.date, new Date(input.to)));
      if (input.search) {
        conditions.push(ilike(events.title, `%${input.search}%`));
      }

      const rows = await ctx.db
        .select()
        .from(events)
        .where(and(...conditions))
        .orderBy(asc(events.date))
        .limit(input.limit)
        .offset(input.offset);

      const [{ count }] = await ctx.db
        .select({ count: sql<number>`count(*)::int` })
        .from(events)
        .where(and(...conditions));

      return { events: rows, total: count };
    }),

  // PUBLIC: Get event by slug (published only)
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const [event] = await ctx.db
        .select()
        .from(events)
        .where(
          and(eq(events.slug, input.slug), eq(events.status, "published")),
        );

      if (!event) return null;

      const types = await ctx.db
        .select()
        .from(ticketTypes)
        .where(eq(ticketTypes.event_id, event.id));

      return { ...event, ticket_types: types };
    }),

  // ADMIN: List all events (including drafts)
  listAll: adminProcedure
    .input(
      z.object({
        status: z.enum(["draft", "published", "cancelled"]).optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [];
      if (input.status) conditions.push(eq(events.status, input.status));

      const rows = await ctx.db
        .select()
        .from(events)
        .where(and(...conditions))
        .orderBy(desc(events.date))
        .limit(input.limit)
        .offset(input.offset);

      return rows;
    }),

  // ADMIN: Get event by id
  getById: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [event] = await ctx.db
        .select()
        .from(events)
        .where(eq(events.id, input.id));

      if (!event) return null;

      const types = await ctx.db
        .select()
        .from(ticketTypes)
        .where(eq(ticketTypes.event_id, event.id));

      return { ...event, ticket_types: types };
    }),

  // ADMIN: Create event
  create: adminProcedure
    .input(eventInput)
    .mutation(async ({ ctx, input }) => {
      const [event] = await ctx.db
        .insert(events)
        .values({
          ...input,
          date: new Date(input.date),
          end_date: input.end_date ? new Date(input.end_date) : null,
          gallery_urls: input.gallery_urls ?? [],
          created_by: ctx.user.id,
          status: "draft",
        })
        .returning();
      return event;
    }),

  // ADMIN: Update event
  update: adminProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        data: eventInput.partial().extend({
          status: z.enum(["draft", "published", "cancelled"]).optional(),
        }),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const updateData: Record<string, unknown> = { ...input.data };
      if (input.data.date) updateData.date = new Date(input.data.date);
      if (input.data.end_date)
        updateData.end_date = new Date(input.data.end_date);

      const [updated] = await ctx.db
        .update(events)
        .set({ ...updateData, updated_at: new Date() })
        .where(eq(events.id, input.id))
        .returning();
      return updated;
    }),

  // ADMIN: Delete event
  delete: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(events).where(eq(events.id, input.id));
      return { success: true };
    }),
});
