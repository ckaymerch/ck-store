/**
 * Shared types for C & K storefront.
 * Keep fields optional where possible so Kay can add products with minimal input.
 */

export type Category =
  | "Clothing"
  | "Accessories"
  | "Vintage"
  | "Collectibles"
  | "Home"
  | "Shoes"
  | "Bags";

export type ClothingSize =
  | "XS"
  | "S"
  | "M"
  | "L"
  | "XL"
  | "XXL"
  | "1X"
  | "2X"
  | "3X"
  | "One Size";

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  category: Category;
  images: string[];
  stock: number;
  condition: "Like New" | "Excellent" | "Good" | "Fair";
  tags: string[];
  featured?: boolean;
  /** Clothing size when relevant — used for size guide + filters */
  size?: ClothingSize | string;
  /** Optional “model wearing” note shown on PDP */
  modelWearing?: string;
  /** Auto-set true on create; powers New Arrivals */
  isNewArrival?: boolean;
  /** Soft social proof counter (admin-editable or auto-seeded) */
  soldCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Package {
  id: string;
  title: string;
  description: string;
  price: number;
  compareAtPrice: number;
  images: string[];
  productIds: string[];
  featured?: boolean;
  stock: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
  isPackage?: boolean;
}

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type AnalyticsEventType =
  | "page_view"
  | "product_view"
  | "add_to_cart"
  | "checkout_start"
  | "purchase"
  | "filter"
  | "share"
  | "abandoned_cart_nudge"
  | "search";

export interface AnalyticsEvent {
  type: AnalyticsEventType;
  payload?: Record<string, unknown>;
  timestamp: string;
}

/** Platforms we can auto-generate copy + optionally webhook for */
export type MarketingPlatform =
  | "instagram"
  | "tiktok"
  | "x"
  | "facebook"
  | "facebook_marketplace"
  | "kijiji"
  | "craigslist"
  | "email_list"
  | "owner_notify"
  | "low_stock_story";

export interface AutomationSettings {
  /** Master switch for all product-create/update automations */
  enabled: boolean;
  /** When true, fire webhooks; when false, only generate + log previews */
  autoPost: boolean;
  /** Per-platform on/off toggles (Kay can flip these in admin) */
  platforms: Record<MarketingPlatform, boolean>;
  /** Zapier / Make.com / n8n catch-hook URL */
  webhookUrl: string;
  /** Optional secondary webhook (e.g. n8n only) */
  webhookUrlSecondary: string;
  /** Email for owner alerts (console + log when no Resend key) */
  ownerEmail: string;
  /** Low-stock threshold for alerts */
  lowStockThreshold: number;
  /** Abandoned cart: hours before first follow-up (client + server stub) */
  abandonedCartHours: number;
  updatedAt: string;
}

export type AutomationLogStatus =
  | "queued"
  | "generated"
  | "webhook_sent"
  | "webhook_failed"
  | "skipped"
  | "notified";

export interface AutomationLogEntry {
  id: string;
  productId: string;
  productTitle: string;
  trigger: "product_create" | "product_update" | "low_stock" | "manual";
  status: AutomationLogStatus;
  platforms: MarketingPlatform[];
  /** Generated copy preview (first platform sample) */
  preview?: string;
  message: string;
  createdAt: string;
}

/** Full marketing kit generated for one product */
export interface MarketingKit {
  productId: string;
  productTitle: string;
  productUrl: string;
  captions: {
    instagram: string;
    tiktok: string;
    x: string;
    facebook: string;
  };
  classifieds: {
    facebook_marketplace: string;
    kijiji: string;
    craigslist: string;
  };
  hashtags: string[];
  lowStockStory?: string;
  generatedAt: string;
}

export interface ReviewStub {
  id: string;
  author: string;
  rating: number;
  text: string;
  location?: string;
}
