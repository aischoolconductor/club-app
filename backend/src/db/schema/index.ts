import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  boolean,
  jsonb,
  varchar,
  pgEnum,
  decimal,
  primaryKey,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations, type InferSelectModel } from "drizzle-orm";

// ─── Enums ───────────────────────────────────────────────────────────────────

export const userRoleEnum = pgEnum("user_role", ["user", "admin", "banned"]);
export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "paid",
  "cancelled",
  "refunded",
]);
export const ticketStatusEnum = pgEnum("ticket_status", [
  "active",
  "used",
  "refunded",
]);
export const blogPostStatusEnum = pgEnum("blog_post_status", [
  "draft",
  "published",
  "archived",
]);
export const eventStatusEnum = pgEnum("event_status", [
  "draft",
  "published",
  "cancelled",
]);
export const inviteCodeTypeEnum = pgEnum("invite_code_type", [
  "single",
  "multi",
  "batch",
]);
export const loyaltySourceEnum = pgEnum("loyalty_source", [
  "check_in",
  "purchase",
  "admin",
]);
export const checkInMethodEnum = pgEnum("check_in_method", [
  "qr",
  "pin",
  "manual",
]);
export const loyaltyBonusTypeEnum = pgEnum("loyalty_bonus_type", [
  "free_ticket",
  "bar_discount",
  "guest_pass",
  "other",
]);

// ─── Club metadata ───────────────────────────────────────────────────────────

export const clubs = pgTable(
  "clubs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 100 }).notNull().unique(),
    domain: varchar("domain", { length: 255 }).notNull().unique(),
    branding: jsonb("branding").notNull().$type<ClubBranding>(),
    plan_tier: varchar("plan_tier", { length: 50 }).notNull().default("basic"),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("slug_idx").on(t.slug)],
);

export type ClubBranding = {
  logo_url: string | null;
  favicon_url: string | null;
  primary_color: string;
  accent_color: string;
  font_heading: string;
  font_body: string;
  club_tagline: string | null;
};

// ─── Users & Auth ────────────────────────────────────────────────────────────

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 320 }).notNull().unique(),
    password_hash: varchar("password_hash", { length: 255 }).notNull(),
    name: varchar("name", { length: 255 }),
    avatar_url: varchar("avatar_url", { length: 512 }),
    role: userRoleEnum("role").notNull().default("user"),
    invite_code_used: uuid("invite_code_used"),
    banned_at: timestamp("banned_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("email_idx").on(t.email)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: varchar("token", { length: 512 }).notNull().unique(),
    expires_at: timestamp("expires_at", { withTimezone: true }).notNull(),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("session_user_idx").on(t.user_id)],
);

export const inviteCodes = pgTable(
  "invite_codes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: varchar("code", { length: 64 }).notNull().unique(),
    type: inviteCodeTypeEnum("type").notNull().default("single"),
    usage_limit: integer("usage_limit").notNull().default(1),
    usage_count: integer("usage_count").notNull().default(0),
    expires_at: timestamp("expires_at", { withTimezone: true }),
    is_active: boolean("is_active").notNull().default(true),
    created_by: uuid("created_by")
      .notNull()
      .references(() => users.id),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("code_idx").on(t.code)],
);

// ─── Events ──────────────────────────────────────────────────────────────────

export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 300 }).notNull().unique(),
    description: text("description"),
    rich_description: text("rich_description"),
    category: varchar("category", { length: 100 }),
    date: timestamp("date", { withTimezone: true }).notNull(),
    end_date: timestamp("end_date", { withTimezone: true }),
    venue: varchar("venue", { length: 255 }),
    address: text("address"),
    capacity: integer("capacity"),
    sold: integer("sold").notNull().default(0),
    poster_url: varchar("poster_url", { length: 512 }),
    poster_gradient: varchar("poster_gradient", { length: 512 }),
    gallery_urls: jsonb("gallery_urls").$type<string[]>().default([]),
    status: eventStatusEnum("status").notNull().default("draft"),
    created_by: uuid("created_by")
      .notNull()
      .references(() => users.id),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("event_date_idx").on(t.date),
    index("event_status_idx").on(t.status),
    index("event_category_idx").on(t.category),
  ],
);

