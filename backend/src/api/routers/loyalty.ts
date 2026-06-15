import { z } from "zod";
import {
  router,
  publicProcedure,
  protectedProcedure,
  adminProcedure,
} from "../trpc";
import {
  loyaltyBonuses,
  loyaltyPoints,
  checkIns,
  users,
} from "../../db/schema";
import { eq, desc, sql, count, sum } from "drizzle-orm";

export const loyaltyRouter = router({
  listMyBonuses: protectedProcedure.query(async ({ ctx }) => {
    return await ctx.db
      .select()
      .from(loyaltyBonuses)
      .where(eq(loyaltyBonuses.user_id, ctx.user.id))
      .orderBy(desc(loyaltyBonuses.created_at));
  }),

  getUserVisitCount: publicProcedure
    .input(z.object({ userId: z.string().uuid() }).optional())
    .query(async ({ ctx, input }) => {
      const userId = input?.userId ?? ctx.user?.id;
      if (!userId) return 0;

      const [row] = await ctx.db
        .select({ count: count() })
        .from(checkIns)
        .where(eq(checkIns.user_id, userId));

      return row?.count ?? 0;
    }),

  // Admin: list all users with visit counts
  listUsersWithVisits: adminProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatar_url: users.avatar_url,
        role: users.role,
        visit_count: sql<number>`COALESCE(count(${checkIns.id}), 0)`.mapWith(
          Number,
        ),
      })
      .from(users)
      .leftJoin(checkIns, eq(users.id, checkIns.user_id))
      .groupBy(users.id)
      .orderBy(desc(sql`count(${checkIns.id})`));

    return rows;
  }),

  // Admin: get bonus history for a user
  getBonusHistory: adminProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      return await ctx.db
        .select()
        .from(loyaltyBonuses)
        .where(eq(loyaltyBonuses.user_id, input.userId))
        .orderBy(desc(loyaltyBonuses.created_at));
    }),

  // Admin: assign bonus to user
  assignBonus: adminProcedure
    .input(
      z.object({
        userId: z.string().uuid(),
        type: z.enum(["free_ticket", "bar_discount", "guest_pass", "other"]),
        description: z.string().optional(),
        value: z.string().min(1),
        expires_at: z.string().datetime().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [bonus] = await ctx.db
        .insert(loyaltyBonuses)
        .values({
          user_id: input.userId,
          type: input.type,
          description: input.description ?? null,
          value: input.value,
          expires_at: input.expires_at ? new Date(input.expires_at) : null,
          assigned_by: ctx.user.id,
        })
        .returning();
      return bonus;
    }),
});
