import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import { LOCAL, SITE_NAME, SITE_TAGLINE, getSiteUrl } from "@/lib/site-config";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: `Handpicked used merchandise at C & K in ${LOCAL.city}, ${LOCAL.region} — clothing, accessories, vintage finds, and curated packages. Pre-loved treasures, carefully selected.`,
  keywords: [
    "used merchandise",
    "handpicked thrift",
    "vintage clothing",
    "curated bundles",
    "C & K",
    "pre-loved fashion",
    `${LOCAL.city} thrift`,
    `${LOCAL.city} ${LOCAL.region}`,
    ...LOCAL.keywords,
  ],
  openGraph: {
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: `Unique used finds and curated packages from ${LOCAL.city}, ${LOCAL.region}. Quality merch without the full-price tag.`,
    type: "website",
    siteName: SITE_NAME,
    locale: "en_CA",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: `Unique used finds from ${LOCAL.city}, BC.`,
  },
  robots: { index: true, follow: true },
  alternates: { canonical: siteUrl },
  other: {
    "geo.region": "CA-BC",
    "geo.placename": LOCAL.city,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: SITE_NAME,
    description: SITE_TAGLINE,
    url: siteUrl,
    address: {
      "@type": "PostalAddress",
      addressLocality: LOCAL.city,
      addressRegion: LOCAL.region,
      addressCountry: LOCAL.country,
    },
    areaServed: LOCAL.areaServed,
    priceRange: "$$",
  };

  return (
    <html lang="en-CA">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <Providers>
          <Navbar />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
