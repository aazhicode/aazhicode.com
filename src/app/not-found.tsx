import Link from "next/link";

import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
      <LogoMark className="size-16" />
      <div>
        <p className="font-display text-6xl font-bold text-primary">404</p>
        <h1 className="mt-2 text-2xl font-bold">Lost at sea</h1>
        <p className="mt-2 text-muted-foreground">This page drifted away, or never existed.</p>
      </div>
      <Button asChild>
        <Link href="/">Back to shore</Link>
      </Button>
    </main>
  );
}
