import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { adminUnreadCount } from "@/lib/data";

// Rendered per request: content comes from the database (cached in Redis) / the session cookie.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Aazhi Code" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const unread = await adminUnreadCount().catch(() => 0);

  return (
    <AdminShell user={{ name: session.name, email: session.email }} unread={unread}>
      {children}
    </AdminShell>
  );
}
