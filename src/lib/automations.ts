/**
 * Product create/update automation engine.
 *
 * Flow (toggleable in Admin → Marketing & Automations):
 * 1. Generate marketing kit (captions + classifieds)
 * 2. Log preview for Kay
 * 3. If autoPost + webhook URL: POST payload to Zapier/Make/n8n
 * 4. Owner notify + low-stock optional story
 * 5. Flag product as New Arrival (handled at create time)
 *
 * Safe by default: autoPost is OFF so nothing leaves the server until configured.
 */

import type { MarketingKit, MarketingPlatform, Product } from "./types";
import { generateMarketingKit } from "./marketing-copy";
import {
  appendAutomationLog,
  getAutomationSettings,
  getEnabledPlatforms,
} from "./automation-settings";
import { getSiteUrl } from "./site-config";

export interface AutomationRunResult {
  skipped: boolean;
  kit?: MarketingKit;
  webhookOk?: boolean;
  logId?: string;
  message: string;
}

function pickPayloadForPlatforms(
  kit: MarketingKit,
  platforms: MarketingPlatform[]
) {
  const captions: Record<string, string> = {};
  const classifieds: Record<string, string> = {};

  for (const p of platforms) {
    if (p === "instagram") captions.instagram = kit.captions.instagram;
    if (p === "tiktok") captions.tiktok = kit.captions.tiktok;
    if (p === "x") captions.x = kit.captions.x;
    if (p === "facebook") captions.facebook = kit.captions.facebook;
    if (p === "facebook_marketplace")
      classifieds.facebook_marketplace = kit.classifieds.facebook_marketplace;
    if (p === "kijiji") classifieds.kijiji = kit.classifieds.kijiji;
    if (p === "craigslist") classifieds.craigslist = kit.classifieds.craigslist;
  }

  return { captions, classifieds, hashtags: kit.hashtags };
}

async function postWebhook(
  url: string,
  body: Record<string, unknown>
): Promise<boolean> {
  if (!url) return false;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "C&K-Store-Automations/1.0",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.warn(`[C&K Automations] Webhook ${url} → ${res.status}`);
      return false;
    }
    console.info(`[C&K Automations] Webhook OK → ${url}`);
    return true;
  } catch (err) {
    console.error("[C&K Automations] Webhook error", err);
    return false;
  }
}

/**
 * Run after a product is created or updated in admin.
 */
