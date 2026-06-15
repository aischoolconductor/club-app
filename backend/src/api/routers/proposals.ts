import { z } from "zod";
import { router, protectedProcedure, adminProcedure } from "../trpc";
import { eventProposals, users } from "../../db/schema";
import { eq, desc } from "drizzle-orm";

export const proposalsRouter = router({
  submitProposal: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        description: z.string().min(1),
        proposedDate: z.string().datetime().optional(),
        expectedAttendees: z.number().int().positive().optional(),
        notes: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [proposal] = await ctx.db
        .insert(eventProposals)
        .values({
          user_id: ctx.user.id,
          title: input.title,
          description: input.description,
          proposed_date: input.proposedDate ? new Date(input.proposedDate) : null,
          expected_attendees: input.expectedAttendees ?? null,
          notes: input.notes ?? null,
          status: "pending",
        })
        .returning();
      return proposal;
    }),

  listMyProposals: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db
      .select()
      .from(eventProposals)
      .where(eq(eventProposals.user_id, ctx.user.id))
      .orderBy(desc(eventProposals.created_at));
  }),

  listAllProposals: adminProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        id: eventProposals.id,
        user_id: eventProposals.user_id,
        title: eventProposals.title,
        description: eventProposals.description,
        proposed_date: eventProposals.proposed_date,
        expected_attendees: eventProposals.expected_attendees,
        notes: eventProposals.notes,
        status: eventProposals.status,
        reviewed_by: eventProposals.reviewed_by,
        reviewed_at: eventProposals.reviewed_at,
        created_at: eventProposals.created_at,
        proposer_name: users.name,
        proposer_avatar: users.avatar_url,
      })
      .from(eventProposals)
      .leftJoin(users, eq(eventProposals.user_id, users.id))
      .orderBy(desc(eventProposals.created_at));

    return rows;
  }),

  reviewProposal: adminProcedure
    .input(
      z.object({
        proposalId: z.string().uuid(),
        status: z.enum(["approved", "rejected"]),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(eventProposals)
        .set({
          status: input.status,
          reviewed_by: ctx.user.id,
          reviewed_at: new Date(),
        })
        .where(eq(eventProposals.id, input.proposalId))
        .returning();
      return updated;
    }),
});
