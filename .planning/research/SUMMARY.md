# Research Summary: ClubApp

> Синтез всех исследовательских артефактов. После этого документа — REQUIREMENTS.md и ROADMAP.md.
> Дата: 2026-06-12

---

## Key Findings

### Stack (из STACK.md)

**Рекомендованный стек:**
- **Mobile**: React Native 0.76+ + Expo SDK 52 (Expo Router v4, NativeWind 4)
- **Web (admin + public)**: Next.js 15 (App Router, Turbopack)
- **Backend**: Hono 4 + Bun 1.2 (fallback Node.js 22)
- **API**: tRPC v11 (внутренний) + REST (внешние интеграции)
- **Database**: PostgreSQL 17 + Drizzle ORM
- **Caching/Real-time**: Redis 7 (Upstash) + WebSocket (Hono WS)
- **Auth**: Better Auth v1 (инвайт-коды — custom бизнес-логика)
- **Payments**: Stripe (Checkout + Payment Sheet)
- **Storage**: Cloudflare R2 (zero egress)
- **Deploy**: Docker per-instance, Caddy/Traefik для SSL

**White-label стратегия**: Отдельная база на клуб. Tailwind CSS переменные для брендинга. Одна команда provisioning = готовый инстанс.

### Features (из FEATURES.md)

**45+ фич** распределены по категориям:
- **Table stakes (8)**: календарь, билеты, регистрация, профиль, билеты в ЛК, push-уведомления, админка CRUD, адаптивный дизайн
- **Differentiators (6)**: white-label авто-заполнение, инвайт-код, лояльность, единое приложение, чат сообщества, UGC-мероприятия
- **Anti-features (8)**: публичная регистрация, мультитенант, стриминг, внешние билетные системы, соц-лента, геймификация, маркетплейс, AI-рекомендации

**v1 Scope (рекомендация)**: Афиша + билеты + регистрация + профиль + push + админка. 6 категорий фич, ~14 требований.

### Architecture (из ARCHITECTURE.md)

**Монолит первого месяца → модульный монолит → (опционально) микросервисы.**

**Основные слои:**
1. Frontend (React Native + Next.js) — единая дизайн-система
2. API (Hono + tRPC) — типизированный контракт
3. Data (PostgreSQL per-instance) — изоляция клубов
4. Provisioning (CLI) — скрапинг, деплой, брендинг

**Build order (7 фаз):**
1. Core Backend + DB Schema
2. Auth + Registration (инвайт-коды)
3. Event Calendar Admin (CRUD)
4. Public Web Frontend (афиша)
5. Mobile App (RN + Expo, афиша + билеты)
6. Payments (Stripe)
7. Admin Panel (полноценная)

### Pitfalls (из PITFALLS.md)

**Топ-5 критических рисков:**
1. Слишком много фич в v1 (распыление) — mitigation: жёсткий scope
2. White-label архитектура переусложнена — mitigation: per-instance DB
3. Брендинг зашит в код — mitigation: Tailwind theme engine
4. Сложный onboarding владельца — mitigation: предзаполнение с сайта
5. Инвентарь билетов рассинхронизирован — mitigation: pessimistic locking

**13 рисков** в матрице, большинство адресуются в Phases 1-2.

---

## Рекомендации для REQUIREMENTS.md

1. **v1 Core (немедленно)**: Афиша + билеты + регистрация по инвайт-коду + профиль + push + админка CRUD
2. **v1.1 (сразу после)**: Чекины + базовая лояльность + блог
3. **v2**: Чат (общий + приватный) + меню + оценки/комментарии + предложение мероприятий

## Рекомендации для ROADMAP.md

**Fine granularity (8-10 фаз):**

| # | Фаза | Ядро |
|---|------|------|
| 1 | Core Backend + DB | Schema, API scaffolding, provisioning |
| 2 | Auth + Registration | Инвайт-коды, профиль |
| 3 | Event Calendar (Admin) | CRUD мероприятий |
| 4 | Public Frontend | Web-афиша, страницы мероприятий |
| 5 | Mobile App | RN + Expo, афиша + билеты |
| 6 | Payments | Stripe интеграция, покупка билетов |
| 7 | Admin Panel | Полноценная админка, дашборд |
| 8 | Community v1 | Чекины, базовая лояльность, блог |
| 9 | Social | Чат (общий + приватный), оценки |
| 10 | Polish | Меню, предложение мероприятий, оптимизация |

---

## Ключевые метрики для STATE.md

- **Phases**: 10 (fine granularity)
- **Requirements v1**: ~14
- **Stack**: React Native + Expo / Next.js 15 / Hono + Bun / PostgreSQL / Stripe
- **Core Value**: Афиша + билеты (v1 проверяет гипотезу)
- **Risks tracked**: 13 (PITFALLS.md risk matrix)

---
*Синтез завершён: 2026-06-12*
