import { router } from "./trpc";
import { clubsRouter } from "./routers/clubs";
import { eventsRouter } from "./routers/events";
import { authRouter } from "./routers/auth";
import { ticketsRouter } from "./routers/tickets";

export const appRouter = router({
  clubs: clubsRouter,
  events: eventsRouter,
  auth: authRouter,
  tickets: ticketsRouter,
});

export type AppRouter = typeof appRouter;
