/**
 * Per-instance config loader.
 *
 * Reads from environment variables, falling back to defaults for development.
 * Each white-label instance sets its own DATABASE_URL, PORT, CLUB_NAME, etc.
 */

import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().int().positive().default(3001),
  CORS_ORIGIN: z
    .string()
    .default("http://localhost:5173")
    .transform((s) => s.split(",").map((o) => o.trim())),
  CLUB_NAME: z.string().default("ClubApp"),
  CLUB_SLUG: z.string().default("clubapp"),
  CLUB_DOMAIN: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().default("us-east-1"),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  DEEPSEEK_API_KEY: z.string().optional(),
  DEEPSEEK_BASE_URL: z.string().url().default("https://api.deepseek.com"),
  SCRAPE_DEFAULT_URL: z.string().url().optional(),
  ADMIN_CHECKIN_PIN: z.string().default("0000"),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
});

export type EnvConfig = z.infer<typeof envSchema>;

let _config: EnvConfig | null = null;

export function loadConfig(): EnvConfig {
  if (_config) return _config;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error("Invalid environment configuration:");
    console.error(parsed.error.flatten());
    process.exit(1);
  }
  _config = parsed.data;
  return _config;
}

export function getConfig(): EnvConfig {
  return _config ?? loadConfig();
}
