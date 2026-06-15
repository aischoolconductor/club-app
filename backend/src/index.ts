import { Hono, type Context as HonoContext } from "hono";
import { cors } from "hono/cors";
import { trpcServer } from "@hono/trpc-server";
import { appRouter } from "./api/router";
import { db } from "./db";
import type { Context } from "./api/context";
import { users, sessions } from "./db/schema";
import { eq, and, gte } from "drizzle-orm";

type AppVariables = { trpcCtx: Context };
const app = new Hono<{ Variables: AppVariables }>();

// CORS
app.use(
  "/*",
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") ?? ["http://localhost:5173"],
    credentials: true,
  }),
);

// Auth middleware: extract user from token
app.use("/trpc/*", async (c, next) => {
  const authHeader = c.req.header("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  let user = null;
  if (token) {
    const [session] = await db
      .select()
      .from(sessions)
      .where(
        and(eq(sessions.token, token), gte(sessions.expires_at, new Date())),
      );
    if (session) {
      const [u] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.user_id));
      user = u ?? null;
    }
  }

  const ctx: Context = { user, db };
  c.set("trpcCtx", ctx);
  await next();
});

// tRPC handler
app.use(
  "/trpc/*",
  trpcServer({
    router: appRouter,
    createContext: (_opts, c) => c.get("trpcCtx"),
  }),
);

// Health check
app.get("/health", (c) =>
  c.json({ status: "ok", timestamp: new Date().toISOString() }),
);

// Club branding public endpoint (REST, no auth needed)
app.get("/api/club", async (c) => {
  const club = await db.query.clubs.findFirst();
  return c.json(club ?? null);
});

export default {
  port: parseInt(process.env.PORT ?? "3001"),
  fetch: app.fetch,
};