export const ticketTypes = pgTable(
  "ticket_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    event_id: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    quantity_available: integer("quantity_available").notNull(),
    quantity_sold: integer("quantity_sold").notNull().default(0),
    max_per_order: integer("max_per_order").notNull().default(10),
    sale_starts_at: timestamp("sale_starts_at", { withTimezone: true }),
    sale_ends_at: timestamp("sale_ends_at", { withTimezone: true }),
    is_active: boolean("is_active").notNull().default(true),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("ticket_type_event_idx").on(t.event_id)],
);

// ─── Orders & Tickets ────────────────────────────────────────────────────────

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id),
    total: decimal("total", { precision: 10, scale: 2 }).notNull(),
    status: orderStatusEnum("status").notNull().default("pending"),
    payment_intent_id: varchar("payment_intent_id", { length: 255 }),
    refund_id: varchar("refund_id", { length: 255 }),
    refund_amount: decimal("refund_amount", { precision: 10, scale: 2 }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("order_user_idx").on(t.user_id)],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    order_id: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    ticket_type_id: uuid("ticket_type_id")
      .notNull()
      .references(() => ticketTypes.id),
    quantity: integer("quantity").notNull(),
    unit_price: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  },
  (t) => [index("order_item_order_idx").on(t.order_id)],
);

export const tickets = pgTable(
  "tickets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id),
    event_id: uuid("event_id")
      .notNull()
      .references(() => events.id),
    ticket_type_id: uuid("ticket_type_id").references(() => ticketTypes.id),
    order_item_id: uuid("order_item_id").references(() => orderItems.id, {
      onDelete: "cascade",
    }),
    qr_code: text("qr_code").notNull().unique(),
    status: ticketStatusEnum("status").notNull().default("active"),
    stripe_session_id: text("stripe_session_id"),
    stripe_payment_intent_id: text("stripe_payment_intent_id"),
    purchased_at: timestamp("purchased_at", { withTimezone: true }),
    checked_in_at: timestamp("checked_in_at", { withTimezone: true }),
    refunded_at: timestamp("refunded_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("qr_code_idx").on(t.qr_code),
    index("ticket_user_idx").on(t.user_id),
    index("ticket_event_idx").on(t.event_id),
  ],
);

// ─── Check-ins & Loyalty ─────────────────────────────────────────────────────

export const checkIns = pgTable(
  "check_ins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id),
    event_id: uuid("event_id")
      .notNull()
      .references(() => events.id),
    ticket_id: uuid("ticket_id").references(() => tickets.id),
    method: checkInMethodEnum("method").notNull().default("qr"),
    checked_in_at: timestamp("checked_in_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    checked_by: uuid("checked_by").references(() => users.id),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("checkin_user_idx").on(t.user_id),
    index("checkin_event_idx").on(t.event_id),
  ],
);

export const loyaltyPoints = pgTable(
  "loyalty_points",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id),
    amount: integer("amount").notNull(),
    source: loyaltySourceEnum("source").notNull(),
    source_ref: varchar("source_ref", { length: 255 }),
    expires_at: timestamp("expires_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("loyalty_user_idx").on(t.user_id)],
);

export const loyaltyBonuses = pgTable(
  "loyalty_bonuses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id),
    type: loyaltyBonusTypeEnum("type").notNull(),
    description: text("description"),
    value: text("value").notNull(),
    expires_at: timestamp("expires_at", { withTimezone: true }),
    is_redeemed: boolean("is_redeemed").notNull().default(false),
    redeemed_at: timestamp("redeemed_at", { withTimezone: true }),
    assigned_by: uuid("assigned_by")
      .notNull()
      .references(() => users.id),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("loyalty_bonus_user_idx").on(t.user_id)],
);

export const loyaltyRewards = pgTable("loyalty_rewards", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  points_cost: integer("points_cost").notNull(),
  is_active: boolean("is_active").notNull().default(true),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const rewardRedemptions = pgTable(
  "reward_redemptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id),
    reward_id: uuid("reward_id")
      .notNull()
      .references(() => loyaltyRewards.id),
    timestamp: timestamp("timestamp", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("redemption_user_idx").on(t.user_id)],
);

// ─── Blog ─────────────────────────────────────────────────────────────────────

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 300 }).notNull().unique(),
    body: text("body").notNull(),
    excerpt: text("excerpt"),
    cover_url: varchar("cover_url", { length: 512 }),
    cover_gradient: varchar("cover_gradient", { length: 255 }),
    emoji: varchar("emoji", { length: 10 }),
    status: blogPostStatusEnum("status").notNull().default("draft"),
    author_id: uuid("author_id")
      .notNull()
      .references(() => users.id),
    published_at: timestamp("published_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("blog_status_idx").on(t.status),
    index("blog_slug_idx").on(t.slug),
  ],
);

