"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { createSession, deleteSession, requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { rateLimit } from "@/lib/redis";
import type { ActionResult } from "./types";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(200),
});

function safeNext(next: FormDataEntryValue | null) {
  const value = typeof next === "string" ? next : "";
  // Only allow internal admin paths
  return value.startsWith("/admin") && !value.startsWith("//") ? value : "/admin";
}

export async function login(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  const values = { email: String(formData.get("email") ?? "") };
  if (!parsed.success) return { ok: false, error: "Enter your email and password.", values };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!(await rateLimit(`login:${ip}`, 10, 60 * 15))) {
    return { ok: false, error: "Too many attempts. Try again in 15 minutes.", values };
  }

  const email = parsed.data.email.toLowerCase();
  let user: typeof schema.adminUsers.$inferSelect | undefined;
  try {
    user = await getDb().query.adminUsers.findFirst({
      where: eq(schema.adminUsers.email, email),
    });
  } catch (err) {
    console.error("[login] db error", err);
    return { ok: false, error: "Can't reach the database. Check DATABASE_URL.", values };
  }

  const valid = user ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;
  if (!user || !valid) return { ok: false, error: "Wrong email or password.", values };

  await createSession({ id: user.id, email: user.email, name: user.name });
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().min(10, "Use at least 10 characters").max(200),
    confirm: z.string(),
  })
  .refine((d) => d.next === d.confirm, { message: "Passwords don't match", path: ["confirm"] });

export async function changePassword(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAdmin();
  const parsed = passwordSchema.safeParse({
    current: formData.get("current"),
    next: formData.get("next"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  const db = getDb();
  const user = await db.query.adminUsers.findFirst({
    where: eq(schema.adminUsers.id, session.userId),
  });
  if (!user || !(await bcrypt.compare(parsed.data.current, user.passwordHash))) {
    return { ok: false, error: "Current password is wrong." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.next, 12);
  await db
    .update(schema.adminUsers)
    .set({ passwordHash })
    .where(eq(schema.adminUsers.id, user.id));
  return { ok: true, message: "Password updated." };
}
