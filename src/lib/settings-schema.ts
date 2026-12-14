// Shape of the site settings. The values live in src/data/settings.ts.

export type SiteSettings = {
  announcement: string;
  announcementEnabled: boolean;

  pressEnabled: boolean;
  pressShow: string;
  pressChannel: string;
  /** YYYY-MM-DD */
  pressDate: string;
  pressBlurb: string;

  /** First name only, or empty → "our young founder" */
  founderName: string;
  /** Empty = hide photo */
  founderPhoto: string;
  founderStory: string;

  whatsappNumber: string;
  contactEmail: string;
  tiktokHandle: string;
  tiktokUrl: string;
  instagramUrl: string;
  facebookUrl: string;

  deliveryFeeCents: number;
  /** null = never free */
  freeDeliveryThresholdCents: number | null;
  deliveryEstimate: string;

  lowStockThreshold: number;

  profitBuyCents: number;
  profitSellCents: number;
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
