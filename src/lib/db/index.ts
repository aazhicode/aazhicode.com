import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

export type Db = NeonHttpDatabase<typeof schema>;

let _db: Db | null = null;

function isLocal(url: string) {
  try {
    return ["localhost", "127.0.0.1", "::1"].includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

/**
 * Lazily creates the database client so builds don't need DATABASE_URL.
 * Neon (serverless HTTP driver) in production; plain Postgres when the URL points at
 * localhost, so you can develop against a local or Docker database.
 */
export function getDb(): Db {
  if (_db) return _db;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Add your Neon connection string to .env.local.");
  }
  _db = isLocal(url)
    ? // Same query API; typed as the Neon client so the rest of the app has one type
      (drizzlePg(new Pool({ connectionString: url, max: 5 }), { schema }) as unknown as Db)
    : drizzleNeon(neon(url), { schema });
  return _db;
}

export { schema };
