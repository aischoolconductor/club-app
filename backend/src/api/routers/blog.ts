import { z } from "zod";
import { router, publicProcedure, adminProcedure } from "../trpc";
import { blogPosts } from "../../db/schema";
import { eq, desc, and, sql } from "drizzle-orm";

const blogPostInput = z.object({
  title: z.string().min(1).max(255),
  slug: z.string().min(1).max(300),
  excerpt: z.string().optional(),
  body: z.string(),
  cover_url: z.string().url().optional(),
  cover_gradient: z.string().optional(),
  emoji: z.string().max(10).optional(),
});

export const blogRouter = router({
  listPublished: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.status, "published"))
        .orderBy(desc(blogPosts.published_at))
        .limit(input.limit)
        .offset(input.offset);

      const [{ count }] = await ctx.db
        .select({ count: sql<number>`count(*)::int` })
        .from(blogPosts)
        .where(eq(blogPosts.status, "published"));

      return { posts: rows, total: count };
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const [post] = await ctx.db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.slug, input.slug));

      if (!post || post.status !== "published") return null;

      return post;
    }),

  listAll: adminProcedure
    .input(
      z.object({
        status: z.enum(["draft", "published", "archived"]).optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [];
      if (input.status) {
        conditions.push(eq(blogPosts.status, input.status));
      }

      const whereClause =
        conditions.length > 0 ? and(...conditions) : undefined;

      const rows = await ctx.db
        .select()
        .from(blogPosts)
        .where(whereClause)
        .orderBy(desc(blogPosts.created_at))
        .limit(input.limit)
        .offset(input.offset);

      const [{ count }] = await ctx.db
        .select({ count: sql<number>`count(*)::int` })
        .from(blogPosts)
        .where(whereClause);

      return { posts: rows, total: count };
    }),

  create: adminProcedure
    .input(blogPostInput)
    .mutation(async ({ ctx, input }) => {
      const [post] = await ctx.db
        .insert(blogPosts)
        .values({
          title: input.title,
          slug: input.slug,
          excerpt: input.excerpt ?? null,
          body: input.body,
          cover_url: input.cover_url ?? null,
          cover_gradient: input.cover_gradient ?? null,
          emoji: input.emoji ?? null,
          author_id: ctx.user.id,
          status: "draft",
        })
        .returning();

      return post;
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        data: blogPostInput.partial().extend({
          status: z.enum(["draft", "published", "archived"]).optional(),
        }),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(blogPosts)
        .set({
          ...input.data,
          updated_at: new Date(),
          ...(input.data.status === "published"
            ? { published_at: new Date() }
            : {}),
        })
        .where(eq(blogPosts.id, input.id))
        .returning();

      return updated;
    }),

  delete: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(blogPosts).where(eq(blogPosts.id, input.id));
      return { success: true };
    }),
});
