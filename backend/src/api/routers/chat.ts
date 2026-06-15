import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { chatMessages, users } from "../../db/schema";
import { eq, or, and, isNull, desc, lt, sql } from "drizzle-orm";

export const chatRouter = router({
  getCommunityMessages: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        before: z.string().uuid().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [isNull(chatMessages.receiver_id)];
      if (input.before) {
        const [beforeMsg] = await ctx.db
          .select({ created_at: chatMessages.created_at })
          .from(chatMessages)
          .where(eq(chatMessages.id, input.before));
        if (beforeMsg) {
          conditions.push(lt(chatMessages.created_at, beforeMsg.created_at));
        }
      }

      const rows = await ctx.db
        .select({
          id: chatMessages.id,
          sender_id: chatMessages.sender_id,
          text: chatMessages.text,
          created_at: chatMessages.created_at,
          sender_name: users.name,
          sender_avatar: users.avatar_url,
        })
        .from(chatMessages)
        .leftJoin(users, eq(chatMessages.sender_id, users.id))
        .where(and(...conditions))
        .orderBy(desc(chatMessages.created_at))
        .limit(input.limit);

      // Compute initials for avatar fallback
      const messages = rows.map((r) => {
        const name = r.sender_name ?? "Unknown";
        const initials = name
          .split(" ")
          .map((p) => p[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
        return { ...r, sender_initials: initials };
      });

      return messages;
    }),

  sendCommunityMessage: protectedProcedure
    .input(z.object({ text: z.string().min(1).max(2000) }))
    .mutation(async ({ ctx, input }) => {
      const [msg] = await ctx.db
        .insert(chatMessages)
        .values({
          sender_id: ctx.user.id,
          receiver_id: null,
          text: input.text,
        })
        .returning();

      const [sender] = await ctx.db
        .select({ name: users.name, avatar_url: users.avatar_url })
        .from(users)
        .where(eq(users.id, ctx.user.id));

      const name = sender?.name ?? "Unknown";
      const initials = name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

      return { ...msg, sender_name: name, sender_avatar: sender?.avatar_url, sender_initials: initials };
    }),

  getConversations: protectedProcedure.query(async ({ ctx, input }) => {
    // Find all users the current user has exchanged DMs with
    const userId = ctx.user.id;

    const sent = await ctx.db
      .selectDistinct({ partner_id: chatMessages.receiver_id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.sender_id, userId),
          sql`${chatMessages.receiver_id} IS NOT NULL`,
        ),
      );

    const received = await ctx.db
      .selectDistinct({ partner_id: chatMessages.sender_id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.receiver_id, userId),
          sql`${chatMessages.receiver_id} IS NOT NULL`,
        ),
      );

    const partnerIds = [
      ...new Set(
        [...sent, ...received]
          .map((r) => r.partner_id!)
          .filter(Boolean),
      ),
    ];

    if (partnerIds.length === 0) return [];

    const partners = await ctx.db
      .select({ id: users.id, name: users.name, avatar_url: users.avatar_url })
      .from(users)
      .where(sql`${users.id} IN ${partnerIds}`);

    // Get last message for each conversation
    const conversations = await Promise.all(
      partners.map(async (partner) => {
        const [lastMsg] = await ctx.db
          .select({
            id: chatMessages.id,
            text: chatMessages.text,
            created_at: chatMessages.created_at,
            sender_id: chatMessages.sender_id,
          })
          .from(chatMessages)
          .where(
            or(
              and(
                eq(chatMessages.sender_id, userId),
                eq(chatMessages.receiver_id, partner.id),
              ),
              and(
                eq(chatMessages.sender_id, partner.id),
                eq(chatMessages.receiver_id, userId),
              ),
            ),
          )
          .orderBy(desc(chatMessages.created_at))
          .limit(1);

        const name = partner.name ?? "Unknown";
        const initials = name
          .split(" ")
          .map((p) => p[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);

        return {
          partner_id: partner.id,
          partner_name: name,
          partner_avatar: partner.avatar_url,
          partner_initials: initials,
          last_message: lastMsg ?? null,
        };
      }),
    );

    conversations.sort(
      (a, b) =>
        (b.last_message?.created_at?.getTime() ?? 0) -
        (a.last_message?.created_at?.getTime() ?? 0),
    );

    return conversations;
  }),

  getPrivateMessages: protectedProcedure
    .input(
      z.object({
        otherUserId: z.string().uuid(),
        limit: z.number().min(1).max(100).default(50),
        before: z.string().uuid().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      const otherId = input.otherUserId;

      const conditions = [
        or(
          and(
            eq(chatMessages.sender_id, userId),
            eq(chatMessages.receiver_id, otherId),
          ),
          and(
            eq(chatMessages.sender_id, otherId),
            eq(chatMessages.receiver_id, userId),
          ),
        ),
      ];

      if (input.before) {
        const [beforeMsg] = await ctx.db
          .select({ created_at: chatMessages.created_at })
          .from(chatMessages)
          .where(eq(chatMessages.id, input.before));
        if (beforeMsg) {
          conditions.push(lt(chatMessages.created_at, beforeMsg.created_at));
        }
      }

      const rows = await ctx.db
        .select({
          id: chatMessages.id,
          sender_id: chatMessages.sender_id,
          receiver_id: chatMessages.receiver_id,
          text: chatMessages.text,
          created_at: chatMessages.created_at,
          sender_name: users.name,
          sender_avatar: users.avatar_url,
        })
        .from(chatMessages)
        .leftJoin(users, eq(chatMessages.sender_id, users.id))
        .where(and(...conditions))
        .orderBy(desc(chatMessages.created_at))
        .limit(input.limit);

      const messages = rows.map((r) => {
        const name = r.sender_name ?? "Unknown";
        const initials = name
          .split(" ")
          .map((p) => p[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
        return { ...r, sender_initials: initials };
      });

      return messages;
    }),

  sendPrivateMessage: protectedProcedure
    .input(
      z.object({
        receiverId: z.string().uuid(),
        text: z.string().min(1).max(2000),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [msg] = await ctx.db
        .insert(chatMessages)
        .values({
          sender_id: ctx.user.id,
          receiver_id: input.receiverId,
          text: input.text,
        })
        .returning();

      const [sender] = await ctx.db
        .select({ name: users.name, avatar_url: users.avatar_url })
        .from(users)
        .where(eq(users.id, ctx.user.id));

      const name = sender?.name ?? "Unknown";
      const initials = name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

      return { ...msg, sender_name: name, sender_avatar: sender?.avatar_url, sender_initials: initials };
    }),
});
