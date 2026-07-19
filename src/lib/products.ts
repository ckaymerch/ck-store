import productsData from "@/data/products.json";
import packagesData from "@/data/packages.json";
import type { Category, Package, Product } from "./types";

// In-memory store — swaps cleanly for Supabase later (see README)
let products: Product[] = [...(productsData as Product[])];
const packages: Package[] = [...(packagesData as Package[])];

export const CATEGORIES: Category[] = [
  "Clothing",
  "Accessories",
  "Vintage",
  "Collectibles",
  "Home",
  "Shoes",
  "Bags",
];

export function getAllProducts(): Product[] {
  return [...products].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getFeaturedProducts(limit = 4): Product[] {
  return products.filter((p) => p.featured && p.stock > 0).slice(0, limit);
}

export function getProductsByCategory(category: Category): Product[] {
  return products.filter((p) => p.category === category);
}

export function filterProducts(opts: {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
}): Product[] {
  let result = getAllProducts();

  if (opts.category && opts.category !== "All") {
    result = result.filter((p) => p.category === opts.category);
  }
  if (opts.search) {
    const q = opts.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.includes(q))
    );
  }
  if (opts.minPrice != null) {
    result = result.filter((p) => p.price >= opts.minPrice!);
  }
  if (opts.maxPrice != null) {
    result = result.filter((p) => p.price <= opts.maxPrice!);
  }
  if (opts.inStockOnly) {
    result = result.filter((p) => p.stock > 0);
  }

  return result;
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.stock > 0 &&
        (p.category === product.category ||
          p.tags.some((t) => product.tags.includes(t)))
    )
    .slice(0, limit);
}

export function getAllPackages(): Package[] {
  return [...packages];
}

export function getPackageById(id: string): Package | undefined {
  return packages.find((p) => p.id === id);
}

export function getFeaturedPackages(): Package[] {
  return packages.filter((p) => p.featured && p.stock > 0);
}

export function getBundleSuggestions(productId: string): Package[] {
  return packages.filter(
    (pkg) => pkg.productIds.includes(productId) && pkg.stock > 0
  );
}

export function createProduct(
  data: Omit<Product, "id" | "createdAt" | "updatedAt">
): Product {
  const now = new Date().toISOString();
  const product: Product = {
    ...data,
    id: `ck-${Date.now().toString(36)}`,
    createdAt: now,
    updatedAt: now,
  };
  products = [product, ...products];
  return product;
}

export function updateProduct(
  id: string,
  data: Partial<Omit<Product, "id" | "createdAt">>
): Product | null {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  products[idx] = {
    ...products[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  return products[idx];
}

export function deleteProduct(id: string): boolean {
  const before = products.length;
  products = products.filter((p) => p.id !== id);
  return products.length < before;
}

export function decrementStock(id: string, qty: number, isPackage = false): boolean {
  if (isPackage) {
    const pkg = packages.find((p) => p.id === id);
    if (!pkg || pkg.stock < qty) return false;
    pkg.stock -= qty;
    return true;
  }
  const product = products.find((p) => p.id === id);
  if (!product || product.stock < qty) return false;
  product.stock -= qty;
  return true;
}

export function getLowStockProducts(threshold = 2): Product[] {
  return products.filter((p) => p.stock > 0 && p.stock <= threshold);
}