export async function runProductAutomations(
  product: Product,
  trigger: "product_create" | "product_update" | "manual" = "product_create"
): Promise<AutomationRunResult> {
  const settings = getAutomationSettings();

  if (!settings.enabled) {
    const log = appendAutomationLog({
      productId: product.id,
      productTitle: product.title,
      trigger,
      status: "skipped",
      platforms: [],
      message: "Automations master switch is OFF",
    });
    return { skipped: true, logId: log.id, message: log.message };
  }

  const platforms = getEnabledPlatforms().filter(
    (p) => p !== "low_stock_story" // only when low stock
  );
  const kit = generateMarketingKit(product);
  const slice = pickPayloadForPlatforms(kit, platforms);

  // Owner notification (always logged; email is stub unless webhook/Resend later)
  if (settings.platforms.owner_notify) {
    console.info(
      `[C&K Owner Notify] To: ${settings.ownerEmail} | ${trigger} | ${product.title}`
    );
    console.info(
      `[C&K Owner Notify] Preview IG:\n${kit.captions.instagram.slice(0, 280)}…`
    );
    console.info(
      `[C&K Owner Notify] Product: ${kit.productUrl}`
    );
  }

  // Email list / New Arrivals — stub log when enabled
  if (settings.platforms.email_list && trigger === "product_create") {
    console.info(
      `[C&K Email List Stub] New Arrivals: ${product.title} → ${kit.productUrl}`
    );
  }

  // Low stock story copy
  if (
    settings.platforms.low_stock_story &&
    product.stock > 0 &&
    product.stock <= settings.lowStockThreshold &&
    kit.lowStockStory
  ) {
    console.info(`[C&K Low Stock Story]\n${kit.lowStockStory}`);
  }

  let webhookOk: boolean | undefined;
  let status: "generated" | "webhook_sent" | "webhook_failed" | "queued" =
    "generated";

  const webhookBody = {
    event:
      trigger === "product_update" ? "product.updated" : "product.created",
    store: "C & K",
    siteUrl: getSiteUrl(),
    product: {
      id: product.id,
      title: product.title,
      description: product.description,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      category: product.category,
      stock: product.stock,
      condition: product.condition,
      tags: product.tags,
      size: product.size,
      images: product.images,
      url: kit.productUrl,
      featured: product.featured,
      isNewArrival: product.isNewArrival,
    },
    marketing: {
      ...slice,
      lowStockStory: kit.lowStockStory,
      allCaptions: kit.captions,
      allClassifieds: kit.classifieds,
    },
    platforms,
    autoPost: settings.autoPost,
    generatedAt: kit.generatedAt,
  };

  if (settings.autoPost && (settings.webhookUrl || settings.webhookUrlSecondary)) {
    const results: boolean[] = [];
    if (settings.webhookUrl) {
      results.push(await postWebhook(settings.webhookUrl, webhookBody));
    }
    if (settings.webhookUrlSecondary) {
      results.push(await postWebhook(settings.webhookUrlSecondary, webhookBody));
    }
    webhookOk = results.some(Boolean);
    status = webhookOk ? "webhook_sent" : "webhook_failed";
  } else {
    status = "queued"; // ready to post when Kay turns on autoPost + webhook
  }

  const preview = kit.captions.instagram.slice(0, 400);
  const message =
    status === "webhook_sent"
      ? "Marketing kit generated and webhooks fired"
      : status === "webhook_failed"
        ? "Marketing kit generated; webhook failed — check URL"
        : settings.autoPost
          ? "Marketing kit generated (no webhook URL configured)"
          : "Marketing kit generated & queued (auto-post OFF — copy from log or enable webhook)";

  const log = appendAutomationLog({
    productId: product.id,
    productTitle: product.title,
    trigger,
    status,
    platforms,
    preview,
    message: settings.platforms.owner_notify
      ? `${message} · owner notified (${settings.ownerEmail})`
      : message,
  });

  return {
    skipped: false,
    kit,
    webhookOk,
    logId: log.id,
    message: log.message,
  };
}

/**
 * Low-stock-only automation (after stock decrement or edit).
 */
export async function runLowStockAutomation(
  product: Product
): Promise<AutomationRunResult> {
  const settings = getAutomationSettings();
  if (!settings.enabled || !settings.platforms.low_stock_story) {
    return { skipped: true, message: "Low-stock automation off" };
  }
  if (product.stock <= 0 || product.stock > settings.lowStockThreshold) {
    return { skipped: true, message: "Not low stock" };
  }

  const kit = generateMarketingKit(product);
  console.warn(
    `[C&K Low Stock Alert] ${product.title} has only ${product.stock} unit(s)`
  );

  if (settings.autoPost && settings.webhookUrl && kit.lowStockStory) {
    const ok = await postWebhook(settings.webhookUrl, {
      event: "product.low_stock",
      product: {
        id: product.id,
        title: product.title,
        stock: product.stock,
        url: kit.productUrl,
      },
      story: kit.lowStockStory,
    });
    const log = appendAutomationLog({
      productId: product.id,
      productTitle: product.title,
      trigger: "low_stock",
      status: ok ? "webhook_sent" : "webhook_failed",
      platforms: ["low_stock_story", "owner_notify"],
      preview: kit.lowStockStory,
      message: ok
        ? "Low-stock story webhook sent"
        : "Low-stock story generated; webhook failed",
    });
    return { skipped: false, kit, webhookOk: ok, logId: log.id, message: log.message };
  }

  const log = appendAutomationLog({
    productId: product.id,
    productTitle: product.title,
    trigger: "low_stock",
    status: "generated",
    platforms: ["low_stock_story", "owner_notify"],
    preview: kit.lowStockStory,
    message: "Low-stock story ready (auto-post off or no webhook)",
  });
  return { skipped: false, kit, logId: log.id, message: log.message };
}
