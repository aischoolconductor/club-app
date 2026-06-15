export type EventCategory = "Music" | "Art" | "Food" | "Talk" | "Party";

export interface ClubEvent {
  id: string;
  slug: string;
  title: string;
  date: string; // ISO
  endDate?: string;
  location: string;
  price?: number;
  capacity: number;
  sold?: number;
  category: EventCategory;
  status: "draft" | "published" | "cancelled";
  posterGradient: string;
  emoji?: string;
  description: string;
  rating?: number;
  /** From API: poster image URL, shown if present */
  posterUrl?: string;
  /** From API: per-type ticket pricing */
  ticketTypes?: Array<{ name: string; price: number; capacity: number; sold: number }>;
}

const g = (a: string, b: string, c: string) =>
  `linear-gradient(135deg, ${a} 0%, ${b} 55%, ${c} 100%)`;

export const events: ClubEvent[] = [
  {
    id: "evt_001",
    slug: "midnight-synth",
    title: "Midnight Synth — Analog Night",
    date: "2026-06-14T22:00:00Z",
    endDate: "2026-06-15T04:00:00Z",
    location: "Main Hall · Lower Floor",
    price: 45,
    capacity: 220,
    sold: 187,
    category: "Music",
    status: "published",
    posterGradient: g("#ff2bd6", "#7a00ff", "#00e7ff"),
    emoji: "🎛️",
    description:
      "An after-hours ritual of modular synths, vintage drum machines and lasers. Resident DJ KORA opens; live set by VEKTOR at 01:00.",
    rating: 4.8,
  },
  {
    id: "evt_002",
    slug: "kintsugi-supper",
    title: "Kintsugi Supper Club",
    date: "2026-06-18T20:00:00Z",
    location: "The Atelier Kitchen",
    price: 120,
    capacity: 32,
    sold: 28,
    category: "Food",
    status: "published",
    posterGradient: g("#ffb86b", "#ff2bd6", "#3a0ca3"),
    emoji: "🍣",
    description:
      "Seven-course tasting menu by Chef N. Aoki. Pairings with biodynamic sake and natural wine. Dress code: dark elegant.",
    rating: 4.9,
  },
  {
    id: "evt_003",
    slug: "obsidian-art",
    title: "Obsidian — Group Exhibition",
    date: "2026-06-21T19:00:00Z",
    location: "Gallery, Ground Floor",
    price: 0,
    capacity: 180,
    sold: 64,
    category: "Art",
    status: "published",
    posterGradient: g("#00ffa3", "#00e7ff", "#7a00ff"),
    emoji: "🖤",
    description:
      "Five artists explore the language of black — pigment, void, surface. Members-only preview with the curators.",
  },
  {
    id: "evt_004",
    slug: "founders-talk",
    title: "Founders Off-Record",
    date: "2026-06-25T19:30:00Z",
    location: "Library Room",
    price: 25,
    capacity: 40,
    sold: 33,
    category: "Talk",
    status: "published",
    posterGradient: g("#00e7ff", "#3a0ca3", "#ff2bd6"),
    emoji: "🗝️",
    description:
      "An unrecorded conversation with three founders on what really happened. Chatham House rules. Whisky reception after.",
  },
  {
    id: "evt_005",
    slug: "neon-rooftop",
    title: "Neon Rooftop — Summer Opening",
    date: "2026-06-28T21:00:00Z",
    location: "Rooftop Terrace",
    price: 60,
    capacity: 300,
    sold: 211,
    category: "Party",
    status: "published",
    posterGradient: g("#ff2bd6", "#ffb86b", "#00e7ff"),
    emoji: "🌃",
    description:
      "Season opener under the skyline. House & disco from 21:00 until late. Welcome cocktail included.",
  },
  {
    id: "evt_006",
    slug: "vinyl-sessions",
    title: "Vinyl Sessions Vol. 12",
    date: "2026-07-02T20:00:00Z",
    location: "Listening Room",
    price: 20,
    capacity: 60,
    sold: 18,
    category: "Music",
    status: "published",
    posterGradient: g("#7a00ff", "#00e7ff", "#00ffa3"),
    emoji: "💿",
    description:
      "All-analog listening session on the Klipschorn rig. This volume: Japanese ambient & city pop 1981–1989.",
  },
  {
    id: "evt_007",
    slug: "members-only-tasting",
    title: "Mezcal & Smoke",
    date: "2026-05-12T20:00:00Z",
    location: "Bar Cellar",
    price: 55,
    capacity: 24,
    sold: 24,
    category: "Food",
    status: "published",
    posterGradient: g("#ff2bd6", "#3a0ca3", "#00e7ff"),
    emoji: "🔥",
    description: "A past event — flight of 8 single-village mezcals with smoked pairings.",
    rating: 4.7,
  },
];

