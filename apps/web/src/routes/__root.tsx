import * as React from "react";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { themeInitScript } from "@/lib/theme/preferences";
import { Toaster } from "@/components/ui/sonner";
import appCss from "@/styles.css?url";
import { registerPwa } from "@/lib/pwa";
import { NotFoundPage } from "@/components/layout/NotFoundPage";

/** Social crawlers need absolute image URLs; set VITE_PUBLIC_ORIGIN in prod. */
const publicOrigin = import.meta.env.VITE_PUBLIC_ORIGIN as string | undefined;

function shareImage(path: string) {
  return publicOrigin ? new URL(path, publicOrigin).toString() : path;
}

export const Route = createRootRoute({
  notFoundComponent: NotFoundPage,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, viewport-fit=cover",
      },
      { title: "KameDesk" },
      { name: "application-name", content: "KameDesk" },
      { name: "apple-mobile-web-app-title", content: "KameDesk" },
      { name: "msapplication-config", content: "/browserconfig.xml" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "KameDesk" },
      { property: "og:title", content: "KameDesk" },
      { property: "og:description", content: "Your clinic. Simplified." },
      { property: "og:image", content: shareImage("/og-image.png") },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "KameDesk. Your clinic. Simplified.",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "KameDesk" },
      { name: "twitter:description", content: "Your clinic. Simplified." },
      { name: "twitter:image", content: shareImage("/brand/twitter-card.png") },
      { name: "theme-color", content: "#f3f7fb" },
      {
        name: "theme-color",
        content: "#f3f7fb",
        media: "(prefers-color-scheme: light)",
      },
      {
        name: "theme-color",
        content: "#0f1319",
        media: "(prefers-color-scheme: dark)",
      },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
    ],
    links: [
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      {
        rel: "icon",
        href: "/favicon-32.png",
        type: "image/png",
        sizes: "32x32",
      },
      {
        rel: "icon",
        href: "/favicon-16.png",
        type: "image/png",
        sizes: "16x16",
      },
      {
        rel: "apple-touch-icon",
        href: "/apple-touch-icon.png",
        sizes: "180x180",
      },
      { rel: "mask-icon", href: "/safari-pinned-tab.svg", color: "#4B97DE" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Public+Sans:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap",
      },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  React.useEffect(() => {
    registerPwa();
  }, []);
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* eslint-disable-next-line react/no-danger */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            {children}
            <Toaster />
          </ThemeProvider>
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  );
}
