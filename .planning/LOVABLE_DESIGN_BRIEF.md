# ClubApp — UI/UX Design Brief for Lovable

## Overview

**Product:** ClubApp — White-label mobile + web platform for private clubs.
**Core Value:** A visitor sees the club's event calendar and buys a ticket directly in the app.
**Platforms:** Web (desktop + mobile responsive), Android (React Native + Expo), iOS (React Native + Expo).
**Tech Stack:** Next.js 15 (web app + admin), React Native + Expo (mobile), Hono + Bun (API), PostgreSQL, Stripe (payments).
**Auth Model:** Invite-code only. No public registration. The app is invisible to outsiders without a valid invite code.

**Business Model:** One codebase, one isolated instance per club. Each club gets its own database, domain, file storage, and branding. New instances are provisioned via a single command.

---

## User Roles

1. **Visitor (unauthenticated)** — can see the event calendar and event details, nothing else.
2. **Member (authenticated via invite code)** — can buy tickets, view profile, see purchase history, access community features (chat, ratings, etc.).
3. **Admin (club owner/staff)** — manages everything via a web admin panel: events, invite codes, users, branding, tickets, blog, loyalty.

---

## Design System: White-Label Branding

Every club instance must look different. The design must support dynamic theming from a config:

- **Primary color** — used for buttons, links, accents, selected states
- **Secondary color** — used for backgrounds, cards, subtle highlights
- **Logo** — club logo (PNG/SVG), displayed in header and splash screen
- **Club name** — displayed in header, page titles, push notifications
- **Typography** — clean, modern sans-serif (Inter or system font)
- **Dark mode support** — optional, toggled per instance config

**Design Tone:** Premium, elegant, exclusive. Think high-end cocktail bar meets private members' club. Not corporate. Not casual-startup. Dark backgrounds with gold/amber accents as default theme example.

---

## Screen Inventory

### Phase 1–3: Foundation + Auth + Admin Events (Web Admin)

These are web-only screens for the club administrator.

#### Admin — Login
- Club logo centered at top
- Email + password form
- "Admin Panel" subtitle
- Minimal, no branding beyond logo

#### Admin — Dashboard
- Left sidebar navigation
- Top bar with club name + admin avatar
- Stats cards: total events, active events, tickets sold, members
- Quick action buttons: "Create Event", "Generate Invite Codes"

#### Admin — Events List
- Table view: poster thumbnail, title, date, price, status (draft/published/cancelled), tickets sold/available
- Filter by status, date range
- "Create Event" button (top right)
- Click row → edit event

#### Admin — Create/Edit Event
- Form fields: title, description (rich text), date/time, location, price, capacity (ticket limit), category, poster image (upload)
- Image upload with preview
- Save as draft / Publish buttons
- Delete button (with confirmation)

#### Admin — Invite Codes
- List of generated codes: code, type (single-use / multi-use / batch), uses (used/total), expiry date, status
- "Generate Codes" button → modal: quantity, type, expiry date, usage limit
- "Revoke" button per code
- Copy-to-clipboard for sharing

#### Admin — Branding Settings
- Logo upload (with live preview)
- Color pickers: primary + secondary
- Club name text field
- Preview panel showing how the app will look (mock header + card)

#### Admin — User List (Phase 7)
- Table: name, email, join date, events attended, status
- Search by name/email
- Click → user detail (profile, ticket history, check-ins)

#### Admin — Ticket Sales (Phase 7)
- Sales overview: revenue chart (line, by week/month), tickets sold
- Table: event name, buyer, purchase date, ticket status (active/refunded/used), price
- Export CSV

#### Admin — Blog (Phase 8)
- List of blog posts: title, date, status
- Create/Edit form: title, cover image, rich text body, publish date
- Preview mode

#### Admin — Loyalty (Phase 8)
- List of members with check-in counts
- "Assign Bonus" per member: type (bar discount, free ticket), value, expiry
- Bonus history log

---

### Phase 4–5: Public Events (Web + Mobile)

These screens are visible to everyone, no login required.

#### Event Calendar (Main Screen / Home)
- **List view:** Vertical scroll of event cards. Each card: poster image, date badge, title, price, "Buy Ticket" button (if logged in, otherwise "Sign In to Buy")
- **Month view:** Traditional calendar grid, dots on dates with events, tap date → list of events that day
- **Week view:** Horizontal scroll of days, events listed below
- View toggle: List | Week | Month (segmented control)
- Filter bar: date range picker, category chips (Music, Art, Food, etc.)
- Pull-to-refresh on mobile
- Empty state: "No upcoming events. Check back soon."