export interface Ticket {
  id: string;
  eventId: string;
  status: "active" | "used" | "refunded";
  purchasedAt: string;
  seat?: string;
  qr: string;
}

export const tickets: Ticket[] = [
  {
    id: "TKT-7F2A91",
    eventId: "evt_001",
    status: "active",
    purchasedAt: "2026-05-30T14:22:00Z",
    seat: "GA · Floor",
    qr: "CLUB-7F2A91-MIDNIGHT",
  },
  {
    id: "TKT-9B4C12",
    eventId: "evt_005",
    status: "active",
    purchasedAt: "2026-06-01T09:10:00Z",
    seat: "Rooftop · GA",
    qr: "CLUB-9B4C12-NEON",
  },
  {
    id: "TKT-3D8E55",
    eventId: "evt_007",
    status: "used",
    purchasedAt: "2026-05-01T18:00:00Z",
    qr: "CLUB-3D8E55-MEZCAL",
  },
];

export interface InviteCode {
  code: string;
  type: "single" | "multi" | "batch";
  used: number;
  total: number;
  expiry: string;
  status: "active" | "revoked" | "exhausted";
}

export const inviteCodes: InviteCode[] = [
  {
    code: "VELVET-2026",
    type: "multi",
    used: 12,
    total: 50,
    expiry: "2026-12-31",
    status: "active",
  },
  {
    code: "PRESS-NOIR-44",
    type: "single",
    used: 1,
    total: 1,
    expiry: "2026-07-01",
    status: "exhausted",
  },
  {
    code: "GUEST-LMNT-09A",
    type: "single",
    used: 0,
    total: 1,
    expiry: "2026-08-15",
    status: "active",
  },
  {
    code: "OPENING-NIGHT",
    type: "batch",
    used: 87,
    total: 100,
    expiry: "2026-06-30",
    status: "active",
  },
  {
    code: "ARCHIVE-V1",
    type: "multi",
    used: 30,
    total: 30,
    expiry: "2026-05-01",
    status: "revoked",
  },
];

export interface ClubUser {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  attended: number;
  status: "active" | "banned";
  avatar: string;
}

export const users: ClubUser[] = [
  {
    id: "u1",
    name: "Iris Volkova",
    email: "iris@volkova.io",
    joinedAt: "2025-09-12",
    attended: 18,
    status: "active",
    avatar: "IV",
  },
  {
    id: "u2",
    name: "Marc Beaumont",
    email: "marc.b@maison.fr",
    joinedAt: "2025-10-04",
    attended: 11,
    status: "active",
    avatar: "MB",
  },
  {
    id: "u3",
    name: "Hana Sato",
    email: "hana@sato.jp",
    joinedAt: "2026-01-22",
    attended: 6,
    status: "active",
    avatar: "HS",
  },
  {
    id: "u4",
    name: "Дима Орлов",
    email: "d.orlov@mail.ru",
    joinedAt: "2026-02-14",
    attended: 4,
    status: "active",
    avatar: "ДО",
  },
  {
    id: "u5",
    name: "Luca Rinaldi",
    email: "luca@rinaldi.it",
    joinedAt: "2026-03-08",
    attended: 2,
    status: "banned",
    avatar: "LR",
  },
];

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  gradient: string;
  emoji: string;
  body: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: "the-art-of-the-after-hours",
    title: "The Art of the After-Hours",
    excerpt: "Why the best conversations begin at 1:00 — a short manifesto for the night people.",
    date: "2026-06-04",
    gradient: g("#ff2bd6", "#7a00ff", "#00e7ff"),
    emoji: "🌒",
    body: "The city goes quiet. The lights stay on. Something opens. This is a love letter to the hours between midnight and dawn — when the club becomes a small republic with its own laws.",
  },
  {
    slug: "summer-residency",
    title: "Announcing Our Summer Residency",
    excerpt: "Three artists, three months, one rooftop. Meet the residents shaping our season.",
    date: "2026-05-22",
    gradient: g("#00ffa3", "#00e7ff", "#3a0ca3"),
    emoji: "☀️",
    body: "From June to August, the rooftop becomes a stage for three artists in residence. Expect long sets, custom lighting, and one surprise collaboration per month.",
  },
  {
    slug: "behind-the-velvet",
    title: "Behind the Velvet — How We Curate the Calendar",
    excerpt: "A look at the questions we ask before any night gets on the schedule.",
    date: "2026-05-08",
    gradient: g("#ffb86b", "#ff2bd6", "#3a0ca3"),
    emoji: "🎟️",
    body: "Not every great idea becomes a great night. Here is the short list of questions every proposal must survive before it makes it onto our calendar.",
  },
];

