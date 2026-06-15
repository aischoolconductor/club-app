import { router } from "./trpc";
import { clubsRouter } from "./routers/clubs";
import { eventsRouter } from "./routers/events";
import { authRouter } from "./routers/auth";
import { ticketsRouter } from "./routers/tickets";
import { dashboardRouter } from "./routers/dashboard";
import { checkinsRouter } from "./routers/checkins";
import { loyaltyRouter } from "./routers/loyalty";
import { blogRouter } from "./routers/blog";

export const appRouter = router({
  clubs: clubsRouter,
  events: eventsRouter,
  auth: authRouter,
  tickets: ticketsRouter,
  dashboard: dashboardRouter,
  checkins: checkinsRouter,
  loyalty: loyaltyRouter,
  blog: blogRouter,
});

export type AppRouter = typeof appRouter;
