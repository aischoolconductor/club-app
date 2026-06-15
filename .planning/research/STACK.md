# Stack Research: ClubApp

## Recommended Stack

### Frontend (Mobile + Web)

- **Framework (Mobile)**: React Native 0.76+ with Expo SDK 52 — [De facto standard for cross-platform mobile in 2025. Expo's managed workflow eliminates native build configuration pain, provides OTA updates (critical for white-label: fix bugs across all club instances without app store resubmission), and Expo Application Services (EAS) handles CI builds for both iOS and Android. SDK 52 shipped React 19 + New Architecture by default. The `expo-dev-client` pattern lets us add native modules (camera, push notifications, in-app purchases) without ejecting.]

- **Framework (Web)**: Next.js 15 with App Router — [Best-in-class React meta-framework. App Router gives us server components, streaming SSR, and route groups — all critical for the admin panel's complex data tables and the public-facing blog/event pages that need SEO. Middleware at the edge handles invite-code gating before the request reaches the app. Turbopack (stable in 15) makes dev iteration fast.]

- **UI Library (Mobile)**: NativeWind 4 + React Native Reusables — [Tailwind CSS in React Native via NativeWind. Combined with `react-native-reusables` (shadcn/ui port for React Native), gives us a consistent design system across mobile and web. White-label theming becomes a single Tailwind config swap per club instance.]

- **UI Library (Web)**: shadcn/ui + Tailwind CSS 4 — [Component primitives built on Radix. Copy-paste ownership model means no dependency lock-in. Tailwind 4's CSS-first configuration with `@theme` and `@layer` makes per-club branding trivial — drop a custom CSS file per instance and the entire color scheme, typography, and spacing adapts.]

- **State Management**: Zustand 5 + TanStack Query (React Query) v5 — [Zustand for client-side state (auth session, shopping cart, chat unread counts). TanStack Query for server state (event list, tickets, user profile). This split avoids the typical Redux bloat. Both are lightweight, TypeScript-first, and well-maintained. Zustand's persist middleware handles offline cart and draft data.]

- **Navigation (Mobile)**: Expo Router v4 — [File-based routing that mirrors Next.js App Router conventions. Single mental model for routing across web and mobile. Deep linking works out of the box for push notification → ticket detail flows.]

### Backend

- **Runtime**: Bun 1.2+ (primary) / Node.js 22 LTS (fallback) — [Bun delivers 3-4x faster startup than Node.js for API handlers, has a built-in test runner, bundler, and package manager. Critically, Bun's `bun build --compile` produces a single binary — deploy a self-contained API per club instance with zero install steps. Node.js 22 LTS is the safety net for packages that still need it.]

- **Framework**: Hono 4 — [Ultra-lightweight (14 KB) web framework. Runs on Bun, Node, Cloudflare Workers, and AWS Lambda — one codebase, deploy anywhere. Built-in RPC client gives end-to-end type safety without code generation. Middleware for CORS, auth, rate limiting, and compression is included. Perfect for a white-label API that might deploy to different hosts per club.]

- **API Style**: tRPC v11 + REST (hybrid) — [tRPC for all internal API communication: mobile app ↔ API, admin panel ↔ API. End-to-end type safety means the mobile team can't ship a broken API call — the build fails. REST endpoints for external integrations: Stripe webhooks, club website scraping callbacks, future third-party integrations. Hono's built-in RPC client bridges the gap if tRPC feels too heavy for certain routes.]

- **Validation**: Zod 3 — [Single source of truth for validation schemas shared across tRPC routers, form validation on the frontend, and database column types via `drizzle-zod`. Write a schema once, get runtime validation + TypeScript types + DB constraints.]

- **ORM**: Drizzle ORM — [SQL-like query builder with TypeScript inference. Lighter and faster than Prisma (no code generation engine), produces predictable SQL, and the migration system is straightforward. The `drizzle-kit` CLI handles schema introspection for the content pre-population pipeline — scrape the club's existing website structure and mirror it as database rows.]

- **Real-time (Chat)**: WebSocket via Hono's built-in WS support + Redis Pub/Sub — [Hono 4 has first-class WebSocket support on Bun/Node. Each API instance handles WS connections; Redis Pub/Sub fans out messages across instances when a club scales beyond a single server. For private messages, a simple room-per-conversation pattern suffices. For public chat, a room-per-club pattern.]

### Database

- **Primary DB**: PostgreSQL 17 — [The most battle-tested relational database. JSONB columns handle semi-structured data (club menu items, loyalty rules). Full-text search for event/blog discovery. Row-Level Security as a defense-in-depth layer for multi-user access patterns. PostgreSQL's `pg_cron` extension handles scheduled tasks (event reminders, loyalty tier recalculation) without a separate job queue in early stages.]

- **Caching**: Redis 7 (Upstash for cloud, Valkey for self-hosted) — [Session storage, rate limiting, real-time presence (chat online users), and query result caching. Upstash provides a serverless Redis with per-instance pricing — one Redis database per club at low cost. Valkey is the open-source fork gaining traction post-Redis license change and is suitable for self-hosted deployments.]

- **File Storage**: Cloudflare R2 — [S3-compatible object storage with zero egress fees. Each club instance gets an R2 bucket (or prefix). Stores: club logo, event images, user avatars, blog media, menu photos. Zero egress is critical for white-label — a popular club shouldn't incur surprise bandwidth bills. Falls back to AWS S3 or MinIO (self-hosted) via the S3 API abstraction.]

- **Full-Text Search**: PostgreSQL `tsvector` + `pg_trgm` for v1; migrate to Meilisearch if needed — [PostgreSQL's built-in FTS handles event name/description search and blog search adequately for <100K rows. Meilisearch (self-hosted, open-source) is the fall-forward option when search becomes a bottleneck — it's easier to operate than Elasticsearch and has great relevance out of the box.]

### Authentication & Payments

- **Auth**: Better Auth v1 — [Modern, framework-agnostic auth library. Supports email/password, OAuth (if clubs want Google/Apple sign-in later), and magic links. Plugs into Hono as middleware. Provides session management, role-based access (club member vs. admin vs. owner), and is database-agnostic — works with our PostgreSQL via Drizzle adapter. The invite-code flow is custom business logic layered on top: on registration, validate the code against a `club_invite_codes` table, mark it as consumed (or decrement use count), and create the user with a `club_member` role.]

- **Payments**: Stripe — [The gold standard for payment processing. Stripe Checkout handles the ticket purchase flow with minimal PCI compliance burden (Stripe hosts the payment page). Stripe Connect is the future-proof choice if the platform model evolves (club owners receiving payouts). Webhook integration via Stripe CLI for local dev. Support for Apple Pay / Google Pay through Stripe's Payment Element. The ticket inventory system is custom: a `tickets` table with `available_count`, decremented atomically on successful payment via Stripe's idempotency keys.]

### Admin Panel

- **Framework**: Same Next.js 15 app, route group `(admin)` — [No separate admin SPA. The admin panel lives in the same Next.js app under `/admin/*` routes, protected by auth middleware. This shares components (event form = same component used on public event page with edit mode), types, and API client. Zero duplication. The admin layout uses a different sidebar/nav than the public layout via Next.js layout nesting.]

- **Rich Text**: TipTap (based on ProseMirror) — [For blog editor, event descriptions, and menu content. Extensible, headless, works in React DOM. Content stored as HTML + a JSON representation for the mobile app to render natively.]

- **Content Pre-population**: Custom CLI script (Bun) — [A script that takes a club website URL, scrapes it (Cheerio for HTML parsing), extracts: events (date, title, description), blog posts, menu items, contact info. Outputs a JSON/CSV seed file. The deploy pipeline runs this script, then seeds the database with `drizzle-kit seed`. The admin reviews and publishes, rather than starting from zero. This is the "wow" sales demo: deploy → pre-populated → show the owner their content already in the app.]

### Deployment & DevOps

- **Hosting**: Fly.io or Hetzner + Docker — [White-label model: one instance per club. Fly.io lets us `fly launch` per club with a `fly.toml` template — each club gets a container + PostgreSQL + Redis on its own subdomain (`clubname.clubapp.io` or custom domain). Hetzner is the cost-optimized alternative: a single beefy VPS running multiple Docker Compose stacks, each with its own database container, behind Caddy as a reverse proxy with automatic TLS. For the sales pipeline (demo → paid), Fly.io's per-instance pricing keeps costs proportional to revenue.]

- **CI/CD**: GitHub Actions — [Free for public repos, generous for private. Workflow per club instance: on push to `clubs/<club-name>` branch or on manual trigger, build the Docker image, run migrations, deploy to the target host. A separate workflow runs the content pre-population scraper on first deploy.]

- **Containerization**: Docker with multi-stage builds — [Bun's `bun build --compile` produces a ~60 MB binary. Dockerfile: Bun stage builds the binary, distroless stage runs it. The Next.js web app builds to static output where possible (ISR for dynamic pages). Mobile app builds happen on EAS (Expo Application Services) — GitHub Actions triggers an EAS build via `eas build --platform all --auto-submit`.]

- **White-label strategy**: Database-per-club + config-per-club — [Each club instance is: a PostgreSQL database (or schema), a Redis database number, an R2 bucket prefix, a Docker container running the Hono API, and a Next.js container. The instance config (`club.config.ts`) defines: club name, logo URL, primary color, custom domain, invite code prefix, Stripe account keys, and feature flags. At build time, Tailwind config reads the club colors; at runtime, the app reads the config from environment variables. A management dashboard (super-admin) tracks all instances, their health, and billing status. Scaling: a single VM can host 10-20 small clubs; popular clubs get their own VM or Fly.io app. Terraform or Pulumi provisions infrastructure per club declaratively.]

### What NOT to use

- **Flutter** — [While technically capable of web+mobile, Flutter Web is still not production-grade for content-heavy sites (SEO, accessibility, initial load size). The admin panel and public blog would suffer. Dart's ecosystem is smaller than TypeScript's for backend, payments, and CMS integrations. React Native + Next.js gives us the best of both worlds without compromise.]

- **Firebase/Firestore** — [Vendor lock-in to Google Cloud. Firestore's query model is restrictive for relational data (tickets belong to events belong to clubs). Pricing is unpredictable at scale. PostgreSQL gives us SQL, transactions, and the ability to self-host. Firebase Auth is fine, but Better Auth is more flexible and self-hosted.]

- **Prisma ORM** — [The Rust engine adds latency on serverless cold starts and a heavy dependency. Drizzle ORM is lighter, produces more predictable SQL, and the migration system is less magical. Prisma's `client` generation step is a friction point in CI that Drizzle avoids entirely.]

- **Kubernetes (for v1)** — [Overkill for the white-label model at this stage. Docker Compose on a VPS or Fly.io's container platform handles per-club isolation without the operational complexity of k8s. Revisit if the platform scales to 100+ clubs with sophisticated orchestration needs.]

- **Microservices** — [Premature at this stage. A well-structured monolith (Hono API) with clear module boundaries (events, tickets, chat, users, loyalty) can be split later. The white-label model already gives us per-club isolation at the infrastructure level; adding per-service isolation would multiply complexity without proportional benefit.]

### Confidence Levels

- **High**: React Native + Expo, Next.js 15, TypeScript, PostgreSQL, Drizzle ORM, Stripe, Tailwind CSS, Docker — [These are battle-tested, have massive communities, and the team can hire for them. No significant risk of deprecation or ecosystem collapse within the 2025-2027 window.]

- **Medium**: Hono, Better Auth, Bun runtime, tRPC, NativeWind — [All are production-ready and growing fast, but have smaller communities than Express/Fastify, NextAuth, Node.js, REST, and StyleSheet respectively. Bun specifically may have edge-case compatibility issues with some npm packages. Mitigation: Node.js fallback, and Hono runs on both. Better Auth is newer (v1 in 2025) but is the spiritual successor to Lucia Auth and has strong community momentum.]

- **Experimental**: Expo Router v4 (file-based routing maturity on mobile), Cloudflare R2 (if zero-egress policy changes), Bun standalone binary deployment — [These are sound bets but have less production history at scale than alternatives. Monitor and be ready to pivot: React Navigation as fallback for Expo Router, S3 for R2, Docker multi-stage Node builds for Bun binaries.]

---

*Last updated: 2025-07-11 — Stack research for greenfield ClubApp platform.*