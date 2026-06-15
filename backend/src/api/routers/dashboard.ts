import { z } from "zod";
import { router, adminProcedure } from "../trpc";
import {
  events,
  tickets,
  ticketTypes,
  users,
  sessions,
  checkIns,
} from "../../db/schema";
import { eq, and, gte, sql, desc, or, inArray } from "drizzle-orm";

// ─── getStats ──────────────────────────────────────────────────────────────

export const dashboardRouter = router({
  getStats: adminProcedure.query(async ({ ctx }) => {
    const [
      [{ totalEvents }],
      [{ activeEvents }],
      [{ ticketsSold }],
      [{ totalMembers }],
      [{ revenue }],
    ] = await Promise.all([
      ctx.db.select({ totalEvents: sql<number>`count(*)::int` }).from(events),
      ctx.db
        .select({ activeEvents: sql<number>`count(*)::int` })
        .from(events)
        .where(
          and(eq(events.status, "published"), gte(events.date, new Date())),
        ),
      ctx.db
        .select({ ticketsSold: sql<number>`count(*)::int` })
        .from(tickets)
        .where(inArray(tickets.status, ["active", "used"])),
      ctx.db
        .select({ totalMembers: sql<number>`count(*)::int` })
        .from(users)
        .where(eq(users.role, "user")),
      ctx.db
        .select({
          revenue: sql<number>`COALESCE(SUM(${ticketTypes.price}::numeric), 0)::float`,
        })
        .from(tickets)
        .leftJoin(ticketTypes, eq(tickets.ticket_type_id, ticketTypes.id))
        .where(inArray(tickets.status, ["active", "used"])),
    ]);

    return { totalEvents, activeEvents, ticketsSold, totalMembers, revenue };
  }),

  // ─── getRevenueTimeline ───────────────────────────────────────────────────

  getRevenueTimeline: adminProcedure
    .input(z.object({ weeks: z.number().int().min(1).max(104).default(12) }))
    .query(async ({ ctx, input }) => {
      const since = new Date();
      since.setDate(since.getDate() - input.weeks * 7);

      const rows = await ctx.db
        .select({
          week: sql<string>`to_char(date_trunc('week', ${tickets.purchased_at}), 'YYYY-MM-DD')`,
          revenue: sql<number>`COALESCE(SUM(${ticketTypes.price}::numeric), 0)::float`,
          tickets: sql<number>`count(${tickets.id})::int`,
        })
        .from(tickets)
        .leftJoin(ticketTypes, eq(tickets.ticket_type_id, ticketTypes.id))
        .where(
          and(
            gte(tickets.purchased_at, since),
            inArray(tickets.status, ["active", "used"]),
          ),
        )
        .groupBy(sql`date_trunc('week', ${tickets.purchased_at})`)
        .orderBy(sql`date_trunc('week', ${tickets.purchased_at})`);

      return rows;
    }),

  // ─── getSalesByCategory ───────────────────────────────────────────────────

  getSalesByCategory: adminProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        category: sql<string>`COALESCE(${events.category}, 'uncategorized')`,
        count: sql<number>`count(${tickets.id})::int`,
      })
      .from(tickets)
      .innerJoin(events, eq(tickets.event_id, events.id))
      .where(inArray(tickets.status, ["active", "used"]))
      .groupBy(events.category);

    const total = rows.reduce((sum, r) => sum + r.count, 0);

    return rows.map((r) => ({
      category: r.category,
      count: r.count,
      percentage: total > 0 ? Math.round((r.count / total) * 1000) / 10 : 0,
    }));
  }),

  // ─── listUsers ────────────────────────────────────────────────────────────

  listUsers: adminProcedure
    .input(
      z.object({
        search: z.string().optional(),
        limit: z.number().int().min(1).max(200).default(50),
        offset: z.number().int().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [];

      if (input.search) {
        const pattern = `%${input.search}%`;
        conditions.push(
          or(
            sql`${users.name} ILIKE ${pattern}`,
            sql`${users.email} ILIKE ${pattern}`,
          ),
        );
      }

      const where = conditions.length > 0 ? and(...conditions) : undefined;

      const [rows, [{ total }]] = await Promise.all([
        ctx.db
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            joinedAt: users.created_at,
            attended: sql<number>`
              (SELECT count(*) FROM ${tickets}
               WHERE ${tickets.user_id} = ${users.id}
               AND ${tickets.status} = 'used')::int
            `.as("attended"),
            hasActiveSession: sql<boolean>`
              EXISTS (SELECT 1 FROM ${sessions}
                      WHERE ${sessions.user_id} = ${users.id}
                      AND ${sessions.expires_at} > NOW())
            `.as("has_active_session"),
          })
          .from(users)
          .where(where)
          .orderBy(desc(users.created_at))
          .limit(input.limit)
          .offset(input.offset),
        ctx.db
          .select({ total: sql<number>`count(*)::int` })
          .from(users)
          .where(where),
      ]);

      const result = rows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        role: r.role,
        joinedAt: r.joinedAt,
        attended: r.attended,
        status: (r.attended > 0
          ? "active"
          : r.hasActiveSession
            ? "online"
            : "inactive") as "active" | "online" | "inactive",
      }));

      return { users: result, total };
    }),

  // ─── getUserDetail ────────────────────────────────────────────────────────

  getUserDetail: adminProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [user] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.id, input.userId));

      if (!user) throw new Error("User not found");

      const [userTickets, [{ checkInsTotal }]] = await Promise.all([
        ctx.db
          .select({
            id: tickets.id,
            eventTitle: events.title,
            eventDate: events.date,
            status: tickets.status,
            purchasedAt: tickets.purchased_at,
            checkedInAt: tickets.checked_in_at,
            qrCode: tickets.qr_code,
            price: ticketTypes.price,
          })
          .from(tickets)
          .innerJoin(events, eq(tickets.event_id, events.id))
          .leftJoin(ticketTypes, eq(tickets.ticket_type_id, ticketTypes.id))
          .where(eq(tickets.user_id, input.userId))
          .orderBy(desc(tickets.purchased_at)),
        ctx.db
          .select({ checkInsTotal: sql<number>`count(*)::int` })
          .from(checkIns)
          .where(eq(checkIns.user_id, input.userId)),
      ]);

      return {
        user,
        tickets: userTickets,
        checkInCount: checkInsTotal,
      };
    }),

  // ─── banUser ──────────────────────────────────────────────────────────────

  banUser: adminProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [user] = await ctx.db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, input.userId));

      if (!user) throw new Error("User not found");

      await ctx.db
        .update(users)
        .set({ role: "banned", banned_at: new Date() })
        .where(eq(users.id, input.userId));

      await ctx.db.delete(sessions).where(eq(sessions.user_id, input.userId));

      return { success: true };
    }),

  // ─── listSales ────────────────────────────────────────────────────────────

  listSales: adminProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(200).default(50),
        offset: z.number().int().min(0).default(0),
        eventId: z.string().uuid().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [inArray(tickets.status, ["active", "used"])];

      if (input.eventId) {
        conditions.push(eq(tickets.event_id, input.eventId));
      }

      const where = and(...conditions);

      const [rows, [{ total }]] = await Promise.all([
        ctx.db
          .select({
            id: tickets.id,
            eventTitle: events.title,
            buyerName: users.name,
            purchaseDate: tickets.purchased_at,
            status: tickets.status,
            price: ticketTypes.price,
          })
          .from(tickets)
          .innerJoin(events, eq(tickets.event_id, events.id))
          .innerJoin(users, eq(tickets.user_id, users.id))
          .leftJoin(ticketTypes, eq(tickets.ticket_type_id, ticketTypes.id))
          .where(where)
          .orderBy(desc(tickets.purchased_at))
          .limit(input.limit)
          .offset(input.offset),
        ctx.db
          .select({ total: sql<number>`count(*)::int` })
          .from(tickets)
          .where(where),
      ]);

      return { sales: rows, total };
    }),
});
