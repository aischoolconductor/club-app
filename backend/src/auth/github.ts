import { Hono } from "hono";
import { db } from "../db";
import { users, sessions } from "../db/schema";
import { eq } from "drizzle-orm";
import { getConfig } from "../lib/config";

export const githubAuthApp = new Hono();

// Redirect to GitHub
githubAuthApp.get("/", (c) => {
  const config = getConfig();
  if (!config.GITHUB_CLIENT_ID) {
    return c.json({ error: "GitHub OAuth not configured" }, 500);
  }
  const params = new URLSearchParams({
    client_id: config.GITHUB_CLIENT_ID,
    redirect_uri: `${new URL(c.req.url).origin}/api/auth/github/callback`,
    scope: "user:email",
  });
  return c.redirect(
    `https://github.com/login/oauth/authorize?${params}`,
  );
});

// Handle callback
githubAuthApp.get("/callback", async (c) => {
  const config = getConfig();
  if (!config.GITHUB_CLIENT_ID || !config.GITHUB_CLIENT_SECRET) {
    return c.json({ error: "GitHub OAuth not configured" }, 500);
  }
  const code = c.req.query("code");
  if (!code) return c.json({ error: "Missing code" }, 400);

  // Exchange code for access token
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: config.GITHUB_CLIENT_ID,
      client_secret: config.GITHUB_CLIENT_SECRET,
      code,
    }),
  });
  const tokenData = (await tokenRes.json()) as any;
  if (tokenData.error) {
    return c.json({ error: tokenData.error_description }, 400);
  }

  // Get GitHub user
  const ghRes = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const ghUser = (await ghRes.json()) as any;
  const githubId = String(ghUser.id);

  // Get email (may not be public on profile)
  let userEmail = ghUser.email;
  if (!userEmail) {
    const emailsRes = await fetch("https://api.github.com/user/emails", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const emails = (await emailsRes.json()) as any[];
    const primary = emails.find((e: any) => e.primary && e.verified);
    userEmail = primary?.email ?? null;
  }
  if (!userEmail) {
    return c.json({ error: "No verified email found" }, 400);
  }

  // Find user by github_id
  const [existingById] = await db
    .select()
    .from(users)
    .where(eq(users.github_id, githubId));

  if (existingById) {
    const token = generateSessionToken();
    await db.insert(sessions).values({
      user_id: existingById.id,
      token,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    return c.redirect(
      `http://localhost:8080/auth/callback?token=${token}`,
    );
  }

  // Try to link by email
  const [existingByEmail] = await db
    .select()
    .from(users)
    .where(eq(users.email, userEmail));

  if (existingByEmail) {
    await db
      .update(users)
      .set({ github_id: githubId, updated_at: new Date() })
      .where(eq(users.id, existingByEmail.id));

    const token = generateSessionToken();
    await db.insert(sessions).values({
      user_id: existingByEmail.id,
      token,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    return c.redirect(
      `http://localhost:8080/auth/callback?token=${token}`,
    );
  }

  // Not found
  return c.redirect(
    "http://localhost:8080/auth/login?error=Account+not+found.+Register+with+an+invite+code+first.",
  );
});

function generateSessionToken(): string {
  return (
    crypto.randomUUID().replace(/-/g, "") +
    crypto.randomUUID().replace(/-/g, "")
  );
}