// ─── Chat ─────────────────────────────────────────────────────────────────────

export const chatRooms = pgTable("chat_rooms", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  is_private: boolean("is_private").notNull().default(false),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    room_id: uuid("room_id")
      .notNull()
      .references(() => chatRooms.id, { onDelete: "cascade" }),
    sender_id: uuid("sender_id")
      .notNull()
      .references(() => users.id),
    content: text("content").notNull(),
    is_deleted: boolean("is_deleted").notNull().default(false),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("chat_room_idx").on(t.room_id, t.created_at)],
);

export const privateMessages = pgTable(
  "private_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sender_id: uuid("sender_id")
      .notNull()
      .references(() => users.id),
    receiver_id: uuid("receiver_id")
      .notNull()
      .references(() => users.id),
    content: text("content").notNull(),
    read_at: timestamp("read_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("pm_participants_idx").on(t.sender_id, t.receiver_id, t.created_at),
  ],
);

// ─── Menu ─────────────────────────────────────────────────────────────────────

export const menuCategories = pgTable("menu_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  sort_order: integer("sort_order").notNull().default(0),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const menuItems = pgTable(
  "menu_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    category_id: uuid("category_id")
      .notNull()
      .references(() => menuCategories.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    price: decimal("price", { precision: 10, scale: 2 }),
    image_url: varchar("image_url", { length: 512 }),
    is_available: boolean("is_available").notNull().default(true),
    sort_order: integer("sort_order").notNull().default(0),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("menu_cat_idx").on(t.category_id)],
);

// ─── Media ────────────────────────────────────────────────────────────────────

export const mediaAssets = pgTable(
  "media_assets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: varchar("key", { length: 512 }).notNull().unique(),
    original_name: varchar("original_name", { length: 512 }).notNull(),
    mime_type: varchar("mime_type", { length: 255 }).notNull(),
    size: integer("size").notNull(),
    width: integer("width"),
    height: integer("height"),
    uploaded_by: uuid("uploaded_by").references(() => users.id),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("media_uploader_idx").on(t.uploaded_by)],
);

// ─── Event Ratings & Comments ─────────────────────────────────────────────────

export const eventRatings = pgTable(
  "event_ratings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    event_id: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id),
    rating: integer("rating").notNull(), // 1-5
    comment: text("comment"),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("rating_user_event_idx").on(t.user_id, t.event_id)],
);

// ─── User-proposed events ─────────────────────────────────────────────────────

export const proposedEvents = pgTable(
  "proposed_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    proposer_id: uuid("proposer_id")
      .notNull()
      .references(() => users.id),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    category: varchar("category", { length: 100 }),
    preferred_date: timestamp("preferred_date", { withTimezone: true }),
    status: varchar("status", { length: 50 }).notNull().default("pending"), // pending | approved | rejected
    reviewed_by: uuid("reviewed_by").references(() => users.id),
    review_note: text("review_note"),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("proposal_status_idx").on(t.status)],
);

// ─── Password Reset Tokens ───────────────────────────────────────────────────

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expires_at: timestamp("expires_at", { withTimezone: true }).notNull(),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("password_reset_token_idx").on(t.token)],
);

// ─── Relations ────────────────────────────────────────────────────────────────

export const clubsRelations = relations(clubs, () => ({}));

export const usersRelations = relations(users, ({ many, one }) => ({
  sessions: many(sessions),
  checkIns: many(checkIns),
  loyaltyPoints: many(loyaltyPoints),
  loyaltyBonuses: many(loyaltyBonuses),
  rewardRedemptions: many(rewardRedemptions),
  orders: many(orders),
  tickets: many(tickets),
  blogPosts: many(blogPosts),
  createdEvents: many(events, { relationName: "event_creator" }),
  inviteCodes: many(inviteCodes, { relationName: "invite_creator" }),
  ratings: many(eventRatings),
  proposedEvents: many(proposedEvents, { relationName: "event_proposer" }),
  inviteCodeUsed: one(inviteCodes, {
    fields: [users.invite_code_used],
    references: [inviteCodes.id],
    relationName: "used_invite",
  }),
  passwordResetTokens: many(passwordResetTokens),
}));

