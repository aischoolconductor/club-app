import { router } from "./trpc";
import { clubsRouter } from "./routers/clubs";
import { eventsRouter } from "./routers/events";
import { authRouter } from "./routers/auth";
import { ticketsRouter } from "./routers/tickets";
import { dashboardRouter } from "./routers/dashboard";
import { checkinsRouter } from "./routers/checkins";
import { loyaltyRouter } from "./routers/loyalty";
import { blogRouter } from "./routers/blog";
import { chatRouter } from "./routers/chat";
import { ratingsRouter } from "./routers/ratings";
import { proposalsRouter } from "./routers/proposals";
import { menuRouter } from "./routers/menu";

export const appRouter = router({
  clubs: clubsRouter,
  events: eventsRouter,
  auth: authRouter,
  tickets: ticketsRouter,
  dashboard: dashboardRouter,
  checkins: checkinsRouter,
  loyalty: loyaltyRouter,
  blog: blogRouter,
  chat: chatRouter,
  ratings: ratingsRouter,
  proposals: proposalsRouter,
  menu: menuRouter,
});

export type AppRouter = typeof appRouter;
