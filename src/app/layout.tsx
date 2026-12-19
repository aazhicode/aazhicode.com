import type { Metadata, Viewport } from "next";

import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";

import { Providers } from "@/components/providers";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aazhi Code: Where ideas run deep",
    template: "%s · Aazhi Code",
  },
  description:
    "Aazhi Code is a software studio from Sri Lanka building websites, apps and tools with depth and care.",
  openGraph: {
    title: "Aazhi Code",
    description: "Where ideas run deep.",
    siteName: "Aazhi Code",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f8fa" },
    { media: "(prefers-color-scheme: dark)", color: "#07162b" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
