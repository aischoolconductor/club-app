#!/usr/bin/env bun

/**
 * ClubApp Provisioning Script
 *
 * Creates a new club instance from a config file:
 *   1. Creates a dedicated PostgreSQL database
 *   2. Runs migrations
 *   3. Seeds initial data (club metadata, admin user, invite codes)
 *   4. Optionally scrapes content from the club's existing website
 *   5. Outputs deployment instructions
 *
 * Usage:
 *   bun run src/provision/index.ts --config club.config.json
 *   bun run src/provision/index.ts --config club.config.json --scrape
 *   bun run src/provision/index.ts new --name "Jazz Club" --domain jazz.example.com
 */

import { parseArgs } from "node:util";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../db/schema";
import { migrate } from "drizzle-orm/postgres-js/migrator";

// ─── Types ─────────────────────────────────────────────────────────────────

interface ClubConfig {
  club: {
    name: string;
    slug: string;
    domain: string;
    plan_tier: string;
  };
  branding: {
    logo_url: string | null;
    favicon_url: string | null;
    primary_color: string;
    accent_color: string;
    font_heading: string;
    font_body: string;
    club_tagline: string | null;
  };
  database: {
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
  };
  deploy: {
    port: number;
    cors_origins: string[];
    s3_bucket: string;
  };
  features: {
    ticketing: boolean;
    chat: boolean;
    loyalty: boolean;
    blog: boolean;
    menu: boolean;
  };
  admin: {
    email: string;
    password: string;
  };
  scrape: {
    source_url: string | null;
    auto_import: boolean;
  };
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function loadConfig(path: string): ClubConfig {
  const absPath = resolve(path);
  if (!existsSync(absPath)) {
    console.error(`❌ Config file not found: ${absPath}`);
    process.exit(1);
  }
  const raw = readFileSync(absPath, "utf-8");
  return JSON.parse(raw);
}

function getAdminDbUrl(config: ClubConfig): string {
  // Connect to the default 'postgres' DB to create the club database
  return `postgres://${config.database.user}:${config.database.password}@${config.database.host}:${config.database.port}/postgres`;
}

function getClubDbUrl(config: ClubConfig): string {
  return `postgres://${config.database.user}:${config.database.password}@${config.database.host}:${config.database.port}/${config.database.name}`;
}

async function createDatabase(config: ClubConfig): Promise<void> {
  const adminSql = postgres(getAdminDbUrl(config), { max: 1 });

  // Check if DB already exists
  const [existing] = await adminSql`
    SELECT 1 FROM pg_database WHERE datname = ${config.database.name}
  `;

  if (existing) {
    console.log(
      `  ⚠ Database "${config.database.name}" already exists, skipping creation.`,
    );
  } else {
    await adminSql.unsafe(`CREATE DATABASE "${config.database.name}"`);
    console.log(`  ✓ Database "${config.database.name}" created.`);
  }

  await adminSql.end();
}

async function runMigrations(config: ClubConfig): Promise<void> {
  const clubSql = postgres(getClubDbUrl(config), { max: 1 });
  const db = drizzle(clubSql, { schema });

  const migrationsFolder = resolve(
    import.meta.dirname ?? __dirname,
    "../db/migrations",
  );

  if (!existsSync(migrationsFolder)) {
    console.log(
      "  ⚠ No migrations folder found. Run `bun run db:generate` first.",
    );
    await clubSql.end();
    return;
  }

  await migrate(db, { migrationsFolder });
  console.log("  ✓ Migrations applied.");
  await clubSql.end();
}

async function seedClub(config: ClubConfig): Promise<void> {
  const clubSql = postgres(getClubDbUrl(config), { max: 1 });
  const db = drizzle(clubSql, { schema });

  // Check if club already seeded
  const [existingClub] = await db.select().from(schema.clubs).limit(1);
  if (existingClub) {
    console.log(
      `  ⚠ Club "${existingClub.name}" already exists, skipping seed.`,
    );
    await clubSql.end();
    return;
  }

  // Create club
  const [club] = await db
    .insert(schema.clubs)
    .values({
      name: config.club.name,
      slug: config.club.slug,
      domain: config.club.domain,
      branding: config.branding,
      plan_tier: config.club.plan_tier,
    })
    .returning();
  console.log(`  ✓ Club "${club.name}" created.`);

  // Create admin user
  const { randomBytes, createHash } = await import("node:crypto");
  const salt = randomBytes(16).toString("hex");
  const passwordHash = `${salt}:${createHash("sha256")
    .update(salt + config.admin.password)
    .digest("hex")}`;

  const [admin] = await db
    .insert(schema.users)
    .values({
      email: config.admin.email,
      password_hash: passwordHash,
      name: "Club Admin",
      role: "admin",
    })
    .returning();
  console.log(`  ✓ Admin user "${admin.email}" created.`);

  // Create default invite codes
  const invitePrefix = config.club.slug
    .replace(/[^a-zA-Z0-9]/g, "-")
    .toUpperCase()
    .slice(0, 6);
  const defaultCodes = [
    `${invitePrefix}-EARLY`,
    `${invitePrefix}-MEMBER`,
    `${invitePrefix}-GUEST`,
  ];

  for (const code of defaultCodes) {
    await db.insert(schema.inviteCodes).values({
      code,
      type: "multi",
      usage_limit: 100,
      created_by: admin.id,
    });
  }
  console.log(`  ✓ 3 default invite codes created (${invitePrefix}-*).`);

  await clubSql.end();
}

async function scrapeContent(config: ClubConfig): Promise<void> {
  if (!config.scrape.source_url) {
    console.log("  - No source URL configured, skipping content scrape.");
    return;
  }

  console.log(`\n🔍 Scraping content from: ${config.scrape.source_url}`);
  console.log(
    "  (Content scraper requires Playwright + LLM. See src/provision/scraper.ts)",
  );

  // TODO: Implement full scraper pipeline (Phase 2 refinement)
  // 1. Launch headless browser
  // 2. Navigate to source_url
  // 3. Extract events, menu, about page
  // 4. LLM-assisted extraction for unstructured content
  // 5. Import into database

  console.log("  ⚠ Full scraping pipeline not yet implemented. Skipping.");
}

function printDeployInstructions(config: ClubConfig): void {
  console.log(`\n${"─".repeat(60)}`);
  console.log("🚀 Deployment ready!");
  console.log(`${"─".repeat(60)}`);
  console.log(`\n  1. Copy .env file:`);
  console.log(`     cp .env.example .env`);
  console.log(`\n  2. Set DATABASE_URL in .env:`);
  console.log(`     DATABASE_URL=${getClubDbUrl(config)}`);
  console.log(`\n  3. Start the server:`);
  console.log(`     bun run dev`);
  console.log(`\n  4. Admin panel:`);
  console.log(`     http://localhost:5173/admin`);
  console.log(`     Email: ${config.admin.email}`);
  console.log(`     Password: ${config.admin.password}`);
  console.log(`\n  5. Public site:`);
  console.log(`     http://localhost:5173`);
  console.log(`\n${"─".repeat(60)}\n`);
}

// ─── Main ──────────────────────────────────────────────────────────────────

async function main() {
  const { values, positionals } = parseArgs({
    args: Bun.argv,
    options: {
      config: { type: "string", short: "c" },
      scrape: { type: "boolean", default: false },
      name: { type: "string" },
      domain: { type: "string" },
    },
    strict: false,
    allowPositionals: true,
  });

  let config: ClubConfig;

  if (values.config && typeof values.config === "string") {
    config = loadConfig(values.config);
  } else if (positionals[0] === "new" && values.name && values.domain) {
    const name = String(values.name);
    const domain = String(values.domain);
    // Quick provisioning mode
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    config = loadConfig(
      resolve(
        import.meta.dirname ?? __dirname,
        "../../club.config.template.json",
      ),
    );
    config.club.name = name;
    config.club.slug = slug;
    config.club.domain = domain;
    config.database.name = `clubapp_${slug.replace(/-/g, "_")}`;
    config.deploy.s3_bucket = `club-media-${slug}`;
    config.admin.email = `admin@${domain}`;
  } else {
    console.error("Usage:");
    console.error("  bun provision.ts --config club.config.json");
    console.error(
      '  bun provision.ts new --name "Club Name" --domain club.example.com',
    );
    process.exit(1);
  }

  console.log(`\n🏗  Provisioning ClubApp instance for: ${config.club.name}`);
  console.log(`${"─".repeat(50)}`);

  // Step 1: Create database
  console.log("\n📦 Step 1: Database");
  await createDatabase(config);

  // Step 2: Run migrations
  console.log("\n📋 Step 2: Migrations");
  await runMigrations(config);

  // Step 3: Seed initial data
  console.log("\n🌱 Step 3: Seed");
  await seedClub(config);

  // Step 4: Scrape content (optional)
  if (values.scrape || config.scrape.auto_import) {
    console.log("\n🔍 Step 4: Content scraping");
    await scrapeContent(config);
  }

  // Print final instructions
  printDeployInstructions(config);
}

main().catch((e) => {
  console.error("Provisioning failed:", e);
  process.exit(1);
});
