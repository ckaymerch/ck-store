/**
 * Auto-generates social captions + local classified listings for each product.
 * No AI API required — rule-based templates Kay can copy or webhook out.
 * Tone: premium thrift, local Kamloops.
 */

import type { MarketingKit, Product } from "./types";
import { LOCAL, productUrl } from "./site-config";
import { formatPrice } from "./utils";

function savingsLine(product: Product): string {
  if (product.compareAtPrice && product.compareAtPrice > product.price) {
    const pct = Math.round(
      ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
    );
    return `Save ~${pct}% vs new (${formatPrice(product.compareAtPrice)} → ${formatPrice(product.price)}).`;
  }
  return `Priced at ${formatPrice(product.price)}.`;
}

function scarcityLine(product: Product): string {
  if (product.stock <= 0) return "Sold out — join the waitlist vibes 👀";
  if (product.stock === 1) return "⚡ Only ONE available — once it's gone, it's gone.";
  if (product.stock <= 2) return `⚡ Only ${product.stock} left — grab it before it's gone.`;
  return `${product.stock} in stock.`;
}

function baseHashtags(product: Product): string[] {
  const core = [
    "#CandK",
    "#HandpickedTreasures",
    "#ThriftFinds",
    "#PreLovedFashion",
    "#Kamloops",
    "#KamloopsBC",
    "#ShopLocalBC",
    "#SustainableStyle",
  ];
  const cat: Record<string, string[]> = {
    Clothing: ["#OOTD", "#ThriftedOutfit", "#SecondhandStyle"],
    Accessories: ["#AccessoryGame", "#JewelryAddict"],
    Vintage: ["#VintageStyle", "#RetroFinds"],
    Collectibles: ["#Collectors", "#VintageFinds"],
    Home: ["#HomeDecor", "#ThriftedHome"],
    Shoes: ["#ShoeGame", "#SneakerStyle"],
    Bags: ["#BagLover", "#EverydayBag"],
  };
  const tags = [
    ...core,
    ...(cat[product.category] || []),
    ...product.tags.slice(0, 4).map((t) => `#${t.replace(/\s+/g, "")}`),
  ];
  return Array.from(new Set(tags)).slice(0, 18);
}

/**
 * Build a full marketing kit for Instagram, TikTok, X, Facebook + local classifieds.
 */
export function generateMarketingKit(product: Product): MarketingKit {
  const url = productUrl(product.id);
  const hashtags = baseHashtags(product);
  const hashBlock = hashtags.join(" ");
  const save = savingsLine(product);
  const scarce = scarcityLine(product);
  const cond = product.condition;
  const sizeBit = product.size ? ` Size: ${product.size}.` : "";

  const captions = {
    instagram: [
      `✨ NEW DROP @ C & K`,
      ``,
      `${product.title}`,
      `${product.description.slice(0, 160)}${product.description.length > 160 ? "…" : ""}`,
      ``,
      `Condition: ${cond}.${sizeBit}`,
      save,
      scarce,
      ``,
      `📍 Shipping from ${LOCAL.city}, ${LOCAL.region} · Shop the link in bio`,
      url,
      ``,
      hashBlock,
    ]
      .filter((l) => l !== undefined)
      .join("\n")
      .replace(/\n{3,}/g, "\n\n"),

    tiktok: [
      `POV: you just found the perfect thrift piece 🔥`,
      `${product.title} — ${cond}${sizeBit}`,
      `${save} ${scarce}`,
      `Kamloops BC · C & K handpicked`,
      `Shop: ${url}`,
      hashBlock,
    ]
      .filter(Boolean)
      .join("\n"),

    x: [
      `🆕 ${product.title} — ${formatPrice(product.price)}`,
      `${cond}${sizeBit} ${scarce}`,
      `Handpicked by C & K`,
      url,
      `#Kamloops #ThriftFinds #CandK`,
    ]
      .filter(Boolean)
      .join("\n"),

    facebook: [
      `New at C & K — Handpicked Treasures 💎`,
      ``,
      `**${product.title}**`,
      product.description,
      ``,
      `Price: ${formatPrice(product.price)}${product.compareAtPrice ? ` (was ${formatPrice(product.compareAtPrice)})` : ""}`,
      `Condition: ${cond}${sizeBit}`,
      scarce,
      ``,
      `Based in ${LOCAL.city}, ${LOCAL.region}. Local pickup / shipping available.`,
      `Shop now: ${url}`,
      ``,
      hashBlock,
    ]
      .filter((l) => l !== "")
      .join("\n"),
  };

  const classifiedTitle = `${product.title} — ${cond} | ${formatPrice(product.price)} | ${LOCAL.city}`;

  const classifiedBody = [
    product.description,
    ``,
    `Condition: ${cond}`,
    sizeBit ? `Size:${sizeBit}` : null,
    `Price: ${formatPrice(product.price)} CAD (firm / OBO — message me)`,
    product.compareAtPrice
      ? `Comparable new: ~${formatPrice(product.compareAtPrice)}`
      : null,
    ``,
    `Hand-inspected by C & K.`,
    ``,
    `Location: ${LOCAL.city}, ${LOCAL.region}`,
    `Pickup or shipping available.`,
    `Also listed on our shop: ${url}`,
    ``,
    `Serious buyers only. Smoke-free storage.`,
  ]
    .filter((l) => l != null)
    .join("\n");

  const classifieds = {
    facebook_marketplace: `${classifiedTitle}\n\n${classifiedBody}\n\n#${LOCAL.city} #ForSale #Thrift`,
    kijiji: `TITLE: ${classifiedTitle}\nCATEGORY: Buy & Sell > Clothing\nLOCATION: ${LOCAL.city}, ${LOCAL.region}\n\n${classifiedBody}`,
    craigslist: `${classifiedTitle}\n\n${classifiedBody}\n\nposting id: C&K-${product.id}\n${LOCAL.city} / ${LOCAL.region}`,
  };

  const lowStockStory =
    product.stock > 0 && product.stock <= 2
      ? `🚨 LAST ${product.stock === 1 ? "ONE" : "FEW"} — ${product.title} almost gone!\n${formatPrice(product.price)} · ${LOCAL.city}\nTap to shop 👉 ${url}\n#LastChance #CandK #Kamloops`
      : undefined;

  return {
    productId: product.id,
    productTitle: product.title,
    productUrl: url,
    captions,
    classifieds,
    hashtags,
    lowStockStory,
    generatedAt: new Date().toISOString(),
  };
}
