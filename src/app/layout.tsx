import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next, Bricolage_Grotesque } from "next/font/google";
import { SectionNav } from "@/components/sections/section-nav";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { Tour } from "@/components/sections/tour";
import { LearnerFlag } from "@/components/ui/learner-flag";
import { OfflineWorker } from "@/components/ui/offline-worker";
import { SaveWarning } from "@/components/ui/save-warning";
import { site } from "@/data/site";
import "./globals.css";

const sans = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson", adjustFontFallback: false });
const mono = Atkinson_Hyperlegible_Mono({ subsets: ["latin"], variable: "--font-atkinson-mono", preload: false, adjustFontFallback: false });
const heading = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
};

/**
 * Runs before the first paint, so that neither a saved dark theme nor the other home page ever flashes.
 * Light is the default. The colour of the phone's browser bar follows the theme.
 */
const themeScript = `(function(){var t;try{t=localStorage.getItem("offset-theme")}catch(e){}var d=document.documentElement,m=document.createElement("meta");d.dataset.theme=t==="dark"?"dark":"light";m.name="theme-color";m.content=t==="dark"?"#151f33":"#ffffff";document.head.appendChild(m);var b=false;try{var p=JSON.parse(localStorage.getItem("offset-progress-v1")||"{}");b=!!((p.read&&p.read.length)||p.path||(p.ratings&&Object.keys(p.ratings).length))}catch(e){}d.dataset.learner=b?"back":"new"})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" data-learner="new" className={`${sans.variable} ${mono.variable} ${heading.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-30 bg-marker px-4 py-3 font-bold text-[#0f1b33] focus:not-sr-only focus:absolute focus:px-4 focus:py-3">Skip to content</a>
        <SiteHeader />
        <LearnerFlag />
        <SaveWarning />
        <main id="main" tabIndex={-1} className="flex-1 overflow-x-clip outline-none lg:pl-24 print:pl-0!">
          <div className="mx-auto w-full max-w-[84rem] px-4 pt-8 sm:px-6 lg:px-8 print:p-0!"><SectionNav />{children}</div>
        </main>
        <SiteFooter />
        <Tour />
        <OfflineWorker />
      </body>
    </html>
  );
}
