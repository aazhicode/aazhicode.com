"use client";

import { useActionState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendContactMessage } from "@/lib/actions/public";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContactMessage, null);
  const formRef = useRef<HTMLFormElement>(null);
  const errors = state && !state.ok ? (state.fieldErrors ?? {}) : {};
  const kept = state && !state.ok ? (state.values ?? {}) : {};

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  const field = (name: string) => ({
    id: `contact-${name}`,
    name,
    defaultValue: kept[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });

  const errorText = (name: string) =>
    errors[name] ? (
      <p id={`contact-${name}-error`} className="text-sm text-destructive">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form ref={formRef} action={action} className="grid gap-5 rounded-xl border bg-card p-6 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="contact-name">Name</Label>
          <Input {...field("name")} autoComplete="name" required />
          {errorText("name")}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input {...field("email")} type="email" autoComplete="email" required />
          {errorText("email")}
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="contact-subject">
          Subject <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input {...field("subject")} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea {...field("message")} rows={5} required className="min-h-32" />
        {errorText("message")}
      </div>

      {/* Honeypot for bots: hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Company <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <Send />}
          {pending ? "Sending…" : "Send message"}
        </Button>
        <div role="status" aria-live="polite">
          <AnimatePresence mode="wait">
            {state && (
              <motion.p
                key={state.ok ? "ok" : state.error}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={state.ok ? "flex items-center gap-2 text-sm text-primary" : "text-sm text-destructive"}
              >
                {state.ok && <CheckCircle2 className="size-4" />}
                {state.ok ? state.message : state.error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </form>
  );
}
