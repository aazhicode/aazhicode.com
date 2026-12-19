import { Gem, Handshake, Layers, Sprout } from "lucide-react";

import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const VALUES = [
  { Icon: Layers, title: "Depth", text: "We understand the problem before we write code." },
  { Icon: Gem, title: "Quality", text: "Clean, tested, maintainable work that lasts." },
  { Icon: Handshake, title: "Honesty", text: "Clear timelines, clear pricing, no surprises." },
  { Icon: Sprout, title: "Growth", text: "Always learning, and sharing what we learn." },
];

export function About({ about, siteName }: { about: string; siteName: string }) {
  return (
    <section id="about" className="scroll-mt-16 py-24">
      <div className="container-page grid items-start gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="About" title={`Why ${siteName}`} />
          <Reveal>
            <p className="text-lg leading-relaxed whitespace-pre-line text-muted-foreground">
              {about}
            </p>
          </Reveal>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {VALUES.map(({ Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 0.08} className="h-full rounded-xl border bg-card p-5">
                <Icon className="mb-3 size-6 text-primary" aria-hidden="true" />
                <h3 className="mb-1 font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
