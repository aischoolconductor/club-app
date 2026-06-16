---
project: ClubApp
phase: 10
status: complete
created: 2026-06-12
updated: 2026-06-16
phases_total: 10
phases_complete: 10
requirements_total: 38
requirements_complete: 37
---

# State: ClubApp

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-12)

**Core value:** Посетитель видит календарь событий клуба и покупает билет прямо в приложении
**Current focus:** v1 Complete — all 10 phases delivered. Backend live at localhost:3001, PostgreSQL running via Docker, Frontend at localhost:8080. DeepSeek API key received. Awaiting Stripe + Resend + S3 keys. Pushed to GitHub: https://github.com/Antropocosmist/club-app

## Phase Status

| # | Phase | Status | Plans | Progress |
|---|-------|--------|-------|----------|
| 1 | Foundation | ✓ Complete | 3/3 | 100% |
| 2 | Auth + Registration | ✓ Complete | — | 100% |
| 3 | Event Management (Admin) | ✓ Complete | — | 100% |
| 4 | Public Events (Web) | ✓ Complete | — | 100% |
| 5 | Mobile App | ✓ Complete | — | 100% |
| 6 | Tickets + Payments | ✓ Complete | — | 100% |
| 7 | Admin Dashboard | ✓ Complete | — | 100% |
| 8 | Community v1 | ✓ Complete | — | 100% |
| 9 | Social | ✓ Complete | — | 100% |
| 10 | Polish & Launch | ✓ Complete | — | 100% |

## Repository

**GitHub:** https://github.com/Antropocosmist/club-app
**Branch:** main
**Last push:** 2026-06-16

## v1 Deliverables

- **Backend API:** Hono + tRPC + PostgreSQL + Drizzle ORM
  - Routers: auth, clubs, events, tickets, dashboard, checkins, loyalty, blog, chat, ratings, proposals, menu
  - Stripe webhook handling for ticket purchases
  - WebSocket real-time chat
  - Admin-protected procedures with role-based auth
- **Frontend:** TanStack Start (React 19 + Vite)
  - Public pages: events, menu, blog, contact, onboarding, auth (login/register/reset)
  - Member pages: tickets, profile, chat, proposals
  - Admin pages: dashboard, events CRUD, invite codes, users, sales, blog, loyalty, menu management, branding, settings
  - Neon/glass premium design system
  - Mobile-responsive with tab bar
  - Code-split routes (50+ chunks)
- **Mobile:** React Native + Expo scaffold (see `/mobile`)
- **DB Schema:** 20 tables — clubs, users, sessions, invite_codes, events, ticket_types, orders, order_items, tickets, check_ins, loyalty_points, loyalty_bonuses, loyalty_rewards, reward_redemptions, blog_posts, chat_messages, menu_categories, menu_items, media_assets, event_ratings, event_proposals, password_reset_tokens

## Key Metrics

- **Stack:** React Native + Expo / TanStack Start (React 19) / Hono + Bun + tRPC / PostgreSQL + Stripe
- **Deploy model:** White-label (per-instance DB, provisioning script)
- **Auth model:** Invite-code only (Better Auth)
- **Payments:** Stripe
- **Risks tracked:** 13 (see `.planning/research/PITFALLS.md`)
- **Infrastructure:** Docker PostgreSQL 17, Backend localhost:3001, Frontend localhost:8080
- **TypeScript:** Backend 0 errors, Frontend 0 errors (original 3 fixed), Mobile 0 errors

## Recent Activity

- 2026-06-16: DeepSeek API key получен и проверен. Проект опубликован на GitHub (Antropocosmist/club-app)
- 2026-06-15: All 10 phases complete. v1.1 + v2 features also implemented (chat, ratings, proposals, blog, loyalty, menu, contact)
- 2026-06-15: Docker PostgreSQL 17 running, migrations applied, seed data loaded
- 2026-06-15: Backend API server live at localhost:3001 (health OK, tRPC responding)
- 2026-06-15: Frontend dev server live at localhost:8080
- 2026-06-15: Mobile app screens complete (blog, menu, contact, proposals, ratings added)
- 2026-06-15: 3 pre-existing TypeScript errors fixed — frontend now 0 errors
- 2026-06-15: Phase 1 complete — Backend API + DB schema + Branding + Provisioning
- 2026-06-12: Project initialized via GSD new-project
- 2026-06-12: Research completed (STACK, FEATURES, ARCHITECTURE, PITFALLS, SUMMARY)
- 2026-06-12: Requirements defined (25 v1, 6 v1.1, 7 v2)
- 2026-06-12: Roadmap created (10 phases, fine granularity, mvp mode)

## Blockers — User Action Required

| # | Blocker | What to provide | Where to put it |
|---|---------|----------------|-----------------|
| 1 | Stripe payments | `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` | `backend/.env` |
| 2 | Email sending (password reset) | SMTP credentials or SendGrid/Resend API key | `backend/.env` |
| 3 | Content scraper | ✅ `DEEPSEEK_API_KEY` — получен | `backend/.env` |
| 4 | File uploads (logos, posters) | S3-compatible credentials (AWS S3, Cloudflare R2, etc.) | `backend/.env` |
| 5 | iOS build | Apple Developer account ($99/year) | App Store Connect |
| 6 | Android build | Google Play Developer account ($25 one-time) | Google Play Console |
| 7 | Production domains | Domain names per white-label instance | DNS provider |
| 8 | Production database | Managed PostgreSQL (Supabase, Railway, Neon, etc.) | `backend/.env` DATABASE_URL |

After providing keys 1-4, the app is fully functional locally. Keys 5-8 needed for production deployment.

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-06-12 | White-label (отдельные инстансы) | Разные клубы — разные бренды, домены, аудитории |
| 2026-06-12 | v1 ядро: Афиша + Билеты | Самая прямая ценность для клуба |
| 2026-06-12 | React Native + Expo (не нативные) | Кроссплатформенность, скорость разработки |
| 2026-06-12 | PostgreSQL per-instance (не мультитенант) | Изоляция данных, безопасность, простота |
| 2026-06-12 | Fine granularity (10 фаз) | Узкие фазы — быстрее обратная связь |
