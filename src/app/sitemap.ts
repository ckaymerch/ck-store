import type { MetadataRoute } from "next";
import { listProducts } from "@/lib/product-service";
import { getSiteUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";

/** Dynamic sitemap for SEO — products + static routes */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const products = await listProducts();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/shop",
    "/packages",
    "/about",
    "/contact",
    "/cart",
    "/categories",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" || path === "/shop" ? "daily" : "weekly",
    priority: path === "" ? 1 : path === "/shop" ? 0.9 : 0.6,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${base}/product/${p.id}`,
    lastModified: new Date(p.updatedAt || p.createdAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
