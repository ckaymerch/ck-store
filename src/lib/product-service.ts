/**
 * Product data layer: Supabase when configured, otherwise in-memory seed.
 * Storefront pages and API routes should prefer these async methods.
 */

import {
  createProduct as memCreate,
  decrementStock as memDecrement,
  deleteProduct as memDelete,
  getAllProducts as memGetAll,
  getProductById as memGetById,
  updateProduct as memUpdate,
} from "./products";
import {
  getSupabaseServer,
  isSupabaseConfigured,
  productToRow,
  rowToProduct,
  type ProductRow,
} from "./supabase";
import type { Product } from "./types";

export function getProductBackend(): "supabase" | "memory" {
  return isSupabaseConfigured() ? "supabase" : "memory";
}

export async function listProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return memGetAll();

  const supabase = getSupabaseServer();
  if (!supabase) return memGetAll();

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[C&K] Supabase listProducts failed, using memory:", error.message);
    return memGetAll();
  }

  if (!data || data.length === 0) {
    // Empty table — fall back to seed so the storefront isn't blank
    return memGetAll();
  }

  return (data as ProductRow[]).map(rowToProduct);
}

export async function getProduct(id: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) return memGetById(id) ?? null;

  const supabase = getSupabaseServer();
  if (!supabase) return memGetById(id) ?? null;

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[C&K] Supabase getProduct failed:", error.message);
    return memGetById(id) ?? null;
  }

  if (!data) return memGetById(id) ?? null;
  return rowToProduct(data as ProductRow);
}

export async function createProductRecord(
  data: Omit<Product, "id" | "createdAt" | "updatedAt">
): Promise<Product> {
  if (!isSupabaseConfigured()) return memCreate(data);

  const supabase = getSupabaseServer();
  if (!supabase) return memCreate(data);

  const now = new Date().toISOString();
  const product: Product = {
    ...data,
    id: `ck-${Date.now().toString(36)}`,
    createdAt: now,
    updatedAt: now,
  };

  const { data: row, error } = await supabase
    .from("products")
    .insert(productToRow(product))
    .select("*")
    .single();

  if (error) {
    console.error("[C&K] Supabase create failed, using memory:", error.message);
    return memCreate(data);
  }

  return rowToProduct(row as ProductRow);
}

export async function updateProductRecord(
  id: string,
  data: Partial<Omit<Product, "id" | "createdAt">>
): Promise<Product | null> {
  if (!isSupabaseConfigured()) return memUpdate(id, data);

  const supabase = getSupabaseServer();
  if (!supabase) return memUpdate(id, data);

  const existing = await getProduct(id);
  if (!existing) return null;

  const merged: Product = {
    ...existing,
    ...data,
    updatedAt: new Date().toISOString(),
  };

  const row = productToRow(merged);
  const updatePayload = {
    title: row.title,
    description: row.description,
    price: row.price,
    compare_at_price: row.compare_at_price,
    category: row.category,
    images: row.images,
    stock: row.stock,
    condition: row.condition,
    tags: row.tags,
    featured: row.featured,
    size: row.size,
    model_wearing: row.model_wearing,
    is_new_arrival: row.is_new_arrival,
    sold_count: row.sold_count,
    updated_at: row.updated_at,
  };

  const { data: updated, error } = await supabase
    .from("products")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    console.error("[C&K] Supabase update failed, using memory:", error.message);
    return memUpdate(id, data);
  }

  memUpdate(id, data);
  return rowToProduct(updated as ProductRow);
}

export async function deleteProductRecord(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return memDelete(id);

  const supabase = getSupabaseServer();
  if (!supabase) return memDelete(id);

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    console.error("[C&K] Supabase delete failed, using memory:", error.message);
    return memDelete(id);
  }

  memDelete(id);
  return true;
}

export async function decrementProductStock(
  id: string,
  qty: number,
  isPackage = false
): Promise<boolean> {
  if (isPackage || !isSupabaseConfigured()) {
    return memDecrement(id, qty, isPackage);
  }

  const supabase = getSupabaseServer();
  if (!supabase) return memDecrement(id, qty, isPackage);

  const product = await getProduct(id);
  if (!product || product.stock < qty) return false;

  const newStock = product.stock - qty;
  const { error } = await supabase
    .from("products")
    .update({ stock: newStock, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("[C&K] Supabase stock update failed:", error.message);
    return memDecrement(id, qty, false);
  }

  memDecrement(id, qty, false);
  return true;
}

export async function listLowStock(threshold = 2): Promise<Product[]> {
  const products = await listProducts();
  return products.filter((p) => p.stock > 0 && p.stock <= threshold);
}

export async function listFeatured(limit = 4): Promise<Product[]> {
  const products = await listProducts();
  return products.filter((p) => p.featured && p.stock > 0).slice(0, limit);
}

/** Newest in-stock items for “New Arrivals” (auto-flagged on create). */
export async function listNewArrivals(limit = 8): Promise<Product[]> {
  const products = await listProducts();
  const flagged = products.filter((p) => p.isNewArrival && p.stock > 0);
  if (flagged.length > 0) return flagged.slice(0, limit);
  // Fallback: most recently created
  return products.filter((p) => p.stock > 0).slice(0, limit);
}