#### Event Detail Page
- Hero image (full width, parallax on scroll — web only)
- Event title, date + time, location (with map link), price
- Category tag
- Rich description (rendered HTML)
- "Buy Ticket" CTA button (sticky at bottom on mobile)
- "Sign In to Buy" if not authenticated → redirects to login
- Share button (native share sheet on mobile)
- Back navigation

---

### Phase 5: Mobile App Shell

Shared mobile navigation structure.

#### Mobile — Bottom Tab Bar
- **Events** (calendar icon) — Event Calendar
- **Tickets** (ticket icon) — My Tickets (auth-gated, shows lock icon if logged out)
- **Chat** (message icon) — Community Chat (Phase 9, shows lock if logged out)
- **Profile** (person icon) — Profile / Login

#### Mobile — Login Screen
- Club logo at top
- "Welcome to [Club Name]" heading
- Email + password fields
- "Sign In" button
- "Register with Invite Code" link → registration flow
- "Forgot Password?" link
- Back button to events (guest can still browse)

#### Mobile — Registration Screen
- Invite code field (first, validated server-side before showing rest)
- After code validation: email, password, confirm password, name
- "Create Account" button
- On success → auto-login → redirect to Events

#### Mobile — Password Reset
- "Enter your email" field → "Send Reset Link" button
- Success message: "Check your email"
- Deep-link from email: new password + confirm → "Reset Password" button

---

### Phase 6: Tickets + Payments

#### Buy Ticket Flow (Web)
1. Event detail page → "Buy Ticket" button
2. Stripe Checkout (hosted page) — redirect
3. Success → "Thank You" page with order summary + QR code preview
4. Email confirmation with ticket + QR code
5. "View My Tickets" button → My Tickets page

#### Buy Ticket Flow (Mobile)
1. Event detail → "Buy Ticket" button
2. Stripe Payment Sheet (native, in-app) — no redirect
3. Success → My Tickets screen with new ticket highlighted
4. Push notification: "Your ticket for [Event] is confirmed"

#### My Tickets (Web + Mobile)
- List of purchased tickets, sorted by event date (upcoming first)
- Each ticket card: event poster, title, date, QR code (expandable), status badge (active / used / refunded)
- "Request Refund" button (if eligible) → confirmation dialog
- Empty state: "No tickets yet. Browse events."
- Pull-to-refresh

#### Ticket Detail / QR Code
- Full-screen QR code for scanning at club entrance
- Event info below: title, date, time, location
- "Add to Wallet" button (Apple Wallet / Google Wallet — Phase 10 stretch)

#### Push Notifications
- New event published: "New event: [Title] on [Date]"
- Reminder: "[Event] is tomorrow at [Time]"
- Ticket confirmed: "Your ticket for [Event] is confirmed"

---

### Phase 2: Profile (Web + Mobile)

#### My Profile
- Avatar (tap to change → image picker)
- Name (editable inline)
- Email (read-only)
- Member since date
- Stats: events attended, tickets purchased
- "Edit Profile" button → edit form
- "Sign Out" button
- App version at bottom

#### Edit Profile
- Avatar upload (crop tool)
- Name field
- Email (read-only)
- "Save" button
- "Delete Account" link (with double confirmation)

#### Visit History (Phase 8)
- Timeline of past events with check-in stamps
- Each entry: event poster thumbnail, title, date, check-in time
- Loyalty bonus badges inline (e.g., "🎁 Free drink earned")

---

### Phase 8: Community v1

#### Blog (Public)
- List of blog posts: cover image, title, excerpt, date
- Blog post detail: cover image, title, date, rich text body
- No comments (v1)

#### Check-in Flow
- At event: member shows QR code from ticket → admin scans → check-in recorded
- Alternative: admin enters member's name → manual check-in via PIN
- Push notification: "Welcome to [Event]! You're checked in."

#### Loyalty Screen (in Profile)
- Progress bar: "3 more visits until free ticket"
- List of earned bonuses with expiry dates
- Bonus detail: type, value, how to redeem, expiry

---

### Phase 9: Social

#### Community Chat
- Real-time chat (WebSocket)
- Message bubble: avatar, name, text, timestamp
- "Send" input at bottom
- Online member count in header
- Admin badge on admin messages
- Long-press message → "Report" / "Copy" (admin: "Delete", "Ban User")

#### Private Messages
- Conversation list: avatar, name, last message preview, unread badge
- Chat screen: same as community chat but 1-on-1
- "New Message" → search members → start conversation

#### Event Ratings
- After event ends → member can rate (1–5 stars) + optional comment
- Ratings visible on past event detail page
- Average rating displayed on event card (past events only)
- Admin can delete inappropriate comments

