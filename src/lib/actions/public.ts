"use server";

import { headers } from "next/headers";
import { z } from "zod";

import { getDb, schema } from "@/lib/db";
import { rateLimit } from "@/lib/redis";
import { toFieldErrors, type ActionResult } from "./types";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.email("Please enter a valid email"),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(5000),
  // Honeypot: real people leave this empty
  company: z.string().max(0).optional(),
});

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export async function sendContactMessage(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
  };
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject") || undefined,
    message: formData.get("message"),
    company: formData.get("company") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the form.",
      fieldErrors: toFieldErrors(parsed.error.issues),
      values,
    };
  }

  const allowed = await rateLimit(`contact:${await clientIp()}`, 5, 60 * 10);
  if (!allowed) {
    return { ok: false, error: "Too many messages. Please try again in a few minutes.", values };
  }

  try {
    const { name, email, subject, message } = parsed.data;
    await getDb().insert(schema.messages).values({ name, email, subject, message });
    return { ok: true, message: "Thanks! Your message is on its way. We'll reply soon." };
  } catch (err) {
    console.error("[contact] insert failed", err);
    return { ok: false, error: "Something went wrong. Please email us directly.", values };
  }
}
