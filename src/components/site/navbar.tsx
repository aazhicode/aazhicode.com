"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";
import { wavePath } from "./wave-path";

const LINKS = [
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

const WATER = { length: 100, width: 1200, bottom: 22 };

/** The water along the bottom of the capsule. Decorative only. */
function Water() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-full text-brand-wave"
    >
      <svg viewBox="0 0 1200 22" className="absolute bottom-0 left-0 h-[22px] w-[1200px] max-w-none">
        <path d={wavePath({ ...WATER, y: 11, height: 9 })} fill="currentColor" opacity="0.16" className="animate-water-back" />
        <path d={wavePath({ ...WATER, y: 15, height: 8 })} fill="currentColor" opacity="0.3" className="animate-water-front" />
      </svg>
    </div>
  );
}

export function Navbar() {
  const { mobileNavOpen, toggleMobileNav, setMobileNav, activeSection, setActiveSection } =
    useUIStore();

  // Highlight the section currently in view
  useEffect(() => {
    const sections = ["home", ...LINKS.map((l) => l.id)]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [setActiveSection]);

  // Close the menu with Escape
  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileNav(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileNavOpen, setMobileNav]);

  // Takes up 4rem in the page; the capsule floats inside it and the page stays clickable around it
  return (
    <header className="pointer-events-none sticky top-0 z-40 h-16 px-4 pt-3">
      <nav
        aria-label="Main"
        className="pointer-events-auto relative mx-auto flex h-16 max-w-[1000px] items-center justify-between gap-4 rounded-full border bg-card/80 pr-2.5 pb-1 pl-[18px] shadow-lg shadow-brand-navy/10 backdrop-blur-lg"
      >
        <Water />
        <Link
          href="/#home"
          aria-label="Aazhi Code home"
          className="relative flex"
          onClick={() => setMobileNav(false)}
        >
          <Logo />
        </Link>

        <ul className="relative hidden items-center gap-0.5 md:flex">
          {LINKS.map((l) => (
            <li key={l.id}>
              <Link
                href={`/#${l.id}`}
                aria-current={activeSection === l.id ? "true" : undefined}
                className={cn(
                  "block rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                  activeSection === l.id && "bg-accent text-foreground",
                )}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="relative flex items-center gap-1">
          <ThemeToggle />
          <Button asChild className="hidden rounded-full sm:inline-flex">
            <Link href="/#contact">Start a project</Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full md:hidden"
            aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileNavOpen}
            aria-controls="mobile-nav"
            onClick={toggleMobileNav}
          >
            {mobileNavOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            id="mobile-nav"
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto mt-2 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-3xl border bg-card shadow-lg shadow-brand-navy/10 md:hidden"
          >
            <ul className="flex flex-col gap-1 p-3">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <Link
                    href={`/#${l.id}`}
                    onClick={() => setMobileNav(false)}
                    className="block rounded-2xl px-4 py-3 text-base font-medium hover:bg-accent"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Button asChild className="w-full rounded-full">
                  <Link href="/#contact" onClick={() => setMobileNav(false)}>
                    Start a project
                  </Link>
                </Button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
