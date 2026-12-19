import type { Metadata } from "next";
import Link from "next/link";

import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

// Rendered per request: content comes from the database (cached in Redis) / the session cookie.
export const instant = false;

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <main className="relative flex min-h-svh items-center justify-center bg-[radial-gradient(ellipse_at_top,var(--brand-glow),transparent_60%)] p-5">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex justify-center" aria-label="Back to the website">
          <Logo markClassName="size-11" className="[&>span:last-child]:text-2xl" />
        </Link>
        <div className="rounded-xl border bg-card p-6 shadow-sm sm:p-8">
          <h1 className="mb-1 text-2xl font-bold">Admin sign in</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Manage your website content and messages.
          </p>
          <LoginForm next={next} />
        </div>
      </div>
    </main>
  );
}
