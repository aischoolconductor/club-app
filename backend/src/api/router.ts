import { router } from "./trpc";
import { clubsRouter } from "./routers/clubs";
import { eventsRouter } from "./routers/events";
import { authRouter } from "./routers/auth";

export const appRouter = router({
  clubs: clubsRouter,
  events: eventsRouter,
  auth: authRouter,
});

export type AppRouter = typeof appRouter;