#### Propose Your Event
- Form: event title, description, proposed date, expected attendees, notes
- Submit → admin reviews in admin panel → approve/reject
- Member gets notification on admin decision

---

### Phase 10: Polish

#### Club Menu
- Categories: Bar, Kitchen, Specials
- Items: name, description, price, photo (optional)
- Static informational page, no ordering
- Beautiful food/drink photography layout

#### Contact Administration
- Form: subject, message text
- "Send" button → success toast
- Club email/phone displayed (if configured by admin)

#### Splash Screen (Mobile)
- Club logo centered
- Club name below
- Subtle fade animation on launch

#### Onboarding (First Launch)
- 3-swipe carousel: "Discover Events", "Buy Tickets Instantly", "Join the Community"
- "Get Started" → login / invite code registration
- Skip option → browse events as visitor

#### Empty States (Global)
- Consistent illustration style across all empty states
- Events: calendar illustration + "No upcoming events"
- Tickets: ticket illustration + "No tickets yet"
- Chat: speech bubble illustration + "Be the first to say hello"

#### Error States (Global)
- Network error: "No connection" with retry button
- Server error: "Something went wrong" with retry button
- 404: "Page not found" with "Go to Events" button

#### Loading States (Global)
- Skeleton screens for all list views (event cards, ticket cards, chat messages)
- Pull-to-refresh indicators
- Button loading spinners during async actions

---

## Navigation Architecture

### Web (Desktop)
```
Header: [Logo] [Events] [Blog]              [Sign In / Avatar]
─────────────────────────────────────────────────────────────
                    Content Area
─────────────────────────────────────────────────────────────
Footer: [Club Name] [Contact] [Privacy Policy]
```

### Web (Mobile)
```
Header: [Logo] [Hamburger Menu]
───────────────────────────────
        Content Area
───────────────────────────────
Tab Bar: [Events] [Tickets] [Chat] [Profile]
```

### Mobile App
```
Bottom Tab Bar:
  Events | Tickets | Chat | Profile
  (Tickets, Chat = locked icon if not logged in)
```

### Admin Web
```
Sidebar (left, fixed)          |  Content Area (scrollable)
────────────────────────────────┼────────────────────────────
[Logo]                         |  Page Header
[Dashboard]                    |  ─────────────────────────
[Events]                       |  Page Content
[Invite Codes]                 |
[Users]                        |
[Ticket Sales]                 |
[Blog]                         |
[Loyalty]                      |
[Menu]                         |
[Branding]                     |
[Settings]                     |
```

---

## Key Interactions

| Interaction | Description |
|-------------|-------------|
| Pull-to-refresh | All list screens (events, tickets, chat) |
| Infinite scroll | Events list (load more on scroll) |
| Skeleton loading | Cards shimmer while content loads |
| Sticky CTA | "Buy Ticket" button fixed at bottom on mobile event detail |
| Swipe-back | iOS-style back navigation on mobile |
| Haptic feedback | On successful ticket purchase, check-in (mobile only) |
| Toast notifications | Success/error feedback after actions |
| Confirmation dialogs | Before destructive actions (delete event, refund ticket, revoke code) |
| Empty states | Illustrated, with helpful CTA |
| Offline banner | "You're offline. Some features may be unavailable." |

---

## Priority for Lovable

Build screens in this order (matches roadmap phases):

1. **Admin Panel** (Phase 1–3): Login, Dashboard, Events CRUD, Invite Codes, Branding Settings
2. **Public Events + Auth** (Phase 2, 4): Event Calendar (3 views), Event Detail, Login, Registration, Password Reset
3. **Profile** (Phase 2): My Profile, Edit Profile
4. **Tickets + Payments** (Phase 6): Buy Flow, My Tickets, QR Code, Ticket Detail
5. **Mobile Shell** (Phase 5): Bottom tab navigation, splash screen, onboarding
6. **Community** (Phase 8): Blog, Check-in, Loyalty
7. **Social** (Phase 9): Chat, Private Messages, Ratings, Propose Event
8. **Polish** (Phase 10): Menu, Contact, empty/error/loading states

---

## Design References

**Mood/Tone:**
- Premium, exclusive, warm lighting, dark + gold palette
- Think: Soho House app, membership club aesthetic
- Photography-driven: events have beautiful poster images

**Typography:**
- Headings: Bold, elegant (Playfair Display or similar serif for titles)
- Body: Clean sans-serif (Inter)

**Component Library:** shadcn/ui (for web), custom equivalents for mobile

**Icon Set:** Lucide Icons

**Spacing:** Generous whitespace, breathing room between sections. Premium feel through layout, not density.

---

*Design brief generated 2026-06-12 from PROJECT.md, REQUIREMENTS.md, and ROADMAP.md*
