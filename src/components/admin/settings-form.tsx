"use client";

import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateSettings } from "@/lib/actions/admin";
import type { SiteSettings } from "@/lib/site-settings";

type Path =
  | Exclude<keyof SiteSettings, "contact" | "socials">
  | `contact.${keyof SiteSettings["contact"]}`
  | `socials.${keyof SiteSettings["socials"]}`;

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [values, setValues] = useState<SiteSettings>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);

  const get = (path: Path): string => {
    const [a, b] = path.split(".") as [keyof SiteSettings, string?];
    const v = values[a];
    return b ? (v as Record<string, string>)[b] : (v as string);
  };

  const set = (path: Path, value: string) => {
    const [a, b] = path.split(".") as [keyof SiteSettings, string?];
    setValues((prev) =>
      b
        ? { ...prev, [a]: { ...(prev[a] as Record<string, string>), [b]: value } }
        : { ...prev, [a]: value },
    );
  };

  const field = (path: Path, label: string, opts: { type?: string; placeholder?: string; multiline?: boolean; hint?: string } = {}) => {
    const id = `s-${path.replace(".", "-")}`;
    const err = errors[path];
    const common = {
      id,
      value: get(path),
      placeholder: opts.placeholder,
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? `${id}-err` : opts.hint ? `${id}-hint` : undefined,
    };
    return (
      <div className="grid gap-2">
        <Label htmlFor={id}>{label}</Label>
        {opts.multiline ? (
          <Textarea {...common} rows={4} onChange={(e) => set(path, e.target.value)} />
        ) : (
          <Input {...common} type={opts.type ?? "text"} onChange={(e) => set(path, e.target.value)} />
        )}
        {err ? (
          <p id={`${id}-err`} className="text-sm text-destructive">{err}</p>
        ) : opts.hint ? (
          <p id={`${id}-hint`} className="text-sm text-muted-foreground">{opts.hint}</p>
        ) : null}
      </div>
    );
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateSettings(values);
      if (res.ok) {
        setErrors({});
        toast.success(res.message ?? "Saved");
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      <Card>
        <CardHeader>
          <CardTitle>Contact information</CardTitle>
          <CardDescription>Shown in the Contact section of the website. Leave a field empty to hide it.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          {field("contact.email", "Email", { type: "email", placeholder: "hello@aazhicode.com" })}
          {field("contact.phone", "Phone", { type: "tel", placeholder: "+94 77 123 4567" })}
          {field("contact.whatsapp", "WhatsApp number", { type: "tel", placeholder: "+94 77 123 4567", hint: "Visitors get a chat link to this number." })}
          {field("contact.hours", "Working hours", { placeholder: "Mon–Fri, 9:00–18:00" })}
          <div className="sm:col-span-2">{field("contact.address", "Address / location", { placeholder: "Colombo, Sri Lanka" })}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social links</CardTitle>
          <CardDescription>Full links, starting with https://. Empty ones are hidden.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          {field("socials.github", "GitHub", { type: "url", placeholder: "https://github.com/aazhicode" })}
          {field("socials.linkedin", "LinkedIn", { type: "url", placeholder: "https://linkedin.com/company/…" })}
          {field("socials.x", "X (Twitter)", { type: "url", placeholder: "https://x.com/…" })}
          {field("socials.facebook", "Facebook", { type: "url", placeholder: "https://facebook.com/…" })}
          {field("socials.instagram", "Instagram", { type: "url", placeholder: "https://instagram.com/…" })}
          {field("socials.youtube", "YouTube", { type: "url", placeholder: "https://youtube.com/@…" })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Homepage text</CardTitle>
          <CardDescription>The name, headline and about text visitors see.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            {field("siteName", "Site name")}
            {field("tagline", "Tagline")}
          </div>
          {field("heroTitle", "Headline")}
          {field("heroSubtitle", "Headline subtext", { multiline: true })}
          {field("about", "About", { multiline: true })}
        </CardContent>
      </Card>

      {/* Sticky save bar */}
      <div className="sticky bottom-4 z-10 flex items-center justify-end gap-3 rounded-xl border bg-card/90 p-3 shadow-lg backdrop-blur">
        <p className="mr-auto pl-2 text-sm text-muted-foreground" aria-live="polite">
          {dirty ? "You have unsaved changes" : "All changes saved"}
        </p>
        <Button type="button" variant="ghost" disabled={!dirty || pending} onClick={() => { setValues(initial); setErrors({}); }}>
          Reset
        </Button>
        <Button type="submit" disabled={!dirty || pending}>
          {pending ? <Loader2 className="animate-spin" /> : <Save />}
          Save changes
        </Button>
      </div>
    </form>
  );
}
