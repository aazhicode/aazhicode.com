import { cn } from "@/lib/utils";

/** The Aazhi Code mark: code brackets holding two ocean waves. */
export function LogoMark({ className, title = "Aazhi Code" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={cn("size-9", className)} role="img" aria-label={title}>
      <rect width="120" height="120" rx="28" fill="var(--brand-mark)" />
      <polyline
        points="38,38 20,60 38,82"
        fill="none"
        stroke="#fff"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="82,38 100,60 82,82"
        fill="none"
        stroke="#fff"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M46 52 q7 -9 14 0 t14 0"
        fill="none"
        stroke="#22D3EE"
        strokeOpacity="0.55"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M44 68 q8 -11 16 0 t16 0"
        fill="none"
        stroke="#22D3EE"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={markClassName} title="" />
      <span className="font-display text-xl leading-none tracking-tight">
        <span className="font-bold">aazhi</span>
        <span className="font-normal text-primary">code</span>
      </span>
    </span>
  );
}
