import { z } from "zod";

// Every admin-editable site setting, with safe defaults.
export const settingsSchema = z.object({
  announcement: z.string().max(160),
  announcementEnabled: z.boolean(),

  pressEnabled: z.boolean(),
  pressShow: z.string().max(80),
  pressChannel: z.string().max(80),
  pressDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  pressBlurb: z.string().max(300),

  founderName: z.string().max(40), // first name only, or empty → "our young founder"
  founderPhoto: z.string().max(500), // empty = hide photo
  founderStory: z.string().max(2000),

  whatsappNumber: z.string().min(9).max(20),
  contactEmail: z.union([z.email(), z.literal("")]),
  tiktokHandle: z.string().max(60),
  tiktokUrl: z.union([z.url(), z.literal("")]),
  instagramUrl: z.union([z.url(), z.literal("")]),
  facebookUrl: z.union([z.url(), z.literal("")]),

  deliveryFeeCents: z.number().int().min(0).max(100000),
  freeDeliveryThresholdCents: z.number().int().min(0).max(10000000).nullable(),
  deliveryEstimate: z.string().max(80),

  lowStockThreshold: z.number().int().min(0).max(10000),

  profitBuyCents: z.number().int().min(0),
  profitSellCents: z.number().int().min(0),

  payfastMode: z.enum(["sandbox", "live"]),
});

export type SiteSettings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: SiteSettings = {
  announcement: "✦ Courier delivery anywhere in South Africa · Minimum 6 packs per product ✦",
  announcementEnabled: true,

  pressEnabled: true,
  pressShow: "Our Space",
  pressChannel: "SABC 2",
  pressDate: "2026-12-17",
  pressBlurb:
    "Our young founder sat down with Our Space on SABC 2 to talk about starting small, finding opportunities and building something of her own.",

  founderName: "",
  founderPhoto: "/brand/founder.jpg",
  founderStory:
    "Pretty Little Picks started with one young girl, a blanket on the lawn and a pile of lip balms, wipes and hair ribbons. She saw that people loved small, pretty treats and that other people wanted a way to earn extra income. So she started packing. Today Pretty Little Picks supplies ready-made pamper packs to resellers and new entrepreneurs across South Africa. Our founder is 13, and she's proof that entrepreneurship has no age limit: spot the opportunity, build relationships, create value and inspire others along the way.",

  whatsappNumber: "069 576 9233",
  contactEmail: "",
  tiktokHandle: "@pretty_littlepicks",
  tiktokUrl: "https://www.tiktok.com/@pretty_littlepicks",
  instagramUrl: "",
  facebookUrl: "",

  deliveryFeeCents: 9900,
  freeDeliveryThresholdCents: 150000,
  deliveryEstimate: "2–5 working days after payment",

  lowStockThreshold: 12,

  profitBuyCents: 3000,
  profitSellCents: 5000,

  payfastMode: "sandbox",
};

/** "Watch on 17 Dec" before the air date, "As seen on" from that day on (SA time) */
export function pressLabel(
  dateIso: string,
  now = new Date(),
): { before: boolean; label: string; dateText: string } {
  const todaySA = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(now); // YYYY-MM-DD
  const before = todaySA < dateIso;
  const d = new Date(`${dateIso}T12:00:00+02:00`);
  const dateText = new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    timeZone: "Africa/Johannesburg",
  }).format(d);
  return { before, label: before ? `Watch on ${dateText}` : "As seen on", dateText };
}
