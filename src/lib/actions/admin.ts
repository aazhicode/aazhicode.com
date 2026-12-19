"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { CACHE_KEYS, invalidate } from "@/lib/redis";
import { SERVICE_ICONS, siteSettingsSchema, type SiteSettings } from "@/lib/site-settings";
import { toFieldErrors, type ActionResult } from "./types";

/** Clear Redis + Next caches for the public site. */
async function refreshPublic(...keys: string[]) {
  await invalidate(...keys);
  revalidatePath("/");
}

/* ---------------------------- Site settings ---------------------------- */

export async function updateSettings(input: SiteSettings): Promise<ActionResult> {
  await requireAdmin();
  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Some fields need fixing.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  await getDb()
    .insert(schema.siteSettings)
    .values({ id: 1, data: parsed.data, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: schema.siteSettings.id,
      set: { data: parsed.data, updatedAt: new Date() },
    });

  await refreshPublic(CACHE_KEYS.settings);
  revalidatePath("/admin/settings");
  return { ok: true, message: "Saved. The website is updated." };
}

/* ------------------------------- Services ------------------------------ */

const serviceSchema = z.object({
  title: z.string().trim().min(2, "Required").max(120),
  description: z.string().trim().min(5, "Required").max(500),
  icon: z.enum(SERVICE_ICONS),
  sortOrder: z.coerce.number().int().min(0).max(999),
  published: z.boolean(),
});
export type ServiceInput = z.input<typeof serviceSchema>;

export async function saveService(id: number | null, input: ServiceInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Check the form.", fieldErrors: toFieldErrors(parsed.error.issues) };
  }
  const db = getDb();
  if (id) {
    await db.update(schema.services).set(parsed.data).where(eq(schema.services.id, id));
  } else {
    await db.insert(schema.services).values(parsed.data);
  }
  await refreshPublic(CACHE_KEYS.services);
  revalidatePath("/admin/services");
  return { ok: true, message: id ? "Service updated." : "Service added." };
}

export async function toggleServicePublished(id: number, published: boolean): Promise<ActionResult> {
  await requireAdmin();
  await getDb().update(schema.services).set({ published }).where(eq(schema.services.id, id));
  await refreshPublic(CACHE_KEYS.services);
  revalidatePath("/admin/services");
  return { ok: true };
}

export async function deleteService(id: number): Promise<ActionResult> {
  await requireAdmin();
  await getDb().delete(schema.services).where(eq(schema.services.id, id));
  await refreshPublic(CACHE_KEYS.services);
  revalidatePath("/admin/services");
  return { ok: true, message: "Service deleted." };
}

/* ------------------------------- Projects ------------------------------ */

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Must start with http:// or https://")
  .transform((v) => (v === "" ? null : v));

const projectSchema = z.object({
  title: z.string().trim().min(2, "Required").max(160),
  description: z.string().trim().min(5, "Required").max(1000),
  tags: z
    .string()
    .max(300)
    .transform((v) =>
      v
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8),
    ),
  url: optionalUrl,
  repoUrl: optionalUrl,
  featured: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
  published: z.boolean(),
});
export type ProjectInput = z.input<typeof projectSchema>;

export async function saveProject(id: number | null, input: ProjectInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Check the form.", fieldErrors: toFieldErrors(parsed.error.issues) };
  }
  const db = getDb();
  if (id) {
    await db.update(schema.projects).set(parsed.data).where(eq(schema.projects.id, id));
  } else {
    await db.insert(schema.projects).values(parsed.data);
  }
  await refreshPublic(CACHE_KEYS.projects);
  revalidatePath("/admin/projects");
  return { ok: true, message: id ? "Project updated." : "Project added." };
}

export async function toggleProjectPublished(id: number, published: boolean): Promise<ActionResult> {
  await requireAdmin();
  await getDb().update(schema.projects).set({ published }).where(eq(schema.projects.id, id));
  await refreshPublic(CACHE_KEYS.projects);
  revalidatePath("/admin/projects");
  return { ok: true };
}

export async function deleteProject(id: number): Promise<ActionResult> {
  await requireAdmin();
  await getDb().delete(schema.projects).where(eq(schema.projects.id, id));
  await refreshPublic(CACHE_KEYS.projects);
  revalidatePath("/admin/projects");
  return { ok: true, message: "Project deleted." };
}

/* ------------------------------- Messages ------------------------------ */

export async function setMessageRead(id: number, read: boolean): Promise<ActionResult> {
  await requireAdmin();
  await getDb().update(schema.messages).set({ read }).where(eq(schema.messages.id, id));
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteMessage(id: number): Promise<ActionResult> {
  await requireAdmin();
  await getDb().delete(schema.messages).where(eq(schema.messages.id, id));
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Message deleted." };
}
