/**
 * Site-wide config for SEO, local targeting, and share links.
 * Non-coders: change values via env vars when possible.
 */

export const SITE_NAME = "C & K";
export const SITE_TAGLINE = "Handpicked Treasures";

/** Kamloops / BC local SEO defaults */
export const LOCAL = {
  city: "Kamloops",
  region: "BC",
  country: "CA",
  areaServed: ["Kamloops", "Thompson-Nicola", "British Columbia", "Canada"],
  /** Used in meta + schema for local discoverability */
  keywords: [
    "handpicked thrift Kamloops",
    "used clothing Kamloops BC",
    "pre-loved merch Kamloops",
    "vintage finds British Columbia",
    "thrift shop Kamloops",
  ],
};

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export function productUrl(productId: string): string {
  return `${getSiteUrl()}/product/${productId}`;
}

export function shopUrl(query?: string): string {
  const base = `${getSiteUrl()}/shop`;
  return query ? `${base}?${query}` : base;
}
