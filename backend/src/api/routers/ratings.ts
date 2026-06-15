import { z } from "zod";
import { router, publicProcedure, protectedProcedure, adminProcedure } from "../trpc";
import { eventRatings, users } from "../../db/schema";
import { eq, and, sql } from "drizzle-orm";

export const ratingsRouter = router({
  getEventRatings: publicProcedure
    .input(z.object({ eventId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db
        .select({
          id: eventRatings.id,
          user_id: eventRatings.user_id,
          event_id: eventRatings.event_id,
          rating: eventRatings.rating,
          comment: eventRatings.comment,
          created_at: eventRatings.created_at,
          user_name: users.name,
          user_avatar: users.avatar_url,
        })
        .from(eventRatings)
        .leftJoin(users, eq(eventRatings.user_id, users.id))
        .where(eq(eventRatings.event_id, input.eventId))
        .orderBy(sql`${eventRatings.created_at} DESC`);

      const average =
        rows.length > 0
          ? rows.reduce((sum, r) => sum + r.rating, 0) / rows.length
          : null;

      const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      for (const r of rows) {
        distribution[r.rating as 1 | 2 | 3 | 4 | 5]++;
      }

      return { ratings: rows, average, distribution, count: rows.length };
    }),

  submitRating: protectedProcedure
    .input(
      z.object({
        eventId: z.string().uuid(),
        rating: z.number().int().min(1).max(5),
        comment: z.string().max(1000).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [existing] = await ctx.db
        .select({ id: eventRatings.id })
        .from(eventRatings)
        .where(
          and(
            eq(eventRatings.user_id, ctx.user.id),
            eq(eventRatings.event_id, input.eventId),
          ),
        );

      if (existing) {
        const [updated] = await ctx.db
          .update(eventRatings)
          .set({
            rating: input.rating,
            comment: input.comment ?? null,
          })
          .where(eq(eventRatings.id, existing.id))
          .returning();
        return updated;
      }

      const [created] = await ctx.db
        .insert(eventRatings)
        .values({
          user_id: ctx.user.id,
          event_id: input.eventId,
          rating: input.rating,
          comment: input.comment ?? null,
        })
        .returning();
      return created;
    }),

  deleteRating: adminProcedure
    .input(z.object({ ratingId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(eventRatings)
        .where(eq(eventRatings.id, input.ratingId));
      return { success: true };
    }),
});
