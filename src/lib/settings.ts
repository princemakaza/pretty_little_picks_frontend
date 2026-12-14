import { SITE_SETTINGS } from "@/data/settings";
import type { SiteSettings } from "./settings-schema";

export type { SiteSettings };

/** Site settings (static, from src/data/settings.ts) */
export function getSettings(): SiteSettings {
  return SITE_SETTINGS;
}

/** Settings used by client components */
export function publicSettings(s: SiteSettings) {
  return {
    whatsappNumber: s.whatsappNumber,
    deliveryFeeCents: s.deliveryFeeCents,
    freeDeliveryThresholdCents: s.freeDeliveryThresholdCents,
    deliveryEstimate: s.deliveryEstimate,
    tiktokUrl: s.tiktokUrl,
  };
}
export type PublicSettings = ReturnType<typeof publicSettings>;
