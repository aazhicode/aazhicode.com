"use client";

import { useState, useTransition } from "react";
import { Mail, MailOpen, Reply } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteMessage, setMessageRead } from "@/lib/actions/admin";
import type { Message } from "@/lib/db/schema";
import { cn, formatDate } from "@/lib/utils";
import { useAdminStore } from "@/store/admin-store";
import { ConfirmDelete } from "./confirm-delete";

type Row = Omit<Message, "createdAt"> & { createdAt: string };
type Filter = "all" | "unread";

export function MessagesList({ messages }: { messages: Row[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<number | null>(null);
  const adjustUnread = useAdminStore((s) => s.adjustUnread);
  const [, startTransition] = useTransition();

  const shown = filter === "unread" ? messages.filter((m) => !m.read) : messages;
  const unreadCount = messages.filter((m) => !m.read).length;

  const markRead = (m: Row, read: boolean) => {
    if (m.read === read) return;
    adjustUnread(read ? -1 : 1); // optimistic badge update
    startTransition(async () => {
      await setMessageRead(m.id, read);
    });
  };

  const toggleOpen = (m: Row) => {
    const next = openId === m.id ? null : m.id;
    setOpenId(next);
    if (next) markRead(m, true);
  };

  return (
    <>
      <div className="mb-4 flex gap-2" role="group" aria-label="Filter messages">
        {(["all", "unread"] as const).map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? `All (${messages.length})` : `Unread (${unreadCount})`}
          </Button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          {filter === "unread" ? "You're all caught up." : "No messages yet."}
        </div>
      ) : (
        <ul className="grid gap-3">
          {shown.map((m) => {
            const isOpen = openId === m.id;
            return (
              <li key={m.id} className={cn("rounded-xl border bg-card", !m.read && "border-primary/40")}>
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-start gap-3 p-4 text-left"
                  aria-expanded={isOpen}
                  onClick={() => toggleOpen(m)}
                >
                  {m.read ? (
                    <MailOpen className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  ) : (
                    <Mail className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={cn("font-medium", !m.read && "font-semibold")}>{m.name}</span>
                      <span className="text-sm text-muted-foreground">{m.email}</span>
                      {!m.read && <Badge>New</Badge>}
                    </span>
                    <span className={cn("block text-sm text-muted-foreground", !isOpen && "truncate")}>
                      {m.subject ? <strong className="text-foreground">{m.subject}: </strong> : null}
                      {isOpen ? "" : m.message}
                    </span>
                  </span>
                  <time className="shrink-0 text-xs text-muted-foreground" dateTime={m.createdAt}>
                    {formatDate(m.createdAt)}
                  </time>
                </button>

                {isOpen && (
                  <div className="border-t px-4 pt-3 pb-4">
                    <p className="mb-4 whitespace-pre-wrap">{m.message}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button asChild size="sm">
                        <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Your message to Aazhi Code"}`)}`}>
                          <Reply /> Reply by email
                        </a>
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => markRead(m, false)}>
                        <Mail /> Mark as unread
                      </Button>
                      <div className="ml-auto">
                        <ConfirmDelete
                          name={`message from ${m.name}`}
                          onConfirm={async () => {
                            if (!m.read) adjustUnread(-1);
                            const res = await deleteMessage(m.id);
                            if (res.ok) toast.success(res.message ?? "Deleted");
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
