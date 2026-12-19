import { PageHeader } from "@/components/admin/page-header";
import { ServicesManager } from "@/components/admin/services-manager";
import { requireAdmin } from "@/lib/auth";
import { adminListServices } from "@/lib/data";

// Rendered per request: content comes from the database (cached in Redis) / the session cookie.
export const instant = false;

export const metadata = { title: "Services" };

export default async function ServicesPage() {
  await requireAdmin();
  const services = await adminListServices();
  return (
    <>
      <PageHeader title="Services" description="What you offer, shown in the Services section." />
      <ServicesManager services={services} />
    </>
  );
}
