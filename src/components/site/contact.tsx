import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { SocialLinks } from "@/components/social-icons";
import type { SiteSettings } from "@/lib/site-settings";
import { ContactForm } from "./contact-form";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Contact({ settings }: { settings: SiteSettings }) {
  const { contact, socials } = settings;
  const waNumber = contact.whatsapp.replace(/[^\d]/g, "");

  const rows = [
    contact.email && {
      Icon: Mail,
      label: "Email",
      value: contact.email,
      href: `mailto:${contact.email}`,
    },
    contact.phone && {
      Icon: Phone,
      label: "Phone",
      value: contact.phone,
      href: `tel:${contact.phone.replace(/\s/g, "")}`,
    },
    waNumber && {
      Icon: MessageCircle,
      label: "WhatsApp",
      value: contact.whatsapp,
      href: `https://wa.me/${waNumber}`,
    },
    contact.address && { Icon: MapPin, label: "Location", value: contact.address },
    contact.hours && { Icon: Clock, label: "Hours", value: contact.hours },
  ].filter(Boolean) as { Icon: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <section id="contact" className="scroll-mt-16 bg-muted/40 py-24">
      <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <SectionHeading
            eyebrow="Contact"
            title="Let's build something"
            description="Tell us about your idea. We usually reply within one working day."
          />
          <Reveal>
            <dl className="grid gap-5">
              {rows.map(({ Icon, label, value, href }) => (
                <div key={label} className="flex items-start gap-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="font-medium">
                      {href ? (
                        <a
                          href={href}
                          className="hover:text-primary hover:underline"
                          {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        >
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
            <SocialLinks socials={socials} className="mt-8" />
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
