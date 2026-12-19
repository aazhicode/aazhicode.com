import type { CSSProperties } from "react";
import Link from "next/link";

import { Logo } from "@/components/logo";
import { SocialLinks } from "@/components/social-icons";
import type { SiteSettings } from "@/lib/site-settings";
import { wavePath } from "./wave-path";

const WIDTH = 4800;
const HEIGHT = 70;

/** Back to front. `length` has to divide WIDTH. */
const WAVES = [
  { y: 28, height: 26, length: 400, opacity: 0.35, motion: "animate-water-back", seconds: 26 },
  { y: 42, height: -22, length: 320, opacity: 0.55, motion: "animate-water-front", seconds: 20 },
  { y: 54, height: 18, length: 400, opacity: 1, motion: "animate-water-front", seconds: 32 },
];

/** The sea surface. It sits above the footer, over the empty space at the end of the page. */
function Surface() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-[70px] overflow-hidden text-ocean-surface"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        className="absolute bottom-0 left-0 max-w-none"
      >
        {WAVES.map(({ opacity, motion, seconds, ...wave }) => (
          <path
            key={wave.y}
            d={wavePath({ ...wave, width: WIDTH, bottom: HEIGHT })}
            fill="currentColor"
            opacity={opacity}
            className={motion}
            style={
              { "--wave-length": `${wave.length}px`, "--wave-time": `${seconds}s` } as CSSProperties
            }
          />
        ))}
      </svg>
    </div>
  );
}

const linkClass = "inline-block py-1.5 transition-colors hover:text-foreground hover:underline";

export function Footer({ settings, showWork }: { settings: SiteSettings; showWork: boolean }) {
  const year = new Date().getFullYear();
  const { contact } = settings;
  const waNumber = contact.whatsapp.replace(/[^\d]/g, "");

  const links = [
    { id: "services", label: "Services" },
    // The Work section is only on the page when there are published projects
    ...(showWork ? [{ id: "work", label: "Work" }] : []),
    { id: "about", label: "About" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <footer className="relative bg-linear-to-b from-ocean-surface via-ocean-mid to-ocean-floor pt-14 pb-7 text-[15px] text-muted-foreground">
      <Surface />
      <div className="container-page">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[1.7fr_1fr_1.2fr] md:gap-10">
          <div className="col-span-2 flex flex-col items-start gap-4 md:col-span-1">
            <Logo className="text-foreground" />
            <p className="text-[17px]">{settings.tagline}</p>
            <SocialLinks socials={settings.socials} />
          </div>

          <nav aria-label="Footer">
            <h2 className="mb-3 text-sm font-semibold text-foreground">Explore</h2>
            <ul>
              {links.map((l) => (
                <li key={l.id}>
                  <Link href={`/#${l.id}`} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <h2 className="mb-3 text-sm font-semibold text-foreground">Say hello</h2>
            <ul className="break-words">
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`} className={`${linkClass} max-w-full`}>
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.phone && (
                <li>
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className={linkClass}>
                    {contact.phone}
                  </a>
                </li>
              )}
              {waNumber && (
                <li>
                  <a
                    href={`https://wa.me/${waNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    WhatsApp
                  </a>
                </li>
              )}
              {contact.address && <li className="py-1.5">{contact.address}</li>}
              {contact.hours && <li className="py-1.5">{contact.hours}</li>}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-foreground/15 pt-5 text-sm sm:flex-row sm:justify-between">
          <p>
            © {year} {settings.siteName}. All rights reserved.
          </p>
          <p>Made with depth in Sri Lanka 🇱🇰</p>
        </div>
      </div>
    </footer>
  );
}
