import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next } from "next/font/google";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { Tour } from "@/components/sections/tour";
import { OfflineWorker } from "@/components/ui/offline-worker";
import { SaveWarning } from "@/components/ui/save-warning";
import { site } from "@/data/site";
import "./globals.css";

const sans = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson", adjustFontFallback: false });
const mono = Atkinson_Hyperlegible_Mono({ subsets: ["latin"], variable: "--font-atkinson-mono", preload: false, adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: Java, Kafka and AWS lessons`, template: `%s | ${site.name}` },
  description: site.description,
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

// Light is the default. Runs before the first paint so a saved dark theme never flashes.
const themeScript = `(function(){var t;try{t=localStorage.getItem("offset-theme")}catch(e){}document.documentElement.dataset.theme=t==="dark"?"dark":"light"})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-30 bg-marker px-4 py-3 font-bold text-[#17212f] focus:not-sr-only focus:absolute focus:px-4 focus:py-3">Skip to content</a>
        <SiteHeader />
        <SaveWarning />
        <main id="main" tabIndex={-1} className="flex-1 outline-none lg:pl-24 print:pl-0!">
          <div className="mx-auto w-full max-w-[84rem] px-4 pt-8 sm:px-6 lg:px-8 print:p-0!">{children}</div>
        </main>
        <SiteFooter />
        <Tour />
        <OfflineWorker />
      </body>
    </html>
  );
}
