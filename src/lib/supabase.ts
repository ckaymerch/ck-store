import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Category, Product } from "./types";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

/** Browser / public client (anon key). */
export function getSupabaseBrowser(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

/** Server client — prefers service role for admin writes. */
export function getSupabaseServer(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export type ProductRow = {
  id: string;
  title: string;
  description: string;
  price: number | string;
  compare_at_price: number | string | null;
  category: string;
  images: string[] | null;
  stock: number;
  condition: string;
  tags: string[] | null;
  featured: boolean | null;
  size?: string | null;
  model_wearing?: string | null;
  is_new_arrival?: boolean | null;
  sold_count?: number | null;
  created_at: string;
  updated_at: string;
};

export function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    price: Number(row.price),
    compareAtPrice:
      row.compare_at_price != null ? Number(row.compare_at_price) : undefined,
    category: row.category as Category,
    images: row.images?.length
      ? row.images
      : [
          "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80",
        ],
    stock: Number(row.stock ?? 0),
    condition: (row.condition || "Good") as Product["condition"],
    tags: row.tags || [],
    featured: Boolean(row.featured),
    size: row.size || undefined,
    modelWearing: row.model_wearing || undefined,
    isNewArrival: Boolean(row.is_new_arrival),
    soldCount: row.sold_count != null ? Number(row.sold_count) : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function productToRow(
  product: Omit<Product, "createdAt" | "updatedAt"> & {
    createdAt?: string;
    updatedAt?: string;
  }
) {
  return {
    id: product.id,
    title: product.title,
    description: product.description,
    price: product.price,
    compare_at_price: product.compareAtPrice ?? null,
    category: product.category,
    images: product.images,
    stock: product.stock,
    condition: product.condition,
    tags: product.tags,
    featured: product.featured ?? false,
    size: product.size ?? null,
    model_wearing: product.modelWearing ?? null,
    is_new_arrival: product.isNewArrival ?? false,
    sold_count: product.soldCount ?? 0,
    created_at: product.createdAt,
    updated_at: product.updatedAt,
  };
}