export interface MenuItem {
  name: string;
  description: string;
  price: number;
}
export interface MenuSection {
  category: "Bar" | "Kitchen" | "Specials";
  items: MenuItem[];
}

export const menu: MenuSection[] = [
  {
    category: "Specials",
    items: [
      {
        name: "Neon Negroni",
        description: "Campari, gin, vermouth, smoked orange peel, edible glow.",
        price: 18,
      },
      {
        name: "Velvet Dust",
        description: "Mezcal, blackberry, lime, charcoal salt rim.",
        price: 19,
      },
      {
        name: "Chef's Tasting · 5 courses",
        description: "Seasonal, vegetable-led, paired on request.",
        price: 95,
      },
    ],
  },
  {
    category: "Bar",
    items: [
      {
        name: "Espresso Martini",
        description: "House cold-brew, vanilla vodka, Mr. Black.",
        price: 16,
      },
      { name: "Whisky Sour", description: "Bourbon, lemon, aquafaba, Angostura bloom.", price: 17 },
      { name: "Sake Highball", description: "Junmai, soda, yuzu.", price: 14 },
      { name: "Glass of Natural Wine", description: "Ask for tonight's pour.", price: 13 },
    ],
  },
  {
    category: "Kitchen",
    items: [
      { name: "Beef Tartare", description: "Brioche, smoked yolk, cured shallot.", price: 22 },
      {
        name: "Truffle Tagliolini",
        description: "Egg yolk, parmigiano, black truffle.",
        price: 26,
      },
      { name: "Charred Aubergine", description: "Tahini, pomegranate, sumac.", price: 18 },
      { name: "Dark Chocolate, Olive Oil & Salt", description: "70% single origin.", price: 12 },
    ],
  },
];

export interface ChatMessage {
  id: string;
  author: string;
  initials: string;
  time: string;
  text: string;
  admin?: boolean;
  me?: boolean;
}

export const chatMessages: ChatMessage[] = [
  {
    id: "m1",
    author: "Iris V.",
    initials: "IV",
    time: "22:01",
    text: "Anyone heading to Midnight Synth tonight? Looking for a +1.",
  },
  {
    id: "m2",
    author: "Marc B.",
    initials: "MB",
    time: "22:03",
    text: "I'll be there from 23:00, find me by the modular wall.",
  },
  {
    id: "m3",
    author: "Concierge",
    initials: "CL",
    time: "22:05",
    text: "Reminder: dress code is dark elegant tonight. Coat check opens at 21:30.",
    admin: true,
  },
  {
    id: "m4",
    author: "Hana S.",
    initials: "HS",
    time: "22:09",
    text: "Loved the listening session last week — when is Vol. 13? 🙏",
  },
  {
    id: "m5",
    author: "You",
    initials: "YO",
    time: "22:11",
    text: "On my way. Save me a seat by the bar.",
    me: true,
  },
];

export const stats = {
  totalEvents: 42,
  activeEvents: 6,
  ticketsSold: 1287,
  members: 312,
  revenue: 58420,
};
