/**
 * Review stubs for social proof on product + home pages.
 * Replace with real reviews later (or Supabase reviews table).
 */

import type { ReviewStub } from "./types";

export const STORE_REVIEWS: ReviewStub[] = [
  {
    id: "r1",
    author: "Maya R.",
    rating: 5,
    text: "Great thrift finds and honest photos. The pants fit exactly as described — quality was spot on.",
    location: "Kamloops, BC",
  },
  {
    id: "r2",
    author: "Jess T.",
    rating: 5,
    text: "Super fast local pickup and the photos were honest. Already hunting for the next drop.",
    location: "Kamloops, BC",
  },
  {
    id: "r3",
    author: "Aaliyah M.",
    rating: 5,
    text: "Love that everything is handpicked. Felt premium, not like a random thrift pile.",
    location: "BC",
  },
  {
    id: "r4",
    author: "Sam K.",
    rating: 4,
    text: "Great packaging and condition notes. Bundle deal saved me real money.",
    location: "Thompson-Nicola",
  },
];

/** Deterministic “reviews” count for a product id (stable social proof) */
export function getReviewMeta(productId: string): {
  rating: number;
  count: number;
} {
  let hash = 0;
  for (let i = 0; i < productId.length; i++) {
    hash = (hash + productId.charCodeAt(i) * (i + 1)) % 97;
  }
  const count = 3 + (hash % 12); // 3–14
  const rating = 4.6 + (hash % 4) * 0.1; // 4.6–4.9
  return { rating: Math.round(rating * 10) / 10, count };
}

/** Fake “sold today” for urgency — stable per day + product */
export function getSoldToday(productId: string): number {
  const day = new Date().toISOString().slice(0, 10);
  let hash = 0;
  const key = productId + day;
  for (let i = 0; i < key.length; i++) {
    hash = (hash + key.charCodeAt(i) * (i + 3)) % 17;
  }
  // 0–3 for rare thrift (realistic); low stock items show 1+ more often
  return hash % 4;
}
