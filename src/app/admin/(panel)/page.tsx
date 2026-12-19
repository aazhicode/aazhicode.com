import Link from "next/link";
import { Briefcase, Mail, MailOpen, Wrench } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth";
import { adminDashboardStats } from "@/lib/data";
import { formatDate } from "@/lib/utils";

// Rendered per request: content comes from the database (cached in Redis) / the session cookie.
export const instant = false;

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await requireAdmin();
  const stats = await adminDashboardStats();

  const cards = [
    { label: "Services", value: stats.services, Icon: Wrench, href: "/admin/services" },
    { label: "Projects", value: stats.projects, Icon: Briefcase, href: "/admin/projects" },
    { label: "Messages", value: stats.messages, Icon: Mail, href: "/admin/messages" },
    { label: "Unread", value: stats.unread, Icon: MailOpen, href: "/admin/messages" },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${session.name.split(" ")[0]}`}
        description="Here's what's happening on your website."
      />

      <ul className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, Icon, href }) => (
          <li key={label}>
            <Link
              href={href}
              className="flex items-center gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-primary/50"
            >
              <div className="flex size-11 items-center justify-center rounded-lg bg-accent text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="font-display text-2xl font-bold">{value}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent messages</CardTitle>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/messages">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {stats.recent.length === 0 ? (
            <p className="text-muted-foreground">No messages yet. They&apos;ll appear here when someone uses the contact form.</p>
          ) : (
            <ul className="divide-y">
              {stats.recent.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-medium">
                      {m.name}
                      {!m.read && <Badge>New</Badge>}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {m.subject || m.message.slice(0, 80)}
                    </p>
                  </div>
                  <time className="text-sm text-muted-foreground" dateTime={m.createdAt.toISOString()}>
                    {formatDate(m.createdAt)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
