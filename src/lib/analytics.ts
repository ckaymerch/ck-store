/**
 * Analytics: client + server events.
 * Stored in-memory on server + localStorage on client.
 * Admin dashboard surfaces insights via /api/analytics.
 */

import type { AnalyticsEvent, AnalyticsEventType } from "./types";

const events: AnalyticsEvent[] = [];
const MAX = 500;

export function trackEvent(
  type: AnalyticsEventType,
  payload?: Record<string, unknown>
) {
  const event: AnalyticsEvent = {
    type,
    payload,
    timestamp: new Date().toISOString(),
  };
  events.push(event);
  if (events.length > MAX) events.splice(0, events.length - MAX);

  if (typeof window !== "undefined") {
    console.info("[C&K Analytics]", event);
    try {
      const stored = JSON.parse(localStorage.getItem("ck-analytics") || "[]");
      stored.push(event);
      localStorage.setItem("ck-analytics", JSON.stringify(stored.slice(-200)));
      // Best-effort server mirror (fire-and-forget)
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, payload }),
        keepalive: true,
      }).catch(() => undefined);
    } catch {
      /* ignore */
    }
  }

  return event;
}

export function getEvents(): AnalyticsEvent[] {
  return [...events];
}

export interface AnalyticsInsights {
  totalEvents: number;
  byType: Record<string, number>;
  topProductsViewed: Array<{ productId: string; count: number }>;
  topAddToCart: Array<{ productId: string; count: number }>;
  purchases: number;
  estimatedRevenue: number;
  lastEvents: AnalyticsEvent[];
}

export function getInsights(): AnalyticsInsights {
  const byType: Record<string, number> = {};
  const views: Record<string, number> = {};
  const carts: Record<string, number> = {};
  let purchases = 0;
  let estimatedRevenue = 0;

  for (const e of events) {
    byType[e.type] = (byType[e.type] || 0) + 1;
    if (e.type === "product_view" && e.payload?.productId) {
      const id = String(e.payload.productId);
      views[id] = (views[id] || 0) + 1;
    }
    if (e.type === "add_to_cart" && e.payload?.productId) {
      const id = String(e.payload.productId);
      carts[id] = (carts[id] || 0) + 1;
    }
    if (e.type === "purchase") {
      purchases += 1;
      estimatedRevenue += Number(e.payload?.subtotal || 0);
    }
  }

  const sortTop = (m: Record<string, number>) =>
    Object.entries(m)
      .map(([productId, count]) => ({ productId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

  return {
    totalEvents: events.length,
    byType,
    topProductsViewed: sortTop(views),
    topAddToCart: sortTop(carts),
    purchases,
    estimatedRevenue,
    lastEvents: events.slice(-30).reverse(),
  };
}
