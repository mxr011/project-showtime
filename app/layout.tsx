import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { site, siteUrl } from "@/content/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getAllProjects } from "@/lib/projects";
import { AmbientField } from "@/components/motion/AmbientField";
import { TimelineControl } from "@/components/layout/TimelineControl";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, title: site.title, description: site.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#101010",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Minimal project data for the site index (keeps the client payload small).
  const indexProjects = getAllProjects().map(({ slug, title, client, year, thumbnail, preview }) => ({ slug, title, client, year, thumbnail, preview }));
  return (
    <html lang="en" className={`${archivo.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        {/* Flags JS support before first paint so motion start-states never flash. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body id="top">
        <AmbientField className="-z-10" />
        <a href="#main" className="sr-only-focusable meta top-3 left-3 z-[60] bg-signal px-3 py-2 text-carbon">
          Skip to content
        </a>
        <SiteHeader projects={indexProjects} />
        <main id="main">{children}</main>
        <SiteFooter />
        <TimelineControl />
      </body>
    </html>
  );
}
