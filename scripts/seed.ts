/**
 * Seeds the database: an admin account, default site settings and services.
 * Safe to run more than once: it only fills what is missing.
 *
 *   npm run db:seed
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { count, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "../src/lib/db/schema";
import { DEFAULT_SERVICES, DEFAULT_SETTINGS } from "../src/lib/site-settings";

async function main() {
  const url = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!url) throw new Error("DATABASE_URL is missing");
  if (!email || !password) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
  if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");

  const local = ["localhost", "127.0.0.1", "::1"].includes(new URL(url).hostname);
  const db = local
    ? (drizzlePg(new Pool({ connectionString: url }), { schema }) as unknown as ReturnType<
        typeof drizzle<typeof schema>
      >)
    : drizzle(neon(url), { schema });

  const existing = await db.query.adminUsers.findFirst({
    where: eq(schema.adminUsers.email, email),
  });
  if (existing) {
    console.log(`• Admin ${email} already exists (password unchanged)`);
  } else {
    await db.insert(schema.adminUsers).values({
      email,
      name: process.env.ADMIN_NAME ?? "Admin",
      passwordHash: await bcrypt.hash(password, 12),
    });
    console.log(`✓ Created admin ${email}`);
  }

  await db
    .insert(schema.siteSettings)
    .values({ id: 1, data: DEFAULT_SETTINGS })
    .onConflictDoNothing();
  console.log("✓ Site settings ready");

  const [{ value }] = await db.select({ value: count() }).from(schema.services);
  if (value === 0) {
    await db
      .insert(schema.services)
      .values(DEFAULT_SERVICES.map((s, i) => ({ ...s, sortOrder: i })));
    console.log(`✓ Added ${DEFAULT_SERVICES.length} default services`);
  } else {
    console.log("• Services already exist");
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
