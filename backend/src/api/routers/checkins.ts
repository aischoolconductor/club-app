import { router, protectedProcedure } from "../trpc";
import { checkIns, events } from "../../db/schema";
import { eq, desc } from "drizzle-orm";

export const checkinsRouter = router({
  getUserCheckIns: protectedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        id: checkIns.id,
        checked_in_at: checkIns.checked_in_at,
        method: checkIns.method,
        event: {
          id: events.id,
          title: events.title,
          slug: events.slug,
        },
      })
      .from(checkIns)
      .leftJoin(events, eq(checkIns.event_id, events.id))
      .where(eq(checkIns.user_id, ctx.user.id))
      .orderBy(desc(checkIns.checked_in_at));

    return rows;
  }),
});
