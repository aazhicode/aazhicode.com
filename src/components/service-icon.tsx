import {
  Bot,
  Cloud,
  Code,
  Database,
  Globe,
  GraduationCap,
  Palette,
  Server,
  Shield,
  Smartphone,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  code: Code,
  globe: Globe,
  smartphone: Smartphone,
  server: Server,
  database: Database,
  cloud: Cloud,
  palette: Palette,
  bot: Bot,
  shield: Shield,
  zap: Zap,
  workflow: Workflow,
  "graduation-cap": GraduationCap,
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Code;
  return <Icon className={className} aria-hidden="true" />;
}
