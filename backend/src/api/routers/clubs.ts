import { z } from "zod";
import { router, publicProcedure, adminProcedure } from "../trpc";
import { clubs } from "../../db/schema";
import { eq } from "drizzle-orm";

const brandingSchema = z.object({
  logo_url: z.string().url().nullable(),
  favicon_url: z.string().url().nullable(),
  primary_color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accent_color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  font_heading: z.string(),
  font_body: z.string(),
  club_tagline: z.string().nullable(),
});

export const clubsRouter = router({
  // PUBLIC: Get current club branding
  getClub: publicProcedure.query(async ({ ctx }) => {
    const [club] = await ctx.db.select().from(clubs).limit(1);
    return club ?? null;
  }),

  // ADMIN: Update branding
  updateBranding: adminProcedure
    .input(brandingSchema)
    .mutation(async ({ ctx, input }) => {
      const [club] = await ctx.db.select().from(clubs).limit(1);
      if (!club) {
        throw new Error("Club not found");
      }
      const [updated] = await ctx.db
        .update(clubs)
        .set({
          branding: input,
          updated_at: new Date(),
        })
        .where(eq(clubs.id, club.id))
        .returning();
      return updated;
    }),

  // ADMIN: Update club info
  updateClub: adminProcedure
    .input(
      z.object({
        name: z.string().min(1).max(255).optional(),
        domain: z.string().min(1).max(255).optional(),
        plan_tier: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [club] = await ctx.db.select().from(clubs).limit(1);
      if (!club) throw new Error("Club not found");
      const [updated] = await ctx.db
        .update(clubs)
        .set({ ...input, updated_at: new Date() })
        .where(eq(clubs.id, club.id))
        .returning();
      return updated;
    }),
});
