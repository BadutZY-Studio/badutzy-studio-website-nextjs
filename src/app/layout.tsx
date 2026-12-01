import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./site.css";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { SiteNav } from "@/components/site/nav";
import { Preloader } from "@/components/site/preloader";
import { CustomCursor } from "@/components/site/cursor";
import { SITE_URL, seo } from "@/data/seo";
import { studio } from "@/data/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: seo.title, template: seo.titleTemplate },
  description: seo.description,
  applicationName: studio.name,
  keywords: [...seo.keywords],
  authors: [{ name: "BadutZY", url: SITE_URL }],
  creator: "BadutZY",
  publisher: studio.name,
  category: "games",
  referrer: "origin-when-cross-origin",
  formatDetection: { email: false, address: false, telephone: false },

  // One canonical URL per page, and a pointer to the machine-readable summary for AI crawlers.
  alternates: {
    canonical: "/",
    types: { "text/plain": [{ url: "/llms.txt", title: "llms.txt" }] },
  },

  // Allow full-size image previews and unrestricted snippets, which AI Overviews and rich results use.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  verification: { google: "DkvuqwOT9r3hwDnjxnd1HxXGQ40u_I9JrWYAXUSiYUQ" },

  openGraph: {
    type: "website",
    url: "/",
    siteName: studio.name,
    locale: seo.locale,
    title: seo.title,
    description: seo.description,
    images: [seo.images.og, seo.images.square],
  },
  twitter: {
    card: "summary_large_image",
    site: seo.twitterHandle,
    creator: seo.twitterHandle,
    title: seo.title,
    description: seo.description,
    images: [{ url: seo.images.og.url, alt: seo.images.og.alt }],
  },

  icons: {
    icon: [
      { url: "/badutzy-logo.png", sizes: "64x64", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: seo.themeColor,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={seo.language} className="dark" suppressHydrationWarning>
      <head>
        {/* Runs before first paint: marks JS as available (reveal states depend on it) and skips the intro for returning visitors. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');try{if(sessionStorage.getItem('bzy-intro')==='1')document.documentElement.dataset.intro='skip'}catch(e){}",
          }}
        />
      </head>
      {/* suppressHydrationWarning: browser extensions inject attributes into <body> before React hydrates. */}
      <body suppressHydrationWarning>
        <noscript>
          <style>{".preloader{display:none!important}"}</style>
        </noscript>
        <SmoothScroll>
          <Preloader />
          <CustomCursor />
          <SiteNav />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
