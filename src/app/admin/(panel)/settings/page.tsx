import { PageHeader } from "@/components/admin/page-header";
import { PasswordForm } from "@/components/admin/password-form";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdmin } from "@/lib/auth";
import { adminGetSettings } from "@/lib/data";
import { formatDate } from "@/lib/utils";

// Rendered per request: content comes from the database (cached in Redis) / the session cookie.
export const instant = false;

export const metadata = { title: "Site & contact" };

export default async function SettingsPage() {
  await requireAdmin();
  const { settings, updatedAt } = await adminGetSettings();

  return (
    <>
      <PageHeader
        title="Site & contact"
        description={
          updatedAt
            ? `Contact details, social links and homepage text. Last saved ${formatDate(updatedAt)}.`
            : "Contact details, social links and homepage text."
        }
      />
      <SettingsForm initial={settings} />
      <div className="mt-10">
        <PasswordForm />
      </div>
    </>
  );
}
