import "server-only";

import { asc, count, desc, eq } from "drizzle-orm";
import { connection } from "next/server";

import { getDb, schema } from "@/lib/db";
import { cached, CACHE_KEYS } from "@/lib/redis";
import {
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  siteSettingsSchema,
  type SiteSettings,
} from "@/lib/site-settings";

/* ------------------------------------------------------------------ */
/* Public data: cached in Redis, falls back to defaults if DB is down  */
/* ------------------------------------------------------------------ */

export type PublicService = { id: number; title: string; description: string; icon: string };
export type PublicProject = {
  id: number;
  title: string;
  description: string;
  tags: string[];
  url: string | null;
  repoUrl: string | null;
  featured: boolean;
};

/** Merge stored settings over defaults so newly added fields always exist. */
function normaliseSettings(raw: unknown): SiteSettings {
  const r = (raw ?? {}) as Partial<SiteSettings>;
  const merged = {
    ...DEFAULT_SETTINGS,
    ...r,
    contact: { ...DEFAULT_SETTINGS.contact, ...(r.contact ?? {}) },
    socials: { ...DEFAULT_SETTINGS.socials, ...(r.socials ?? {}) },
  };
  const parsed = siteSettingsSchema.safeParse(merged);
  return parsed.success ? parsed.data : DEFAULT_SETTINGS;
}

export async function getSettings(): Promise<SiteSettings> {
  await connection();
  try {
    return await cached(CACHE_KEYS.settings, async () => {
      const row = await getDb().query.siteSettings.findFirst({
        where: eq(schema.siteSettings.id, 1),
      });
      return normaliseSettings(row?.data);
    });
  } catch (err) {
    console.error("[data] getSettings failed, using defaults", err);
    return DEFAULT_SETTINGS;
  }
}

export async function getPublishedServices(): Promise<PublicService[]> {
  await connection();
  try {
    return await cached(CACHE_KEYS.services, async () => {
      const rows = await getDb()
        .select({
          id: schema.services.id,
          title: schema.services.title,
          description: schema.services.description,
          icon: schema.services.icon,
        })
        .from(schema.services)
        .where(eq(schema.services.published, true))
        .orderBy(asc(schema.services.sortOrder), asc(schema.services.id));
      return rows;
    });
  } catch (err) {
    console.error("[data] getPublishedServices failed, using defaults", err);
    return DEFAULT_SERVICES.map((s, i) => ({ id: i + 1, ...s }));
  }
}

export async function getPublishedProjects(): Promise<PublicProject[]> {
  await connection();
  try {
    return await cached(CACHE_KEYS.projects, async () => {
      return getDb()
        .select({
          id: schema.projects.id,
          title: schema.projects.title,
          description: schema.projects.description,
          tags: schema.projects.tags,
          url: schema.projects.url,
          repoUrl: schema.projects.repoUrl,
          featured: schema.projects.featured,
        })
        .from(schema.projects)
        .where(eq(schema.projects.published, true))
        .orderBy(
          desc(schema.projects.featured),
          asc(schema.projects.sortOrder),
          desc(schema.projects.id),
        );
    });
  } catch (err) {
    console.error("[data] getPublishedProjects failed", err);
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* Admin data: always fresh from the database                          */
/* ------------------------------------------------------------------ */

export async function adminGetSettings() {
  const row = await getDb().query.siteSettings.findFirst({
    where: eq(schema.siteSettings.id, 1),
  });
  return { settings: normaliseSettings(row?.data), updatedAt: row?.updatedAt ?? null };
}

export async function adminListServices() {
  return getDb()
    .select()
    .from(schema.services)
    .orderBy(asc(schema.services.sortOrder), asc(schema.services.id));
}

export async function adminListProjects() {
  return getDb()
    .select()
    .from(schema.projects)
    .orderBy(asc(schema.projects.sortOrder), desc(schema.projects.id));
}

export async function adminListMessages() {
  return getDb().select().from(schema.messages).orderBy(desc(schema.messages.createdAt));
}

export async function adminUnreadCount() {
  const [row] = await getDb()
    .select({ value: count() })
    .from(schema.messages)
    .where(eq(schema.messages.read, false));
  return row?.value ?? 0;
}

export async function adminDashboardStats() {
  const db = getDb();
  const [[services], [projects], [messagesTotal], unread, recent] = await Promise.all([
    db.select({ value: count() }).from(schema.services),
    db.select({ value: count() }).from(schema.projects),
    db.select({ value: count() }).from(schema.messages),
    adminUnreadCount(),
    db.select().from(schema.messages).orderBy(desc(schema.messages.createdAt)).limit(5),
  ]);
  return {
    services: services?.value ?? 0,
    projects: projects?.value ?? 0,
    messages: messagesTotal?.value ?? 0,
    unread,
    recent,
  };
}
