import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Manrope, Noto_Sans_Brahmi } from "next/font/google";
import "./globals.css";
import { brand } from "@/config/brand";
import { contact } from "@/config/contact";
import { AnimationEngine } from "@/components/engine/AnimationEngine";
import { PageTransition } from "@/components/layout/PageTransition";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

/** Inscription capitals for headlines — letters cut in stone. */
const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

/** Brahmi — the script family of the Sigiriya inscriptions, used for decorative carved accents. */
const brahmi = Noto_Sans_Brahmi({
  variable: "--font-brahmi",
  subsets: ["brahmi"],
  weight: "400",
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: `%s — ${brand.name}`,
  },
  description: brand.description,
  applicationName: brand.name,
  openGraph: {
    type: "website",
    siteName: brand.name,
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "The Sigiriya Lion Paw entrance — SIGIRI LABS" }],
    locale: "en_LK",
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
    images: ["/og-image.jpg"],
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: brand.name,
  url: brand.siteUrl,
  logo: `${brand.siteUrl}/brand/wordmark.png`,
  description: brand.description,
  slogan: brand.tagline,
  ...(contact.email ? { email: contact.email } : {}),
  ...(contact.phone ? { telephone: contact.phone.replace(/\s/g, "") } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${cinzel.variable} ${brahmi.variable} ${manrope.variable}`}>
      <body>
        <noscript>
          <style>{`[data-preloader]{display:none!important}.invisible{visibility:visible!important}`}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <AnimationEngine>
          {/* overflow-x: clip on a wrapper (not <body>, whose overflow propagates to the viewport) keeps
              mobile layout viewports exactly device-width while leaving position: sticky intact. */}
          <div className="relative overflow-x-clip">
            <Navigation />
            <main id="main">{children}</main>
            <Footer />
            <PageTransition />
          </div>
        </AnimationEngine>
      </body>
    </html>
  );
}
