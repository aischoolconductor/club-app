# Architecture Research: ClubApp

> **Status:** Research — Pre-implementation architecture survey  
> **Date:** 2026-06-12  
> **Context:** Greenfield white-label private club platform (Web + Android + iOS)

---

## System Architecture Overview

ClubApp follows a **monorepo with per-instance deployment** pattern. Each club gets its own complete stack deployed under its own domain — separate API, separate database, separate file storage, separate WebSocket server. A shared CLI/admin tool handles provisioning, content scraping, and instance lifecycle.

```
┌──────────────────────────────────────────────────────────────────┐
│                        CLUB INSTANCE N                            │
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────────────┐  │
│  │ Web App  │  │ iOS App  │  │ Android  │  │  Admin Panel    │  │
│  │ (React)  │  │ (RN)     │  │ (RN)     │  │  (React, web)   │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └───────┬─────────┘  │
│       │              │             │                 │            │
│       └──────────────┼─────────────┼─────────────────┘            │
│                      │             │                              │
│              ┌───────┴──────┬──────┴───────┐                      │
│              │   REST API   │  WebSocket   │                      │
│              │   (Rust)     │  (Rust)      │                      │
│              └───────┬──────┴──────┬───────┘                      │
│                      │             │                              │
│              ┌───────┴─────────────┴───────┐                      │
│              │         PostgreSQL           │                      │
│              │    (per-instance DB)         │                      │
│              └─────────────────────────────┘                      │
│              ┌─────────────────────────────┐                      │
│              │    S3-compatible Storage     │                      │
│              │    (per-instance bucket)     │                      │
│              └─────────────────────────────┘                      │
└──────────────────────────────────────────────────────────────────┘

                              │
                              │
┌─────────────────────────────┴───────────────────────────────────┐
│                      PROVISIONING LAYER                           │
│                                                                   │
│  ┌─────────────────┐  ┌──────────────────┐  ┌─────────────────┐  │
│  │ Instance Manager │  │ Content Scraper  │  │ Template Engine │  │
│  │ (CLI + API)      │  │ (headless       │  │ (branding       │  │
│  │                  │  │  browser + LLM)  │  │  config gen)    │  │
│  └─────────────────┘  └──────────────────┘  └─────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

**Key architectural decisions:**

| Decision | Rationale |
|----------|-----------|
| Rust backend (Actix-Web or Axum) | Performance per instance, low memory footprint, single binary deployment simplifies per-club ops |
| React Native for mobile | Code sharing with web (shared TypeScript types, API client, business logic hooks) |
| React (Next.js or Vite SPA) for Web + Admin | Ecosystem maturity, RN skill overlap, rich component libraries |
| PostgreSQL per instance | Strong isolation guarantee; each club's data is physically separate |
| WebSocket via same Rust process | Avoids a separate real-time service for v1; adequate for club-scale concurrency |
| Per-instance deployment (not multi-tenant) | Explicit requirement — separate branding, domain, and data isolation |

---

## Component Breakdown

### Frontend Layer

#### Web App (Visitor-facing)
- **Architecture pattern:** SPA with server-side rendering for SEO-critical pages (event listing, blog). Next.js App Router or Vite + React Router depending on hydration needs.
- **Routing strategy:**
  - `/` — Landing / event calendar (public)
  - `/events/:id` — Event detail + ticket purchase (public view, auth-gated purchase)
  - `/auth/*` — Invite-code registration, login, password reset
  - `/profile` — User profile, visit history, loyalty status (auth)
  - `/chat` — Public club chat (auth)
  - `/messages` — Private messages (auth)
  - `/blog` — Club blog (public)
  - `/menu` — Bar/kitchen menu (public)
- **State management:** React Query (TanStack Query) for server state; Zustand for client-only state (theme, auth token, WebSocket connection state).
- **Theming:** CSS custom properties injected from club branding config at build time and runtime. Tailwind CSS with `theme` config generated per instance.

#### Mobile Apps (iOS + Android)
- **Shared code strategy:** React Native with Expo (managed workflow). Shared packages:
  - `@clubapp/api-client` — Generated TypeScript API client (shared with web)
  - `@clubapp/ui` — Shared component library (React Native Web compatible)
  - `@clubapp/hooks` — Business logic hooks (auth, events, chat, loyalty)
  - `@clubapp/types` — Shared TypeScript interfaces and Zod schemas
- **Platform-specific needs:**
  - **Push notifications:** FCM (Android) + APNs (iOS) via a shared notification relay
  - **QR scanning:** `expo-camera` / `expo-barcode-scanner` for check-in codes
  - **Deep linking:** Universal Links (iOS) + App Links (Android) for event sharing
  - **In-app purchases:** Platform-native payment sheets bridged through RN
  - **Secure storage:** `expo-secure-store` for auth tokens
- **Offline support:** Event calendar cached locally via React Query persistence; tickets accessible offline once purchased.

#### Admin Panel
- **Architecture:** Same React codebase as the web app, gated behind admin role. Separate route tree under `/admin/*`.
- **Relationship to main app:** Shares API client, auth system, and component library. Admin routes are code-split and only loaded when an admin user authenticates.
- **Key capabilities:**
  - Event CRUD with image upload, capacity limits, pricing tiers
  - Invite-code generation and management (batch, single-use, time-limited)
  - Loyalty program configuration (check-in thresholds, reward definitions)
  - Blog post editor (rich text or Markdown)
  - Menu management
  - Moderation queue (chat messages, event comments)
  - Analytics dashboard (ticket sales, attendance, active users)
  - Instance branding settings (logo, colors, fonts, domain)

---

### API Layer

#### Gateway/Proxy
- **Pattern:** The Rust HTTP server (Axum or Actix-Web) acts as its own reverse proxy. For production, Nginx or Caddy sits in front for TLS termination, static asset serving, and rate limiting.
- **API versioning:** URL-prefix based (`/api/v1/...`). Single active version per deployment; deprecation handled via response headers.
- **Rate limiting:** Token-bucket per IP + per user. Admin endpoints have separate, stricter limits.

#### Core Services (modular within the Rust binary)
The backend is structured as a modular monolith — one binary, but internally decomposed into domain crates:

| Service Crate | Responsibility |
|---------------|---------------|
| `clubapp-auth` | Invite-code validation, registration, login, JWT issuance/refresh, role management |
| `clubapp-events` | Event CRUD, calendar queries, capacity tracking, ticket type definitions |
| `clubapp-tickets` | Ticket purchase flow, order management, ticket QR generation, cancellation/refund |
| `clubapp-payments` | Payment provider abstraction (Stripe primary), webhook handling, idempotency |
| `clubapp-chat` | Public room message persistence, WebSocket session management, message fan-out |
| `clubapp-messages` | Private message threads, read receipts, push notification triggers |
| `clubapp-loyalty` | Check-in processing, point accrual, reward redemption, visit history |
| `clubapp-users` | Profile management, preferences, device token registration |
| `clubapp-blog` | Post CRUD, draft/publish workflow |
| `clubapp-menu` | Menu category/item management |
| `clubapp-media` | Image upload, resize/optimize, S3 presigned URL generation |
| `clubapp-branding` | Per-instance theme config serving, domain verification |

Cross-crate communication via direct function calls (same process). Eventually, if scale demands, crates can be extracted into microservices behind a message queue.

#### Real-time Services (WebSocket Strategy)
- **Approach:** Single WebSocket endpoint (`/ws`) that upgrades to a persistent connection after JWT authentication (token passed as query param for browser WebSocket limitation).
- **Message protocol:** JSON frames with `{ type, payload, timestamp, sender_id }`.
- **Room model:**
  - Public room: one per club instance, all authenticated users auto-joined.
  - Private threads: ephemeral rooms created when two users message each other.
- **Persistence:** All messages stored in PostgreSQL. WebSocket server writes incoming messages to DB then fans out to connected clients in the same room.
- **Scale ceiling:** Realistically 5K–10K concurrent connections per Rust instance. Club-scale (100–1K concurrent) is well within range. If needed later, extract to a dedicated service with Redis Pub/Sub for cross-node fan-out.

---

### Data Layer

#### Database Schema Strategy
- **Model:** **Database-per-instance** (not multi-tenant with discriminator columns).
- **Rationale:**
  - Physical data isolation = strongest security guarantee. No risk of cross-club data leakage at the query level.
  - Simple backup/restore per club. Club wants their data? Dump their DB.
  - No tenant-id column on every table. No risk of forgetting a WHERE clause.
  - Club-specific schema extensions possible later without affecting others.
- **Migration strategy:** A shared migrations directory applied to each instance DB at deploy time. Flyway-style but managed through a Rust migration runner embedded in the binary.
- **Schema highlights:**
  - `clubs` — instance metadata (name, domain, branding JSON, plan tier)
  - `users` — profiles, role (user/admin), invite_code_used
  - `invite_codes` — code, usage limit, expiry, created_by
  - `events` — title, description, datetime, venue, capacity, image refs
  - `ticket_types` — event_id, name, price, quantity_available
  - `orders` — user_id, total, status (pending/paid/cancelled/refunded), payment_intent_id
  - `order_items` — order_id, ticket_type_id, quantity, unit_price
  - `tickets` — order_item_id, QR code, status (valid/used/cancelled), check_in_at
  - `check_ins` — user_id, event_id, ticket_id, timestamp, method (qr/manual)
  - `loyalty_points` — user_id, amount, source (check_in/purchase/admin), expires_at
  - `loyalty_rewards` — definition (name, points_cost, description)
  - `reward_redemptions` — user_id, reward_id, timestamp
  - `chat_messages` — room_id, sender_id, content, created_at
  - `private_messages` — thread_id, sender_id, content, read_at
  - `blog_posts` — title, slug, body, status, author_id, published_at
  - `menu_categories` / `menu_items` — name, description, price, image
  - `media_assets` — key, original_name, mime_type, size, uploaded_by

#### File/Media Storage
- **Approach:** S3-compatible object storage (MinIO for self-hosted, AWS S3 for managed). One bucket per club instance, namespaced as `club-{instance_id}`.
- **Access pattern:** Presigned URLs for uploads (client uploads directly to S3). For downloads, either presigned URLs or a thin CDN (Cloudflare) in front of the bucket with path-based caching rules.
- **Image processing:** On upload, trigger a server-side resize/optimize pipeline producing thumbnails (event cards), medium (detail pages), and original. Store variants under `{asset_id}/thumb.webp`, `{asset_id}/medium.webp`, `{asset_id}/original.ext`.

#### Caching Strategy
| What | Where | When | TTL |
|------|-------|------|-----|
| Event listing (public) | Server memory (in-memory cache) or Redis | On first request after invalidation | 5 min, invalidated on event CRUD |
| Club branding config | Server memory, loaded at startup | Boot time, reloadable via admin trigger | Until config change |
| User session (JWT) | Client-side (SecureStore/HttpOnly cookie) | At login, refreshed on each request | Access: 15 min, Refresh: 7 days |
| Event detail (public) | CDN / server cache | First request | 10 min |
| Rate-limit counters | In-memory (per-process) | On each request | Window-based (1 min sliding) |
| S3 presigned URLs | N/A (generated on demand) | When client requests upload | 5 min |

**v1 guidance:** Start with in-memory caching only. Add Redis when a single Rust process can't hold enough cache or you need cross-process invalidation. Premature Redis is complexity without benefit at club scale.

---

### White-label Architecture

This is the defining architectural constraint. Every decision flows from "separate instance per club, own branding."

#### Instance Isolation
- **Database isolation:** Dedicated PostgreSQL database per club. Created at provisioning time via a template or migration run.
- **Filesystem/storage isolation:** Dedicated S3 bucket or bucket prefix per club.
- **Process isolation:** Each club instance runs as a separate OS process (or container). In Kubernetes: one Deployment per club, with namespace isolation optional but recommended for production.
- **Network isolation:** Each instance binds to its own domain. No cross-instance API calls in normal operation.
- **No shared user table, no tenant-id columns, no cross-club queries.** If we need aggregate analytics across clubs later, that's a separate analytics pipeline — never direct DB queries.

#### Branding System
- **Configuration schema** (per instance, stored in DB `clubs` table and served as a JSON endpoint):
  ```json
  {
    "club_name": "Jazz & Blues Club",
    "domain": "jazzblues.example.com",
    "branding": {
      "logo_url": "https://cdn.jazzblues.example.com/branding/logo.svg",
      "favicon_url": "...",
      "primary_color": "#1a1a2e",
      "secondary_color": "#e94560",
      "font_family": "Inter",
      "border_radius": "8px"
    },
    "features": {
      "chat_enabled": true,
      "blog_enabled": true,
      "menu_enabled": true,
      "loyalty_enabled": false
    }
  }
  ```
- **Injection mechanism:**
  - **Build time:** During instance provisioning, generate a `.env` file with `CLUB_INSTANCE_ID` and `API_URL`. A branding JSON is embedded in the web app build or fetched at boot.
  - **Runtime (web):** Web app fetches `/api/v1/branding` on first load (unauthenticated endpoint). CSS custom properties are applied to `:root` dynamically. React context makes branding available to all components.
  - **Runtime (mobile):** App fetches branding on cold start. Logo, colors, and club name applied to splash screen, navigation, and themed components. Stored in local storage; refreshed on app foreground.
  - **Admin panel:** Admin can upload logo, change colors via a settings page. Changes propagate instantly (cache invalidation on save).

#### Domain Routing
- **Pattern:** Each instance owns exactly one domain (e.g., `app.jazzclub.com`). DNS A/AAAA record points to the shared load balancer or Kubernetes ingress.
- **Routing mechanism:**
  - **TLS termination layer** (Nginx/Caddy/Traefik) inspects `Host` header or SNI.
  - Routes to the correct backend service (instance-specific container) based on domain.
  - `*.clubapp.internal` for internal routing if using a service mesh.
- **Wildcard TLS:** Let's Encrypt via cert-manager (Kubernetes) or Caddy's automatic HTTPS. One certificate per club domain.
- **Mobile deep links:** Custom scheme (`clubapp-{instance_id}://`) plus universal links (`https://app.jazzclub.com/...`) configured per instance at build time.

#### Deployment Strategy
- **Model:** Shared infrastructure, per-instance application instances.
- **Container orchestration:** Kubernetes.
  - Each club = one Namespace containing: API server (Deployment), Admin/Web static assets served by Nginx container, DB (StatefulSet or external managed PostgreSQL reference).
  - Alternatively, for early-stage simplicity: Docker Compose per club on a single VM, with Nginx reverse proxy in front. Migrate to K8s when you hit 10+ clubs or need autoscaling.
- **Provisioning flow:**
  1. `clubapp-cli provision --club-name "Jazz Club" --domain "app.jazzclub.com" --source-url "https://jazzclub.com"`
  2. CLI creates DB, runs migrations, seeds branding config.
  3. CLI triggers content scraper against `source-url`.
  4. Scraped content (events, menu, blog posts) inserted into DB.
  5. Web + mobile builds triggered with instance-specific env vars.
  6. DNS record created/verified.
  7. TLS certificate provisioned.
  8. Instance live.
- **Update strategy:** Rolling update per instance. `clubapp-cli deploy --instance jazzclub --version 1.2.0`. One instance at a time, smoke test, proceed to next.

---

### Auth & Security

#### Invite-code System
- **Generation:**
  - Admin generates codes via Admin Panel (dashboard → invite codes → generate).
  - Parameters: quantity (batch), usage limit (1–N or unlimited), expiry date, optional label ("Staff invites", "VIP batch").
  - Codes are cryptographically random: 8–10 character alphanumeric, generated via `crypto.randomUUID()` or CSPRNG, stored hashed in DB (SHA-256).
- **Validation flow:**
  1. User visits registration page, enters invite code.
  2. Server looks up hashed code in `invite_codes` table.
  3. Checks: exists, not expired, usage count < limit, not revoked.
  4. If valid: returns success, marks code usage count +1 (atomic increment).
  5. Registration proceeds: email, password, display name.
  6. On registration complete: user created, linked to `invite_code_id` used.
- **One-time codes:** Usage limit = 1. Code becomes "used" after successful registration.
- **Reusable codes:** Usage limit > 1 or NULL. Admin can revoke at any time.
- **Edge cases:**
  - Code entered but registration not completed? Reserve with a 15-minute TTL. If TTL expires, usage count decremented.
  - Already-registered user enters another code? Rejected — one code per user.

#### Session Management
- **Strategy:** JWT access + refresh token pair.
  - **Access token:** Short-lived (15 min), signed with HS256 or RS256, contains `{ user_id, role, instance_id }`. Sent as `Authorization: Bearer <token>`.
  - **Refresh token:** Long-lived (7 days), opaque random string stored in DB `refresh_tokens` table with `{ user_id, token_hash, expires_at, revoked }`. Sent as HTTP-only, Secure, SameSite=Strict cookie.
  - **Rotation:** On refresh, old refresh token revoked, new one issued. Limits window for stolen refresh tokens.
- **WebSocket auth:** Access token passed as `?token=` query param on WebSocket upgrade. Server validates JWT before accepting connection. Token checked on each incoming message (or periodically via server-side expiry tracking).
- **Admin sessions:** Same JWT mechanism, but admin endpoints check `role == 'admin'` claim. Admin Panel requires re-authentication for sensitive operations (generate invite codes, change branding).

---

### Integration Points

#### Payment Provider
- **Primary choice:** Stripe (best developer experience, wide currency support, mature webhook system).
- **Integration pattern:**
  - **Client side:** Stripe Elements (web) / `stripe-react-native` (mobile) for collecting payment details. Card data never touches ClubApp servers.
  - **Server side:**
    1. Client requests `POST /api/v1/orders` with `{ event_id, ticket_type_id, quantity }`.
    2. Server creates `Order` (status: `pending`), calculates total, creates Stripe PaymentIntent.
    3. Server returns `{ client_secret, order_id }` to client.
    4. Client confirms payment via Stripe SDK.
    5. Stripe sends `payment_intent.succeeded` webhook to ClubApp server.
    6. Server verifies webhook signature, updates Order status to `paid`, generates Ticket records with QR codes, sends confirmation email/push notification.
  - **Idempotency:** Stripe PaymentIntent idempotency keys prevent double-charge. Server checks webhook `idempotency_key` before processing.
  - **Failure handling:** If webhook never arrives (network issue), a scheduled job polls Stripe for PaymentIntents older than 30 min still in `processing` state. Webhook is the happy path; polling is the safety net.
- **Fallback provider:** Abstract behind a `PaymentProvider` trait in Rust so Stripe can be swapped or supplemented later.

#### Content Scraping (Initial Data Population)
- **Approach:** Semi-automated pipeline using headless browser + LLM extraction.
- **Flow:**
  1. CLI or admin triggers: "Scrape from https://jazzclub.com".
  2. **Phase 1 — Crawl:** Headless Chromium (via `fantoccini` or Playwright) loads the club's website. Extracts raw HTML for key pages: events, menu, about, contact.
  3. **Phase 2 — Extract:** LLM (GPT-4o or Claude) receives HTML fragments with a structured extraction prompt: "Extract events as JSON with title, date, description, image_url. Extract menu items as JSON with name, category, description, price."
  4. **Phase 3 — Validate:** Extracted JSON validated against Zod/JSON Schema. Items that fail validation flagged for manual review.
  5. **Phase 4 — Import:** Validated items inserted into DB, images downloaded and re-uploaded to S3, admin notified of results.
  6. **Phase 5 — Review:** Admin sees a dashboard: "We found 12 events, 8 blog posts, 23 menu items. Review and publish."
- **Fallback:** If LLM extraction is unavailable/too costly, fall back to CSS-selector-based scraping with per-site configuration. This is more brittle but works for known CMS patterns (WordPress, Wix, Squarespace).
- **Scope:** This is a provisioning-time operation, not a real-time sync. If the club updates their website later, re-scraping is manual or scheduled.

---

## Data Flow Examples

### 1. Ticket Purchase
```
User (Browser/App)
  │
  │  1. GET /api/v1/events/42
  ▼
API Server ────► PostgreSQL (event + ticket_types)
  │
  │  2. POST /api/v1/orders { event_id, ticket_type_id, quantity }
  ▼
API Server ────► PostgreSQL (INSERT order, status=pending)
  │               │
  │               └──► Stripe API (create PaymentIntent)
  │
  │  3. Return { client_secret, order_id }
  ▼
User ──────────► Stripe SDK (confirm payment, card data never hits our server)
  │
  │  4. Stripe webhook → POST /api/v1/webhooks/stripe { payment_intent.succeeded }
  ▼
API Server
  │  ┌─ Verify webhook signature (Stripe SDK)
  │  ├─ UPDATE order SET status='paid'
  │  ├─ INSERT tickets (one per quantity, each with QR UUID)
  │  ├─ INSERT loyalty_points (purchase reward, if configured)
  │  ├─ SEND push notification ("Ticket confirmed!")
  │  └─ SEND email with ticket PDF/QR
  ▼
User receives confirmation + ticket QR
```

### 2. Check-in Flow
```
User at venue
  │
  │  1. Opens app → Profile → "My Tickets" → Taps ticket → QR displayed
  ▼
Staff (Admin app or dedicated scanner)
  │
  │  2. Scans QR via `expo-camera`
  │     POST /api/v1/check-ins { ticket_qr_uuid }
  ▼
API Server
  │  ┌─ Validate: ticket exists, status='valid', matches event happening now (±2h window)
  │  ├─ UPDATE ticket SET status='used', check_in_at=NOW()
  │  ├─ INSERT check_ins record
  │  ├─ INSERT loyalty_points (check-in reward)
  │  ├─ CHECK loyalty thresholds: if points > reward threshold → notify user
  │  └─ RETURN { success: true, points_earned: 50 }
  ▼
Staff screen: "Check-in confirmed! John D. — 50 pts earned."
User push notification: "Welcome to Jazz Night! You earned 50 loyalty points."
```

### 3. Chat Message
```
User A (Mobile App)
  │
  │  1. WebSocket connection established (JWT-authenticated)
  │  2. Send: { type: "chat_message", payload: { room: "public", content: "Who's coming tonight?" } }
  ▼
WebSocket Server (Rust, same process as API)
  │  ┌─ Validate token claims (user_id, not banned)
  │  ├─ INSERT INTO chat_messages (room_id, sender_id, content)
  │  ├─ FAN OUT to all WebSocket connections joined to "public" room:
  │  │     { type: "chat_message", payload: { id: 8812, sender: { id, name, avatar }, content: "...", timestamp } }
  │  └─ If User B is offline: trigger push notification (optional, configurable)
  ▼
User B (Web) receives message in real-time
User C (iOS) receives message in real-time
```

### 4. Instance Provisioning
```
Operator (CLI)
  │
  │  1. clubapp-cli provision --club-name "Jazz Club" --domain "app.jazzclub.com" --source-url "https://jazzclub.com"
  ▼
Instance Manager
  │  ┌─ Validate domain availability, DNS check
  │  ├─ CREATE DATABASE jazzclub_instance
  │  ├─ RUN migrations
  │  ├─ INSERT club metadata (name, domain, plan)
  │  ├─ CREATE S3 bucket "clubapp-jazzclub"
  │  ├─ TRIGGER Content Scraper → https://jazzclub.com
  │  │     ├─ Crawl HTML pages
  │  │     ├─ LLM extraction → events, menu, blog
  │  │     ├─ Validate → flag issues
  │  │     └─ INSERT into DB
  │  ├─ BUILD web app with CLUB_INSTANCE_ID env
  │  ├─ DEPLOY API container + static assets
  │  ├─ PROVISION TLS certificate
  │  └─ RETURN { admin_url, admin_temp_password, summary: "12 events, 8 posts imported" }
  ▼
Operator: shares admin_url + temp_password with club owner
Club owner: logs in, reviews imported content, customizes branding
```

---

## Suggested Build Order

The build order is driven by "what gives the club owner the fastest time-to-value demo."

### Phase 1: Core Platform Skeleton (Weeks 1–3)
**Components:** Database schema + migrations, auth system (registration + login + JWT), user profiles, instance provisioning CLI, branding config endpoint.

**Why first:** Nothing else works without auth and instance infrastructure. The provisioning CLI is the sales tool — it must work before any demo. Branding endpoint proves the white-label model end-to-end.

**Deliverable:** CLI can provision an instance. User can register with invite code and log in. Web app shows club logo and colors.

### Phase 2: Event System + Ticket Purchase (Weeks 4–7)
**Components:** Event CRUD (admin), event calendar API + UI, ticket types, order creation, Stripe integration, ticket QR generation, email notifications.

**Depends on:** Phase 1 (auth, DB, provisioning).

**Why second:** This is the v1 core monetization path. The club owner can see events, sell tickets, and make money. This is the "shut up and take my money" milestone.

**Deliverable:** Admin creates events. Users browse calendar, buy tickets, receive QR codes.

### Phase 3: Admin Panel + Content Scraping (Weeks 8–10)
**Components:** Full admin panel UI (events, blog, menu, invite codes, branding settings), content scraper pipeline (headless browser + LLM extraction), media upload/management.

**Depends on:** Phase 2 (event system is the first admin-managed content; others follow the same pattern).

**Why third:** Phase 2 proves the content management pattern with events. Phase 3 generalizes it and adds the scraping magic that makes the sales demo work: "Look, we already imported your whole website."

**Deliverable:** Admin panel is fully functional. Scraper can ingest a club website and populate events + menu + blog.

### Phase 4: Chat + Messaging (Weeks 11–13)
**Components:** WebSocket server, public chat room, private messaging, message persistence, push notification integration for messages.

**Depends on:** Phase 1 (auth, WebSocket auth uses JWT), Phase 2 (notifications infrastructure).

**Why fourth:** Community features are important but secondary to the monetization path. You can sell a club on "events + tickets" without chat. Chat makes the app sticky.

**Deliverable:** Users can chat in public room and send private messages. Offline users get push notifications.

### Phase 5: Loyalty System (Weeks 14–16)
**Components:** Check-in processing (QR scan by staff), point accrual rules engine, reward definitions, redemption flow, visit history in profile.

**Depends on:** Phase 2 (ticket system — check-ins validate against purchased tickets), Phase 1 (user profiles for history display).

**Why fifth:** Loyalty is a retention feature, not an acquisition feature. It matters once the club has active users and repeat events.

**Deliverable:** Staff scans tickets at door. Users earn points. Admin defines rewards. Users redeem points.

### Phase 6: Mobile Apps (Weeks 17–21)
**Components:** React Native app shell, shared code extraction from web, push notification setup (FCM + APNs), QR scanning for check-in, deep linking, platform-specific payment sheets.

**Depends on:** Phases 1–5 (all features must exist before they can be ported to mobile).

**Why sixth:** The web app validates all features first and is faster to iterate on. Mobile apps are a distribution channel, not a feature development platform. Building web-first lets you ship features weekly; mobile release cycles are slower.

**Deliverable:** iOS and Android apps in stores (or TestFlight/Internal Testing). Feature parity with web app.

### Phase 7: Polish + Scale (Weeks 22+)
**Components:** Performance optimization, CDN integration, monitoring/alerting, automated backup/restore, multi-instance management dashboard, analytics pipeline.

**Depends on:** Everything above.

**Deliverable:** Production-ready platform. Operator can manage dozens of instances from a central dashboard.

---

## Component Dependencies

```
                    ┌──────────────────────┐
                    │  Instance Provisioning │ ◄── Entry point for everything
                    └──────────┬───────────┘
                               │ creates
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
    ┌─────────────┐  ┌──────────────┐  ┌───────────────┐
    │  Database    │  │  S3 Storage  │  │  DNS + TLS    │
    └──────┬──────┘  └──────┬───────┘  └───────────────┘
           │                │
           ▼                │
    ┌─────────────┐         │
    │ Auth System │         │
    │ (invite     │         │
    │  codes,     │         │
    │  JWT)       │         │
    └──────┬──────┘         │
           │                │
           ▼                │
    ┌─────────────┐         │
    │ User        │         │
    │ Profiles    │         │
    └──────┬──────┘         │
           │                │
     ┌─────┴─────┐          │
     ▼           ▼          │
┌─────────┐ ┌─────────┐     │
│ Events  │ │  Blog   │     │
│ System  │ │ System  │     │
└────┬────┘ └─────────┘     │
     │                      │
     ▼                      │
┌─────────┐                 │
│ Tickets │──► Stripe       │
│ +       │──► Media/QR ────┘
│ Orders  │──► Email/Push
└────┬────┘
     │
     ▼
┌─────────┐
│ Check-in│──► Loyalty ──► Rewards
│ System  │
└─────────┘

┌─────────┐     ┌──────────┐
│  Chat   │     │ Messages │
│ (public)│     │(private) │
└────┬────┘     └────┬──────┘
     │               │
     └───────┬───────┘
             │
             ▼
     ┌──────────────┐
     │  WebSocket   │
     │  + Push      │
     └──────────────┘
```

**Key dependency chain:**
- Database → Auth → Users → Everything else
- Events → Tickets → Orders → Payments
- Tickets → Check-ins → Loyalty → Rewards
- Auth → WebSocket → Chat + Messages
- Media storage is used by Events, Blog, Menu, Branding (horizontal dependency)
- Content Scraper feeds into Events, Blog, Menu (provisioning-time dependency, not runtime)

---

## Technology Stack Recommendation

| Layer | Technology | Why |
|-------|-----------|-----|
| Backend API | Rust (Axum) | Single binary deployment, low resource per instance, type safety, async performance |
| Database | PostgreSQL 16 | Mature, rich feature set (JSONB, full-text search, row-level security as option) |
| WebSocket | `axum::extract::ws` (built-in) | No extra service — same Rust process handles HTTP + WS |
| Web Frontend | React 19 + Vite + React Router 7 | Fast builds, SPA with optional SSR, large ecosystem |
| Mobile | React Native 0.76+ with Expo SDK 52 | Code sharing with web, managed build pipeline, OTA updates |
| Admin Panel | Same React codebase, route-gated | Zero duplication, shared components and API client |
| State (Web/Mobile) | TanStack Query + Zustand | Industry-standard, excellent TypeScript support |
| UI Components | Tailwind CSS + shadcn/ui (web), custom RN components (mobile) | Consistent design tokens, themable via CSS vars |
| Payments | Stripe | Best DX, global coverage, mature mobile SDKs |
| File Storage | MinIO (self-hosted) or AWS S3 | S3-compatible, presigned URLs, simple |
| Email | Postmark or Resend | Transactional email, good API, templates |
| Push Notifications | Firebase Cloud Messaging + APNs via a unified service | Industry standard |
| Containerization | Docker + Kubernetes (production), Docker Compose (dev/early) | Gradual complexity path |
| CI/CD | GitHub Actions | Build per-instance, deploy per-instance |
| Monitoring | Prometheus + Grafana (self-hosted) or Sentry (errors) + Better Stack (uptime) | Observability without vendor lock-in |

---

## Open Questions / Risks

1. **Club scale assumptions:** How many concurrent users per club? 100? 1,000? 10,000? This determines whether in-memory caching is sufficient or Redis is required from day one.
2. **Payment provider geography:** Stripe works in 46 countries. If clubs are in unsupported regions, need a fallback provider (e.g., YooKassa for Russia, Razorpay for India).
3. **Mobile app store review:** White-label apps with identical code but different branding may face App Store rejection (guideline 4.2.6 — "apps created from a commercialized template"). Mitigation: each app must have meaningful unique content (events, blog) before submission, not just a reskin.
4. **Content scraper reliability:** Club websites vary wildly. The LLM-based scraper is flexible but expensive per provisioning. A CSS-selector fallback for common CMS patterns (WordPress, Wix) reduces cost and improves reliability for 80% of cases.
5. **Real-time chat at scale:** Single-process WebSocket works for club-scale. If a club becomes huge (10K+ concurrent), the fan-out model needs Redis Pub/Sub. Monitor per-instance connection counts and set an alert threshold.
6. **Database backup strategy:** Per-instance databases mean per-instance backup jobs. Automate from day one — `pg_dump` cron per instance, uploaded to S3. Restore tested weekly.
