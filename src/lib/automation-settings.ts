/**
 * In-memory automation settings + activity log.
 * Survives for the life of the Node process; with Supabase later you can
 * mirror these into a table — structure is already flat/JSON-friendly.
 */

import type {
  AutomationLogEntry,
  AutomationSettings,
  MarketingPlatform,
} from "./types";

const ALL_PLATFORMS: MarketingPlatform[] = [
  "instagram",
  "tiktok",
  "x",
  "facebook",
  "facebook_marketplace",
  "kijiji",
  "craigslist",
  "email_list",
  "owner_notify",
  "low_stock_story",
];

function defaultPlatforms(): Record<MarketingPlatform, boolean> {
  return {
    instagram: true,
    tiktok: true,
    x: true,
    facebook: true,
    facebook_marketplace: true,
    kijiji: true,
    craigslist: true,
    email_list: false,
    owner_notify: true,
    low_stock_story: true,
  };
}

let settings: AutomationSettings = {
  enabled: true,
  autoPost: false, // safe default: generate + log, don't fire webhooks until Kay opts in
  platforms: defaultPlatforms(),
  webhookUrl: process.env.AUTOMATION_WEBHOOK_URL || "",
  webhookUrlSecondary: process.env.AUTOMATION_WEBHOOK_URL_SECONDARY || "",
  ownerEmail: process.env.OWNER_EMAIL || "hello@candk.store",
  lowStockThreshold: 2,
  abandonedCartHours: 2,
  updatedAt: new Date().toISOString(),
};

/** Keep last 100 automation events for the admin dashboard */
const log: AutomationLogEntry[] = [];
const MAX_LOG = 100;

export function getAutomationSettings(): AutomationSettings {
  // Re-read env if still empty (hot reload / late env load)
  if (!settings.webhookUrl && process.env.AUTOMATION_WEBHOOK_URL) {
    settings.webhookUrl = process.env.AUTOMATION_WEBHOOK_URL;
  }
  if (
    !settings.webhookUrlSecondary &&
    process.env.AUTOMATION_WEBHOOK_URL_SECONDARY
  ) {
    settings.webhookUrlSecondary = process.env.AUTOMATION_WEBHOOK_URL_SECONDARY;
  }
  return { ...settings, platforms: { ...settings.platforms } };
}

export function updateAutomationSettings(
  partial: Partial<
    Omit<AutomationSettings, "platforms"> & {
      platforms?: Partial<Record<MarketingPlatform, boolean>>;
    }
  >
): AutomationSettings {
  if (partial.platforms) {
    settings.platforms = { ...settings.platforms, ...partial.platforms };
  }
  const rest = { ...partial };
  delete rest.platforms;
  settings = {
    ...settings,
    ...rest,
    platforms: settings.platforms,
    updatedAt: new Date().toISOString(),
  };
  return getAutomationSettings();
}

export function getEnabledPlatforms(): MarketingPlatform[] {
  const s = getAutomationSettings();
  return ALL_PLATFORMS.filter((p) => s.platforms[p]);
}

export function appendAutomationLog(
  entry: Omit<AutomationLogEntry, "id" | "createdAt">
): AutomationLogEntry {
  const full: AutomationLogEntry = {
    ...entry,
    id: `auto_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  log.unshift(full);
  if (log.length > MAX_LOG) log.length = MAX_LOG;
  return full;
}

export function listAutomationLogs(limit = 50): AutomationLogEntry[] {
  return log.slice(0, limit);
}

export function listMarketingPlatforms(): MarketingPlatform[] {
  return [...ALL_PLATFORMS];
}

/** Human labels for admin UI */
export const PLATFORM_LABELS: Record<MarketingPlatform, string> = {
  instagram: "Instagram captions",
  tiktok: "TikTok captions",
  x: "X (Twitter) posts",
  facebook: "Facebook posts",
  facebook_marketplace: "Facebook Marketplace listing",
  kijiji: "Kijiji listing",
  craigslist: "Craigslist (Kamloops) listing",
  email_list: "Email list / New Arrivals blast",
  owner_notify: "Owner notification (email/log)",
  low_stock_story: "Low-stock story copy",
};
