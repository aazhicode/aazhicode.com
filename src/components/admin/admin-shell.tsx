"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings2,
  Wrench,
} from "lucide-react";

import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { logout } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";
import { useAdminStore } from "@/store/admin-store";

const NAV = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/settings", label: "Site & contact", Icon: Settings2 },
  { href: "/admin/services", label: "Services", Icon: Wrench },
  { href: "/admin/projects", label: "Projects", Icon: Briefcase },
  { href: "/admin/messages", label: "Messages", Icon: Mail },
];

export function AdminShell({
  user,
  unread,
  children,
}: {
  user: { name: string; email: string };
  unread: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { collapsed, toggleCollapsed, mobileOpen, setMobileOpen, setUnread, unread: liveUnread } =
    useAdminStore();

  // Server is the source of truth for the unread badge
  useEffect(() => setUnread(unread), [unread, setUnread]);
  // Close the mobile drawer on navigation
  useEffect(() => setMobileOpen(false), [pathname, setMobileOpen]);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const sidebar = (
    <div className="flex h-full flex-col gap-2 p-3">
      <Link href="/admin" className="mb-4 flex items-center gap-2.5 px-2 pt-2">
        <LogoMark className="size-8 shrink-0" title="" />
        {!collapsed && (
          <span className="font-display text-lg leading-none">
            <span className="font-bold">aazhi</span>
            <span className="text-primary">code</span>
            <span className="ml-1.5 text-xs font-normal text-muted-foreground">admin</span>
          </span>
        )}
      </Link>

      <nav aria-label="Admin" className="flex-1">
        <ul className="flex flex-col gap-1">
          {NAV.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  isActive(href) && "bg-sidebar-accent text-sidebar-foreground",
                  collapsed && "justify-center px-0",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="flex-1">{label}</span>}
                {href === "/admin/messages" && liveUnread > 0 && (
                  <span
                    className={cn(
                      "rounded-full bg-primary px-1.5 text-xs leading-5 font-semibold text-primary-foreground",
                      collapsed && "sr-only",
                    )}
                  >
                    {liveUnread}
                    <span className="sr-only"> unread</span>
                  </span>
                )}
              </Link>
            </li>
          ))}
          <li>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title={collapsed ? "View website" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground",
                collapsed && "justify-center px-0",
              )}
            >
              <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
              {!collapsed && "View website"}
            </a>
          </li>
        </ul>
      </nav>

      <div className="border-t border-sidebar-border pt-3">
        {!collapsed && (
          <div className="mb-2 px-2">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        )}
        <form action={logout}>
          <Button
            type="submit"
            variant="ghost"
            className={cn("w-full justify-start text-muted-foreground", collapsed && "justify-center")}
            aria-label="Sign out"
          >
            <LogOut />
            {!collapsed && "Sign out"}
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-svh">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-svh shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 lg:block",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-72 border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={toggleCollapsed}
          >
            {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
          </Button>
          <div className="flex-1" />
          <ThemeToggle />
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
