import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Must start with http:// or https://");

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(1, "Required").max(60),
  tagline: z.string().trim().max(120),
  heroTitle: z.string().trim().min(1, "Required").max(120),
  heroSubtitle: z.string().trim().max(300),
  about: z.string().trim().max(2000),
  contact: z.object({
    email: z.union([z.literal(""), z.email("Enter a valid email")]),
    phone: z.string().trim().max(40),
    whatsapp: z.string().trim().max(40),
    address: z.string().trim().max(200),
    hours: z.string().trim().max(120),
  }),
  socials: z.object({
    github: optionalUrl,
    linkedin: optionalUrl,
    x: optionalUrl,
    facebook: optionalUrl,
    instagram: optionalUrl,
    youtube: optionalUrl,
  }),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

/** Used on first run and whenever the database can't be reached. */
export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "Aazhi Code",
  tagline: "Where ideas run deep.",
  heroTitle: "Software built with depth.",
  heroSubtitle:
    "Aazhi (ஆழி) means ocean in Tamil. We dive deep into every problem and ship clean, reliable software, from first idea to launch.",
  about:
    "Aazhi Code is a software studio from Sri Lanka. We design and build websites, apps and tools that are fast, accessible and easy to maintain. Like the ocean, good technology runs deep: we take the time to understand each challenge before writing a single line of code.",
  contact: {
    email: "hello@aazhicode.com",
    phone: "",
    whatsapp: "",
    address: "Sri Lanka",
    hours: "Mon–Fri, 9:00–18:00 (IST)",
  },
  socials: {
    github: "https://github.com/aazhicode",
    linkedin: "",
    x: "",
    facebook: "",
    instagram: "",
    youtube: "",
  },
};

/** Icons an admin can pick for a service. Keys map to lucide icons in the UI. */
export const SERVICE_ICONS = [
  "code",
  "globe",
  "smartphone",
  "server",
  "database",
  "cloud",
  "palette",
  "bot",
  "shield",
  "zap",
  "workflow",
  "graduation-cap",
] as const;

export type ServiceIcon = (typeof SERVICE_ICONS)[number];

export const DEFAULT_SERVICES = [
  {
    title: "Web development",
    description: "Fast, accessible websites and web apps built with modern frameworks.",
    icon: "globe",
  },
  {
    title: "Mobile apps",
    description: "Cross-platform apps for iOS and Android from a single codebase.",
    icon: "smartphone",
  },
  {
    title: "Custom software",
    description: "Internal tools, dashboards and automations that fit how you work.",
    icon: "workflow",
  },
  {
    title: "Cloud & backend",
    description: "APIs, databases and infrastructure that scale with you.",
    icon: "server",
  },
  {
    title: "UI/UX design",
    description: "Clean interfaces and design systems people enjoy using.",
    icon: "palette",
  },
  {
    title: "AI integration",
    description: "Practical AI features: search, chat and automation on your data.",
    icon: "bot",
  },
] satisfies { title: string; description: string; icon: ServiceIcon }[];
