import { ArrowUpRight } from "lucide-react";

import { GithubIcon } from "@/components/social-icons";
import { Badge } from "@/components/ui/badge";
import type { PublicProject } from "@/lib/data";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Projects({ projects }: { projects: PublicProject[] }) {
  if (projects.length === 0) return null;
  return (
    <section id="work" className="scroll-mt-16 bg-muted/40 py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow="Work"
          title="Selected projects"
          description="A few things we've designed, built and shipped."
        />
        <ul className="grid gap-5 md:grid-cols-2">
          {projects.map((p, i) => (
            <li key={p.id}>
              <Reveal delay={(i % 2) * 0.08} className="h-full">
                <article className="flex h-full flex-col gap-4 rounded-xl border bg-card p-6 transition-shadow hover:shadow-lg hover:shadow-primary/5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-xl font-semibold">{p.title}</h3>
                    {p.featured && <Badge>Featured</Badge>}
                  </div>
                  <p className="flex-1 text-muted-foreground">{p.description}</p>
                  {p.tags.length > 0 && (
                    <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                      {p.tags.map((t) => (
                        <li key={t}>
                          <Badge variant="secondary">{t}</Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                  {(p.url || p.repoUrl) && (
                    <div className="flex flex-wrap gap-4 pt-1 text-sm font-medium">
                      {p.url && (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline"
                        >
                          Visit site <ArrowUpRight className="size-4" aria-hidden="true" />
                          <span className="sr-only">for {p.title}</span>
                        </a>
                      )}
                      {p.repoUrl && (
                        <a
                          href={p.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                        >
                          <GithubIcon className="size-4" /> Source
                          <span className="sr-only">code for {p.title}</span>
                        </a>
                      )}
                    </div>
                  )}
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
