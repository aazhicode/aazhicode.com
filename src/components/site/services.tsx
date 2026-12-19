import { ServiceIcon } from "@/components/service-icon";
import type { PublicService } from "@/lib/data";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Services({ services }: { services: PublicService[] }) {
  if (services.length === 0) return null;
  return (
    <section id="services" className="scroll-mt-16 py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow="Services"
          title="What we build"
          description="From a first landing page to complex platforms, we take ideas all the way to launch."
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <li key={s.id}>
              <Reveal delay={(i % 3) * 0.08} className="h-full">
                <div className="group relative h-full overflow-hidden rounded-xl border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
                  <div className="mb-5 flex size-12 items-center justify-center rounded-lg bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <ServiceIcon name={s.icon} className="size-6" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold">{s.title}</h3>
                  <p className="text-muted-foreground">{s.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