export const eventsRelations = relations(events, ({ many, one }) => ({
  ticketTypes: many(ticketTypes),
  tickets: many(tickets),
  checkIns: many(checkIns),
  ratings: many(eventRatings),
  creator: one(users, {
    fields: [events.created_by],
    references: [users.id],
    relationName: "event_creator",
  }),
}));

export const ticketTypesRelations = relations(ticketTypes, ({ one }) => ({
  event: one(events, {
    fields: [ticketTypes.event_id],
    references: [events.id],
  }),
}));

export const ordersRelations = relations(orders, ({ many, one }) => ({
  items: many(orderItems),
  user: one(users, { fields: [orders.user_id], references: [users.id] }),
}));

export const orderItemsRelations = relations(orderItems, ({ one, many }) => ({
  order: one(orders, {
    fields: [orderItems.order_id],
    references: [orders.id],
  }),
  ticketType: one(ticketTypes, {
    fields: [orderItems.ticket_type_id],
    references: [ticketTypes.id],
  }),
  tickets: many(tickets),
}));

export const ticketsRelations = relations(tickets, ({ one }) => ({
  user: one(users, { fields: [tickets.user_id], references: [users.id] }),
  event: one(events, { fields: [tickets.event_id], references: [events.id] }),
  ticketType: one(ticketTypes, {
    fields: [tickets.ticket_type_id],
    references: [ticketTypes.id],
  }),
  orderItem: one(orderItems, {
    fields: [tickets.order_item_id],
    references: [orderItems.id],
  }),
}));

export const loyaltyBonusesRelations = relations(loyaltyBonuses, ({ one }) => ({
  user: one(users, {
    fields: [loyaltyBonuses.user_id],
    references: [users.id],
  }),
  assigner: one(users, {
    fields: [loyaltyBonuses.assigned_by],
    references: [users.id],
  }),
}));

export const blogPostsRelations = relations(blogPosts, ({ one }) => ({
  author: one(users, { fields: [blogPosts.author_id], references: [users.id] }),
}));

export const menuCategoriesRelations = relations(
  menuCategories,
  ({ many }) => ({
    items: many(menuItems),
  }),
);

export const menuItemsRelations = relations(menuItems, ({ one }) => ({
  category: one(menuCategories, {
    fields: [menuItems.category_id],
    references: [menuCategories.id],
  }),
}));

// ─── Type exports ─────────────────────────────────────────────────────────────

export type Club = InferSelectModel<typeof clubs>;
export type User = InferSelectModel<typeof users>;
export type Session = InferSelectModel<typeof sessions>;
export type InviteCode = InferSelectModel<typeof inviteCodes>;
export type Event = InferSelectModel<typeof events>;
export type TicketType = InferSelectModel<typeof ticketTypes>;
export type Order = InferSelectModel<typeof orders>;
export type OrderItem = InferSelectModel<typeof orderItems>;
export type Ticket = InferSelectModel<typeof tickets>;
export type CheckIn = InferSelectModel<typeof checkIns>;
export type LoyaltyPoint = InferSelectModel<typeof loyaltyPoints>;
export type LoyaltyBonus = InferSelectModel<typeof loyaltyBonuses>;
export type LoyaltyReward = InferSelectModel<typeof loyaltyRewards>;
export type RewardRedemption = InferSelectModel<typeof rewardRedemptions>;
export type BlogPost = InferSelectModel<typeof blogPosts>;
export type ChatRoom = InferSelectModel<typeof chatRooms>;
export type ChatMessage = InferSelectModel<typeof chatMessages>;
export type PrivateMessage = InferSelectModel<typeof privateMessages>;
export type MenuCategory = InferSelectModel<typeof menuCategories>;
export type MenuItem = InferSelectModel<typeof menuItems>;
export type MediaAsset = InferSelectModel<typeof mediaAssets>;
export type EventRating = InferSelectModel<typeof eventRatings>;
export type ProposedEvent = InferSelectModel<typeof proposedEvents>;
export type PasswordResetToken = InferSelectModel<typeof passwordResetTokens>;
