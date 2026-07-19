import type { Product } from "@/lib/types";
import { getSiteUrl, LOCAL, SITE_NAME } from "@/lib/site-config";
import { getReviewMeta } from "@/lib/reviews";

/** JSON-LD Product schema for Google rich results */
export default function ProductJsonLd({ product }: { product: Product }) {
  const { rating, count } = getReviewMeta(product.id);
  const url = `${getSiteUrl()}/product/${product.id}`;

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images,
    sku: product.id,
    brand: { "@type": "Brand", name: SITE_NAME },
    category: product.category,
    material: product.tags.join(", "),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "CAD",
      price: product.price,
      priceValidUntil: new Date(
        Date.now() + 1000 * 60 * 60 * 24 * 30
      ).toISOString().slice(0, 10),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/UsedCondition",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
        areaServed: LOCAL.areaServed,
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: rating,
      reviewCount: count,
      bestRating: 5,
      worstRating: 1,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
