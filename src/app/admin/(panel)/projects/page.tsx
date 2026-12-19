import { PageHeader } from "@/components/admin/page-header";
import { ProjectsManager } from "@/components/admin/projects-manager";
import { requireAdmin } from "@/lib/auth";
import { adminListProjects } from "@/lib/data";

// Rendered per request: content comes from the database (cached in Redis) / the session cookie.
export const instant = false;

export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  await requireAdmin();
  const projects = await adminListProjects();
  return (
    <>
      <PageHeader title="Projects" description="Your portfolio, shown in the Work section." />
      <ProjectsManager projects={projects} />
    </>
  );
}
