import { db } from "./index";
import { clubs, users, inviteCodes, events, ticketTypes } from "./schema";
import { randomBytes } from "node:crypto";
import { createHash } from "node:crypto";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = createHash("sha256")
    .update(salt + password)
    .digest("hex");
  return `${salt}:${hash}`;
}

async function seed() {
  console.log("🌱 Seeding database...");

  // 1. Create default club
  const [club] = await db
    .insert(clubs)
    .values({
      name: "VELVET/NOIR",
      slug: "velvet-noir",
      domain: "velvetnoir.club",
      branding: {
        logo_url: null,
        favicon_url: null,
        primary_color: "#00f0ff",
        accent_color: "#ff00aa",
        font_heading: "Space Grotesk",
        font_body: "Inter",
        club_tagline: "A private club for night people.",
      },
      plan_tier: "basic",
    })
    .returning();
  console.log(`  ✓ Club: ${club.name} (${club.id})`);

  // 2. Create admin user
  const adminPassword = hashPassword("admin123");
  const [admin] = await db
    .insert(users)
    .values({
      email: "admin@velvetnoir.club",
      password_hash: adminPassword,
      name: "Club Admin",
      role: "admin",
    })
    .returning();
  console.log(`  ✓ Admin: ${admin.email} (password: admin123)`);

  // 3. Create some invite codes
  const codes = ["VLNT-2026", "VLNT-GOLD", "VLNT-SILVER"];
  for (const code of codes) {
    await db.insert(inviteCodes).values({
      code,
      type: "multi",
      usage_limit: 50,
      created_by: admin.id,
    });
    console.log(`  ✓ Invite code: ${code}`);
  }

  // 4. Create sample events
  const sampleEvents = [
    {
      title: "JAZZ/NOIR — Live at the Velvet Room",
      slug: "jazz-noir-live-2026-06",
      description: "An evening of dark jazz and noir atmospheres. Featuring the Midnight Quartet and special guests.",
      category: "Music",
      date: new Date("2026-06-28T20:00:00Z"),
      venue: "Velvet Room",
      capacity: 120,
      poster_gradient: "linear-gradient(135deg, #1a0033, #4a0e4e, #0d1b2a)",
      status: "published" as const,
    },
    {
      title: "SUPPER/SOCIETY — Chef's Table Vol. III",
      slug: "supper-society-vol-3",
      description: "An intimate 8-course tasting menu by Chef Maria Torres. Wine pairing included.",
      category: "Food",
      date: new Date("2026-07-05T19:00:00Z"),
      venue: "The Glass House",
      capacity: 40,
      poster_gradient: "linear-gradient(135deg, #1a0a00, #8b4513, #2d1b00)",
      status: "published" as const,
    },
    {
      title: "AFTER/HOURS — Resident DJ Set",
      slug: "after-hours-july-2026",
      description: "Our resident DJs take over the basement for an all-night session. Members and their guests only.",
      category: "Party",
      date: new Date("2026-07-12T23:00:00Z"),
      venue: "The Basement",
      capacity: 200,
      poster_gradient: "linear-gradient(135deg, #000428, #004e92, #000428)",
      status: "published" as const,
    },
  ];

  for (const evt of sampleEvents) {
    const [event] = await db.insert(events).values({ ...evt, created_by: admin.id }).returning();

    // Create ticket types
    await db.insert(ticketTypes).values([
      {
        event_id: event.id,
        name: "General Admission",
        price: evt.category === "Music" ? "25.00" : evt.category === "Food" ? "120.00" : "15.00",
        quantity_available: evt.capacity ?? 100,
        is_active: true,
      },
      {
        event_id: event.id,
        name: "VIP",
        price: evt.category === "Music" ? "60.00" : evt.category === "Food" ? "200.00" : "40.00",
        quantity_available: Math.floor((evt.capacity ?? 100) * 0.2),
        is_active: true,
      },
    ]);

    console.log(`  ✓ Event: ${event.title} (${event.slug})`);
  }

  console.log("\n✅ Seed complete!");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
