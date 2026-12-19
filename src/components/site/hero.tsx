"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowRight, ArrowDown } from "lucide-react";

import { Button } from "@/components/ui/button";

// Three.js only runs in the browser
const OceanScene = dynamic(() => import("./ocean-scene"), { ssr: false });

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
};

export function Hero({
  title,
  subtitle,
  tagline,
}: {
  title: string;
  subtitle: string;
  tagline: string;
}) {
  // Runs up behind the floating navbar; the padding keeps the copy where it was
  return (
    <section id="home" className="relative isolate -mt-16 overflow-hidden pt-16">
      {/* Ocean of points behind the copy */}
      <div className="absolute inset-0 -z-10 opacity-90">
        <OceanScene />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--brand-glow),transparent_60%)]"
      />
      {/* Keep the copy readable over the waves */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-background/55 md:bg-transparent md:bg-gradient-to-r md:from-background md:via-background/70 md:to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-background to-transparent"
      />

      <motion.div
        className="container-page flex min-h-[calc(100svh-4rem)] flex-col items-start justify-center gap-7 py-24"
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
      >
        <motion.p
          variants={item}
          className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1 text-sm font-medium text-muted-foreground backdrop-blur"
        >
          <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
          {tagline}
        </motion.p>

        <motion.h1
          variants={item}
          className="max-w-3xl text-5xl leading-[1.05] font-bold sm:text-6xl lg:text-7xl"
        >
          {title}
        </motion.h1>

        <motion.p variants={item} className="max-w-xl text-lg text-muted-foreground sm:text-xl">
          {subtitle}
        </motion.p>

        <motion.div variants={item} className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href="#contact">
              Start a project <ArrowRight />
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-card/60 backdrop-blur">
            <a href="#services">
              What we do <ArrowDown />
            </a>
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
