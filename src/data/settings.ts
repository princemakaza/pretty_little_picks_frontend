// ─────────────────────────────────────────────────────────────
//  SITE SETTINGS: edit this file to change the announcement bar,
//  WhatsApp number, delivery fee, SABC banner, founder story and socials.
//  Money is in cents (R99.00 → 9900). Save, commit and push to publish.
//
//  Founder privacy: use a first name only (or leave founderName empty to
//  show "our young founder"). Never add a surname, school, suburb or a
//  personal phone number. Set founderPhoto to "" to hide the photo.
// ─────────────────────────────────────────────────────────────
import type { SiteSettings } from "@/lib/settings-schema";

export const SITE_SETTINGS: SiteSettings = {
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
};
