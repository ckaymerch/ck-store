"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  BarChart3,
  Copy,
  LogOut,
  Megaphone,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Settings2,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import type {
  AutomationLogEntry,
  AutomationSettings,
  Category,
  MarketingKit,
  MarketingPlatform,
  Product,
} from "@/lib/types";
import { CATEGORIES } from "@/lib/products";
import { formatPrice } from "@/lib/utils";
import ImageUpload from "@/components/ImageUpload";

const SESSION_KEY = "ck-admin-session";

const emptyForm = {
  title: "",
  description: "",
  price: "",
  compareAtPrice: "",
  category: "Clothing" as Category,
  images: "",
  stock: "1",
  condition: "Excellent" as Product["condition"],
  tags: "",
  featured: false,
  size: "",
  modelWearing: "",
  isNewArrival: true,
};

type AdminTab = "inventory" | "marketing" | "analytics";

const SIZES = [
  "",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "1X",
  "2X",
  "3X",
  "One Size",
];

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<AdminTab>("inventory");
  const [products, setProducts] = useState<Product[]>([]);
  const [lowStock, setLowStock] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [backend, setBackend] = useState<"memory" | "supabase">("memory");
  const [lastKit, setLastKit] = useState<MarketingKit | null>(null);

  // Marketing / automations state
  const [settings, setSettings] = useState<AutomationSettings | null>(null);
  const [logs, setLogs] = useState<AutomationLogEntry[]>([]);
  const [platforms, setPlatforms] = useState<
    Array<{ id: MarketingPlatform; label: string }>
  >([]);
  const [saveSettingsMsg, setSaveSettingsMsg] = useState("");
  const [insights, setInsights] = useState<{
    totalEvents: number;
    byType: Record<string, number>;
    topProductsViewed: Array<{ productId: string; count: number }>;
    topAddToCart: Array<{ productId: string; count: number }>;
    purchases: number;
    estimatedRevenue: number;
  } | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === "1") {
      setAuthed(true);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    const res = await fetch("/api/products");
    const data = await res.json();
    setProducts(data.products || []);
    setLowStock(data.lowStock || []);
    if (data.backend === "supabase" || data.backend === "memory") {
      setBackend(data.backend);
    }
  }, []);

  const loadAutomations = useCallback(async () => {
    const res = await fetch("/api/automations");
    const data = await res.json();
    setSettings(data.settings);
    setLogs(data.logs || []);
    setPlatforms(data.platforms || []);
  }, []);

  const loadAnalytics = useCallback(async () => {
    const res = await fetch("/api/analytics");
    const data = await res.json();
    setInsights(data.insights || null);
  }, []);

  useEffect(() => {
    if (!authed) return;
    loadProducts();
    loadAutomations();
    loadAnalytics();
  }, [authed, loadProducts, loadAutomations, loadAnalytics]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setLoginError("Incorrect password");
      return;
    }
    sessionStorage.setItem(SESSION_KEY, "1");
    setAuthed(true);
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    setAuthed(false);
  }

  function startEdit(p: Product) {
    setEditingId(p.id);
    setForm({
      title: p.title,
      description: p.description,
      price: String(p.price),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
      category: p.category,
      images: p.images.join(", "),
      stock: String(p.stock),
      condition: p.condition,
      tags: p.tags.join(", "),
      featured: !!p.featured,
      size: p.size || "",
      modelWearing: p.modelWearing || "",
      isNewArrival: p.isNewArrival !== false,
    });
    setTab("inventory");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setLastKit(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const images = form.images
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (images.length === 0) {
      setMessage("Please upload or paste at least one product image.");
      setLoading(false);
      return;
    }

    // Auto-suggest basic tags for clothing when empty
    let tags = form.tags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (tags.length === 0 && form.category === "Clothing") {
      tags = ["handpicked", "pre-loved"];
      if (form.size) tags.push(`size-${form.size.toLowerCase()}`);
    }

    const body = {
      title: form.title,
      description: form.description,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice
        ? Number(form.compareAtPrice)
        : undefined,
      category: form.category,
      images,
      stock: Number(form.stock),
      condition: form.condition,
      tags,
      featured: form.featured,
      size: form.size || undefined,
      modelWearing: form.modelWearing || undefined,
      isNewArrival: form.isNewArrival,
    };

    try {
      const res = await fetch(
        editingId ? `/api/products/${editingId}` : "/api/products",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error("Save failed");

      const autoMsg = data.automation?.message
        ? ` · ${data.automation.message}`
        : "";
      setMessage(
        (editingId ? "Product updated!" : "Product added!") + autoMsg
      );
      if (data.automation?.kit) {
        setLastKit(data.automation.kit);
      }
      resetForm();
      await loadProducts();
      await loadAutomations();
    } catch {
      setMessage("Could not save product. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    await loadProducts();
  }

  async function regenerateMarketing(productId: string) {
    const res = await fetch("/api/automations/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    const data = await res.json();
    if (data.kit) setLastKit(data.kit);
    setMessage(data.message || "Marketing kit regenerated");
    await loadAutomations();
  }

  async function saveAutomationSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaveSettingsMsg("");
    const res = await fetch("/api/automations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (!res.ok) {
      setSaveSettingsMsg("Could not save settings");
      return;
    }
    const data = await res.json();
    setSettings(data.settings);
    setSaveSettingsMsg("Settings saved — no code needed next time ✨");
  }

  function copyText(text: string) {
    void navigator.clipboard.writeText(text);
    setMessage("Copied to clipboard!");
  }

  if (!authed) {
    return (
      <div className="container-ck flex min-h-[60vh] items-center justify-center py-16">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-3xl border border-ck-gray-200 bg-ck-white p-8 shadow-lg"
        >
          <div className="mb-6 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-ck-black text-sm font-black text-ck-teal">
              C&K
            </span>
            <h1 className="mt-4 text-2xl font-black">Owner Dashboard</h1>
            <p className="mt-1 text-sm text-ck-gray-600">
              Sign in to manage merch & automations (for Kay)
            </p>
          </div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">
            Admin password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-ck"
            placeholder="Enter password"
            required
          />
          {loginError && (
            <p className="mt-2 text-sm text-red-600">{loginError}</p>
          )}
          <button type="submit" className="btn-primary mt-4 w-full">
            Sign in
          </button>
          <p className="mt-4 text-center text-xs text-ck-gray-400">
            Default password: <code className="text-ck-purple">ckadmin</code>{" "}
            (change via ADMIN_PASSWORD env)
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="section-white min-h-screen bg-ck-gray-50">
      <div className="border-b border-ck-gray-200 bg-ck-black text-ck-white">
        <div className="container-ck flex flex-wrap items-center justify-between gap-4 py-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-ck-teal">
              Admin
            </p>
            <h1 className="text-3xl font-black">Merch Dashboard</h1>
            <p className="mt-1 text-sm text-ck-gray-400">
              Add products once — marketing kit + webhooks handle the rest
            </p>
            <p className="mt-2 inline-flex items-center rounded-full bg-ck-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-ck-teal">
              Storage:{" "}
              {backend === "supabase" ? "Supabase (persistent)" : "Local memory"}
            </p>
          </div>
          <button type="button" onClick={logout} className="btn-ghost-light text-xs">
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>

        {/* Tabs */}
        <div className="container-ck flex flex-wrap gap-2 pb-4">
          {(
            [
              { id: "inventory" as const, label: "Inventory", icon: Package },
              {
                id: "marketing" as const,
                label: "Marketing & Automations",
                icon: Megaphone,
              },
              { id: "analytics" as const, label: "Analytics", icon: BarChart3 },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide transition ${
                tab === id
                  ? "bg-ck-teal text-ck-black"
                  : "bg-ck-white/10 text-ck-white hover:bg-ck-white/20"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="container-ck py-8">
        {/* Stats always visible */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-ck-gray-200 bg-ck-white p-5">
            <div className="flex items-center gap-2 text-ck-gray-400">
              <Package className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wide">
                Products
              </span>
            </div>
            <p className="mt-2 text-3xl font-black">{products.length}</p>
          </div>
          <div className="rounded-2xl border border-ck-gray-200 bg-ck-white p-5">
            <div className="flex items-center gap-2 text-ck-gray-400">
              <BarChart3 className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wide">
                In stock
              </span>
            </div>
            <p className="mt-2 text-3xl font-black">
              {products.filter((p) => p.stock > 0).length}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-center gap-2 text-amber-700">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wide">
                Low stock
              </span>
            </div>
            <p className="mt-2 text-3xl font-black text-amber-900">
              {lowStock.length}
            </p>
          </div>
        </div>

        {lowStock.length > 0 && (
          <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-bold text-amber-900">
              Low-stock alerts (≤2 units) — stories auto-generate when enabled
            </p>
            <ul className="mt-2 space-y-1 text-sm text-amber-800">
              {lowStock.map((p) => (
                <li key={p.id}>
                  {p.title} — {p.stock} left
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ═══════════ INVENTORY ═══════════ */}
        {tab === "inventory" && (
          <>
            <form
              onSubmit={handleSave}
              className="mb-10 rounded-3xl border border-ck-gray-200 bg-ck-white p-6 lg:p-8"
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h2 className="flex items-center gap-2 text-xl font-black">
                  {editingId ? (
                    <>
                      <Pencil className="h-5 w-5 text-ck-purple" /> Edit product
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5 text-ck-teal" /> Add new merch
                    </>
                  )}
                </h2>
                <p className="flex items-center gap-1 text-xs text-ck-gray-400">
                  <Sparkles className="h-3.5 w-3.5 text-ck-teal" />
                  Saves → auto captions, classifieds, New Arrivals
                </p>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-sm underline"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">
                    Title *
                  </label>
                  <input
                    required
                    className="input-ck"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Vintage Denim Jacket"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">
                    Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    className="input-ck"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Condition, fit, fabric, and vibe…"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Price ($) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-ck"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Compare-at price ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-ck"
                    value={form.compareAtPrice}
                    onChange={(e) =>
                      setForm({ ...form, compareAtPrice: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Category
                  </label>
                  <select
                    className="input-ck"
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as Category,
                      })
                    }
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Condition
                  </label>
                  <select
                    className="input-ck"
                    value={form.condition}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        condition: e.target.value as Product["condition"],
                      })
                    }
                  >
                    {["Like New", "Excellent", "Good", "Fair"].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Stock
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    className="input-ck"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Size (clothing/shoes)
                  </label>
                  <select
                    className="input-ck"
                    value={form.size}
                    onChange={(e) =>
                      setForm({ ...form, size: e.target.value })
                    }
                  >
                    {SIZES.map((s) => (
                      <option key={s || "none"} value={s}>
                        {s || "— optional —"}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap items-end gap-4 pb-3 sm:col-span-2">
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) =>
                        setForm({ ...form, featured: e.target.checked })
                      }
                      className="h-4 w-4 accent-ck-teal"
                    />
                    Feature on homepage
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={form.isNewArrival}
                      onChange={(e) =>
                        setForm({ ...form, isNewArrival: e.target.checked })
                      }
                      className="h-4 w-4 accent-ck-purple"
                    />
                    New Arrivals section
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">
                    Model wearing / fit note
                  </label>
                  <input
                    className="input-ck"
                    value={form.modelWearing}
                    onChange={(e) =>
                      setForm({ ...form, modelWearing: e.target.value })
                    }
                    placeholder="e.g. Model is 5'6&quot;, usually wears L"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">
                    Product photos *
                  </label>
                  <ImageUpload
                    value={form.images}
                    onChange={(images) => setForm({ ...form, images })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">
                    Tags (comma-separated)
                  </label>
                  <input
                    className="input-ck"
                    value={form.tags}
                    onChange={(e) =>
                      setForm({ ...form, tags: e.target.value })
                    }
                    placeholder="denim, vintage, jacket"
                  />
                </div>
              </div>

              {message && (
                <p className="mt-4 text-sm font-semibold text-ck-purple">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary mt-6"
              >
                {loading
                  ? "Saving + generating marketing…"
                  : editingId
                    ? "Update product"
                    : "Add product"}
              </button>
            </form>

            {/* Last marketing kit preview after save */}
            {lastKit && (
              <div className="mb-10 rounded-3xl border border-ck-teal/30 bg-ck-teal/5 p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-lg font-black">
                    <Zap className="h-5 w-5 text-ck-teal" />
                    Marketing kit — {lastKit.productTitle}
                  </h3>
                  <button
                    type="button"
                    className="text-xs font-semibold underline"
                    onClick={() => setLastKit(null)}
                  >
                    Dismiss
                  </button>
                </div>
                <div className="grid gap-4 lg:grid-cols-2">
                  {(
                    [
                      ["Instagram", lastKit.captions.instagram],
                      ["TikTok", lastKit.captions.tiktok],
                      ["X", lastKit.captions.x],
                      ["Facebook", lastKit.captions.facebook],
                      [
                        "FB Marketplace",
                        lastKit.classifieds.facebook_marketplace,
                      ],
                      ["Kijiji", lastKit.classifieds.kijiji],
                      ["Craigslist", lastKit.classifieds.craigslist],
                    ] as const
                  ).map(([label, text]) => (
                    <div
                      key={label}
                      className="rounded-xl border border-ck-gray-200 bg-ck-white p-3"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wide">
                          {label}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(text)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-ck-purple"
                        >
                          <Copy className="h-3 w-3" /> Copy
                        </button>
                      </div>
                      <pre className="max-h-40 overflow-auto whitespace-pre-wrap text-[11px] text-ck-gray-600">
                        {text}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <h2 className="mb-4 text-xl font-black">Inventory</h2>
            <div className="overflow-x-auto rounded-2xl border border-ck-gray-200 bg-ck-white">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-ck-gray-200 bg-ck-gray-50 text-xs uppercase tracking-wide text-ck-gray-400">
                  <tr>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b border-ck-gray-100">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-ck-gray-100">
                            <Image
                              src={p.images[0]}
                              alt={p.title}
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          </div>
                          <div>
                            <p className="font-semibold">{p.title}</p>
                            <p className="text-xs text-ck-gray-400">
                              {p.id}
                              {p.isNewArrival ? " · New" : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{p.category}</td>
                      <td className="px-4 py-3 font-semibold">
                        {formatPrice(p.price)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            p.stock <= 2
                              ? "font-bold text-amber-600"
                              : "text-ck-black"
                          }
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(p)}
                            className="rounded-full border px-3 py-1 text-xs font-semibold hover:bg-ck-gray-100"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => regenerateMarketing(p.id)}
                            className="rounded-full border border-ck-teal/40 px-3 py-1 text-xs font-semibold text-ck-black hover:bg-ck-teal/10"
                            title="Regenerate captions & listings"
                          >
                            <RefreshCw className="inline h-3 w-3" /> Promo
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id)}
                            className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="inline h-3 w-3" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ═══════════ MARKETING & AUTOMATIONS ═══════════ */}
        {tab === "marketing" && settings && (
          <div className="space-y-8">
            <form
              onSubmit={saveAutomationSettings}
              className="rounded-3xl border border-ck-gray-200 bg-ck-white p-6 lg:p-8"
            >
              <h2 className="mb-2 flex items-center gap-2 text-xl font-black">
                <Settings2 className="h-5 w-5 text-ck-purple" />
                Automation toggles
              </h2>
              <p className="mb-6 text-sm text-ck-gray-600">
                Flip switches only — no coding. When a product is added/edited,
                we generate social captions + local classified listings, then
                optionally POST to Zapier / Make.com / n8n.
              </p>

              <div className="mb-6 flex flex-wrap gap-6">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={settings.enabled}
                    onChange={(e) =>
                      setSettings({ ...settings, enabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-ck-teal"
                  />
                  Master: automations ON
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={settings.autoPost}
                    onChange={(e) =>
                      setSettings({ ...settings, autoPost: e.target.checked })
                    }
                    className="h-4 w-4 accent-ck-purple"
                  />
                  Auto-post via webhook (off = queue only)
                </label>
              </div>

              <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {platforms.map(({ id, label }) => (
                  <label
                    key={id}
                    className="flex cursor-pointer items-start gap-2 rounded-xl border border-ck-gray-100 bg-ck-gray-50 p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={!!settings.platforms[id]}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          platforms: {
                            ...settings.platforms,
                            [id]: e.target.checked,
                          },
                        })
                      }
                      className="mt-0.5 h-4 w-4 accent-ck-teal"
                    />
                    <span className="font-medium">{label}</span>
                  </label>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">
                    Primary webhook URL (Zapier / Make / n8n)
                  </label>
                  <input
                    className="input-ck font-mono text-xs"
                    value={settings.webhookUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, webhookUrl: e.target.value })
                    }
                    placeholder="https://hooks.zapier.com/hooks/catch/..."
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">
                    Secondary webhook (optional)
                  </label>
                  <input
                    className="input-ck font-mono text-xs"
                    value={settings.webhookUrlSecondary}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        webhookUrlSecondary: e.target.value,
                      })
                    }
                    placeholder="https://hook.us1.make.com/..."
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Owner email (alerts)
                  </label>
                  <input
                    type="email"
                    className="input-ck"
                    value={settings.ownerEmail}
                    onChange={(e) =>
                      setSettings({ ...settings, ownerEmail: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Low-stock threshold
                  </label>
                  <input
                    type="number"
                    min={1}
                    className="input-ck"
                    value={settings.lowStockThreshold}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        lowStockThreshold: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              {saveSettingsMsg && (
                <p className="mt-4 text-sm font-semibold text-ck-teal">
                  {saveSettingsMsg}
                </p>
              )}

              <button type="submit" className="btn-purple mt-6">
                Save automation settings
              </button>
            </form>

            <div className="rounded-3xl border border-ck-gray-200 bg-ck-white p-6">
              <h3 className="mb-4 text-lg font-black">Activity log</h3>
              {logs.length === 0 ? (
                <p className="text-sm text-ck-gray-400">
                  No automation runs yet. Add a product to generate your first
                  kit.
                </p>
              ) : (
                <ul className="max-h-96 space-y-3 overflow-y-auto">
                  {logs.map((log) => (
                    <li
                      key={log.id}
                      className="rounded-xl border border-ck-gray-100 bg-ck-gray-50 p-3 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">{log.productTitle}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wide text-ck-purple">
                          {log.status} · {log.trigger}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ck-gray-600">
                        {log.message}
                      </p>
                      {log.preview && (
                        <pre className="mt-2 max-h-24 overflow-auto whitespace-pre-wrap text-[10px] text-ck-gray-400">
                          {log.preview}
                        </pre>
                      )}
                      <p className="mt-1 text-[10px] text-ck-gray-400">
                        {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-3xl border border-dashed border-ck-gray-300 bg-ck-white p-6 text-sm text-ck-gray-600">
              <h3 className="mb-2 font-black text-ck-black">
                Zapier / Make.com setup (2 minutes)
              </h3>
              <ol className="list-decimal space-y-1 pl-5">
                <li>Create a Zap / Scenario with a Catch Hook webhook</li>
                <li>Paste the URL above and turn Auto-post ON</li>
                <li>
                  Map fields: <code>marketing.captions.instagram</code>,{" "}
                  <code>marketing.classifieds.kijiji</code>,{" "}
                  <code>product.url</code>, <code>product.images</code>
                </li>
                <li>
                  Connect Instagram Graph, Facebook Pages, or email/SMS steps
                </li>
              </ol>
              <p className="mt-3 text-xs">
                Full JSON example lives in the README under “Webhook templates”.
              </p>
            </div>
          </div>
        )}

        {/* ═══════════ ANALYTICS ═══════════ */}
        {tab === "analytics" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black">Store insights</h2>
              <button
                type="button"
                onClick={() => loadAnalytics()}
                className="btn-secondary text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </button>
            </div>
            {!insights ? (
              <p className="text-sm text-ck-gray-400">
                No events yet. Browse the shop to generate data.
              </p>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Stat
                    label="Events"
                    value={String(insights.totalEvents)}
                  />
                  <Stat
                    label="Purchases"
                    value={String(insights.purchases)}
                  />
                  <Stat
                    label="Est. revenue"
                    value={formatPrice(insights.estimatedRevenue)}
                  />
                  <Stat
                    label="Add to cart"
                    value={String(insights.byType.add_to_cart || 0)}
                  />
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-ck-gray-200 bg-ck-white p-5">
                    <h3 className="mb-3 font-bold">Top viewed</h3>
                    <ul className="space-y-2 text-sm">
                      {insights.topProductsViewed.length === 0 && (
                        <li className="text-ck-gray-400">No views yet</li>
                      )}
                      {insights.topProductsViewed.map((r) => (
                        <li
                          key={r.productId}
                          className="flex justify-between gap-2"
                        >
                          <span className="truncate font-mono text-xs">
                            {r.productId}
                          </span>
                          <span className="font-bold">{r.count}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-ck-gray-200 bg-ck-white p-5">
                    <h3 className="mb-3 font-bold">Top add-to-cart</h3>
                    <ul className="space-y-2 text-sm">
                      {insights.topAddToCart.length === 0 && (
                        <li className="text-ck-gray-400">No carts yet</li>
                      )}
                      {insights.topAddToCart.map((r) => (
                        <li
                          key={r.productId}
                          className="flex justify-between gap-2"
                        >
                          <span className="truncate font-mono text-xs">
                            {r.productId}
                          </span>
                          <span className="font-bold">{r.count}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="rounded-2xl border border-ck-gray-200 bg-ck-white p-5">
                  <h3 className="mb-3 font-bold">Events by type</h3>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(insights.byType).map(([type, n]) => (
                      <span
                        key={type}
                        className="rounded-full bg-ck-gray-100 px-3 py-1 text-xs font-semibold"
                      >
                        {type}: {n}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ck-gray-200 bg-ck-white p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-ck-gray-400">
        {label}
      </p>
      <p className="mt-2 text-2xl font-black">{value}</p>
    </div>
  );
}
