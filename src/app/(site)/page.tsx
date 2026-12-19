import type { Metadata } from "next";

import { About } from "@/components/site/about";
import { Contact } from "@/components/site/contact";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/site/hero";
import { Navbar } from "@/components/site/navbar";
import { Projects } from "@/components/site/projects";
import { Services } from "@/components/site/services";
import { getPublishedProjects, getPublishedServices, getSettings } from "@/lib/data";

// Rendered per request: content comes from the database (cached in Redis) / the session cookie.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { absolute: `${s.siteName}: ${s.tagline}` },
    description: s.heroSubtitle,
  };
}

export default async function HomePage() {
  const [settings, services, projects] = await Promise.all([
    getSettings(),
    getPublishedServices(),
    getPublishedProjects(),
  ]);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero title={settings.heroTitle} subtitle={settings.heroSubtitle} tagline={settings.tagline} />
        <Services services={services} />
        <Projects projects={projects} />
        <About about={settings.about} siteName={settings.siteName} />
        <Contact settings={settings} />
      </main>
      <Footer settings={settings} showWork={projects.length > 0} />
    </>
  );
}
