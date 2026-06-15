import { z } from "zod";
import { router, publicProcedure, adminProcedure } from "../trpc";
import { menuCategories, menuItems } from "../../db/schema";
import { eq, asc } from "drizzle-orm";

export const menuRouter = router({
  // PUBLIC: Get all menu categories with their items
  getMenu: publicProcedure.query(async ({ ctx }) => {
    const categories = await ctx.db
      .select()
      .from(menuCategories)
      .orderBy(asc(menuCategories.sort_order));

    const items = await ctx.db
      .select()
      .from(menuItems)
      .where(eq(menuItems.is_available, true))
      .orderBy(asc(menuItems.sort_order));

    return categories.map((cat) => ({
      ...cat,
      items: items.filter((it) => it.category_id === cat.id),
    }));
  }),

  // ADMIN: Create a menu item
  createItem: adminProcedure
    .input(
      z.object({
        category_id: z.string().uuid(),
        name: z.string().min(1).max(255),
        description: z.string().optional(),
        price: z.number().min(0),
        is_available: z.boolean().default(true),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [item] = await ctx.db
        .insert(menuItems)
        .values({ ...input, price: String(input.price) })
        .returning();
      return item;
    }),

  // ADMIN: Update a menu item
  updateItem: adminProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        name: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        price: z.number().min(0).optional(),
        category_id: z.string().uuid().optional(),
        is_available: z.boolean().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, price, ...rest } = input;
      const setData: Record<string, unknown> = { ...rest };
      if (price !== undefined) setData.price = String(price);
      const [item] = await ctx.db
        .update(menuItems)
        .set(setData as any)
        .where(eq(menuItems.id, id))
        .returning();
      return item;
    }),

  // ADMIN: Delete a menu item
  deleteItem: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(menuItems).where(eq(menuItems.id, input.id));
      return { success: true };
    }),
});
