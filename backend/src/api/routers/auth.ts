import { z } from "zod";
import {
  router,
  publicProcedure,
  adminProcedure,
  protectedProcedure,
} from "../trpc";
import {
  users,
  inviteCodes,
  sessions,
  passwordResetTokens,
} from "../../db/schema";
import { eq, and, gte, lt, sql } from "drizzle-orm";
import { randomBytes, createHash } from "node:crypto";
import { getConfig } from "../../lib/config";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = createHash("sha256")
    .update(salt + password)
    .digest("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  const testHash = createHash("sha256")
    .update(salt + password)
    .digest("hex");
  return hash === testHash;
}

function generateToken(): string {
  return randomBytes(48).toString("base64url");
}

function generateInviteCode(): string {
  return randomBytes(4).toString("hex").toUpperCase();
}

export const authRouter = router({
  // PUBLIC: Register with invite code
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email().max(320),
        password: z.string().min(8).max(128),
        name: z.string().min(1).max(255).optional(),
        invite_code: z.string().min(1).max(64),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Validate invite code
      const [code] = await ctx.db
        .select()
        .from(inviteCodes)
        .where(
          and(
            eq(inviteCodes.code, input.invite_code),
            eq(inviteCodes.is_active, true),
          ),
        );

      if (!code) throw new Error("Invalid invite code");
      if (code.expires_at && new Date(code.expires_at) < new Date()) {
        throw new Error("Invite code expired");
      }
      if (code.usage_count >= code.usage_limit) {
        throw new Error("Invite code usage limit reached");
      }

      // Check email uniqueness
      const [existing] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.email, input.email));
      if (existing) throw new Error("Email already registered");

      // Create user
      const [user] = await ctx.db
        .insert(users)
        .values({
          email: input.email,
          password_hash: hashPassword(input.password),
          name: input.name ?? null,
          role: "user",
          invite_code_used: code.id,
        })
        .returning();

      // Increment invite code usage
      await ctx.db
        .update(inviteCodes)
        .set({ usage_count: sql`usage_count + 1` })
        .where(eq(inviteCodes.id, code.id));

      const token = generateToken();
      await ctx.db.insert(sessions).values({
        user_id: user.id,
        token,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

      return { user, token };
    }),

  // PUBLIC: Google OAuth
  googleAuth: publicProcedure
    .input(z.object({ credential: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const config = getConfig();
      if (!config.GOOGLE_CLIENT_ID) {
        throw new Error("Google OAuth not configured");
      }

      // Verify Google ID token
      const res = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${input.credential}`,
      );
      if (!res.ok) throw new Error("Invalid Google credential");

      const ticket = (await res.json()) as {
        email: string;
        sub: string;
        name?: string;
        picture?: string;
        aud: string;
      };

      // Verify audience matches our client ID
      if (ticket.aud !== config.GOOGLE_CLIENT_ID) {
        throw new Error("Token audience mismatch");
      }

      // Find user by google_id or email
      const [existingById] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.google_id, ticket.sub));

      if (existingById) {
        const token = generateToken();
        await ctx.db.insert(sessions).values({
          user_id: existingById.id,
          token,
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        return { user: existingById, token };
      }

      // Try to link by email
      const [existingByEmail] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.email, ticket.email));

      if (existingByEmail) {
        // Link Google ID to existing account
        await ctx.db
          .update(users)
          .set({ google_id: ticket.sub, updated_at: new Date() })
          .where(eq(users.id, existingByEmail.id));

        const token = generateToken();
        await ctx.db.insert(sessions).values({
          user_id: existingByEmail.id,
          token,
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        return { user: existingByEmail, token };
      }

      throw new Error(
        "Account not found. Register with an invite code first, then sign in with Google.",
      );
    }),

  // PUBLIC: Login
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [user] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.email, input.email));

      if (!user) throw new Error("Invalid email or password");
      if (!verifyPassword(input.password, user.password_hash)) {
        throw new Error("Invalid email or password");
      }

      const token = generateToken();
      await ctx.db.insert(sessions).values({
        user_id: user.id,
        token,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

      return { user, token };
    }),

  // PROTECTED: Get current user
  me: protectedProcedure.query(async ({ ctx }) => {
    return ctx.user;
  }),

  // PROTECTED: Update profile
  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(255).optional(),
        avatar_url: z.string().url().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(users)
        .set({ ...input, updated_at: new Date() })
        .where(eq(users.id, ctx.user.id))
        .returning();
      return updated;
    }),

  // ADMIN: Generate invite codes
  generateInviteCodes: adminProcedure
    .input(
      z.object({
        type: z.enum(["single", "multi", "batch"]),
        usage_limit: z.number().int().min(1).max(10000).default(1),
        expires_at: z.string().datetime().optional(),
        count: z.number().int().min(1).max(100).default(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const codes = [];
      for (let i = 0; i < input.count; i++) {
        const code = generateInviteCode();
        const [inviteCode] = await ctx.db
          .insert(inviteCodes)
          .values({
            code,
            type: input.type,
            usage_limit: input.usage_limit,
            expires_at: input.expires_at ? new Date(input.expires_at) : null,
            created_by: ctx.user.id,
          })
          .returning();
        codes.push(inviteCode);
      }
      return codes;
    }),

  // ADMIN: List invite codes
  listInviteCodes: adminProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      return ctx.db
        .select()
        .from(inviteCodes)
        .orderBy(sql`created_at DESC`)
        .limit(input.limit)
        .offset(input.offset);
    }),

  // ADMIN: Revoke invite code
  revokeInviteCode: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .update(inviteCodes)
        .set({ is_active: false })
        .where(eq(inviteCodes.id, input.id));
      return { success: true };
    }),

  // PUBLIC: Request password reset
  requestPasswordReset: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ ctx, input }) => {
      const [user] = await ctx.db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, input.email));

      if (user) {
        const token = randomBytes(32).toString("hex");
        await ctx.db.insert(passwordResetTokens).values({
          user_id: user.id,
          token,
          expires_at: new Date(Date.now() + 60 * 60 * 1000),
        });
        // TODO: Send password reset email with the token link
        console.log(
          `[password-reset] Reset link for ${input.email}: ${process.env.APP_URL ?? "http://localhost:5173"}/reset-password?token=${token}`,
        );
      }

      return { success: true };
    }),

  // PUBLIC: Reset password with token
  resetPassword: publicProcedure
    .input(
      z.object({
        token: z.string().min(1),
        new_password: z.string().min(8).max(128),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [resetToken] = await ctx.db
        .select()
        .from(passwordResetTokens)
        .where(
          and(
            eq(passwordResetTokens.token, input.token),
            gte(passwordResetTokens.expires_at, new Date()),
          ),
        );

      if (!resetToken) {
        throw new Error("Invalid or expired reset token");
      }

      await ctx.db
        .update(users)
        .set({ password_hash: hashPassword(input.new_password) })
        .where(eq(users.id, resetToken.user_id));

      await ctx.db
        .delete(passwordResetTokens)
        .where(eq(passwordResetTokens.id, resetToken.id));

      return { success: true };
    }),
});
