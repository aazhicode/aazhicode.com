import { MessagesList } from "@/components/admin/messages-list";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { adminListMessages } from "@/lib/data";

// Rendered per request: content comes from the database (cached in Redis) / the session cookie.
export const instant = false;

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireAdmin();
  const messages = await adminListMessages();
  return (
    <>
      <PageHeader title="Messages" description="Everything sent through the website's contact form." />
      <MessagesList
        messages={messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))}
      />
    </>
  );
}
