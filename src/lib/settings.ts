import "server-only";
import { cache } from "react";
import { prisma } from "./prisma";
import { DEFAULT_SETTINGS, settingsSchema, type SiteSettings } from "./settings-schema";

/** Load settings (DB values merged over defaults). Deduped per request. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const rows = await prisma.setting.findMany();
    const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    for (const r of rows) if (r.key in DEFAULT_SETTINGS) merged[r.key] = r.value;
    const parsed = settingsSchema.safeParse(merged);
    return parsed.success ? parsed.data : DEFAULT_SETTINGS;
  } catch (err) {
    console.error("[settings] falling back to defaults:", err);
    return DEFAULT_SETTINGS;
  }
});

export async function saveSettings(values: SiteSettings): Promise<void> {
  const data = settingsSchema.parse(values);
  await prisma.$transaction(
    Object.entries(data).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        update: { value: value as never },
        create: { key, value: value as never },
      }),
    ),
  );
}

/** Settings that are safe to send to the browser */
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
