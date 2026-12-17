export const SITE_NAME = "Pretty Little Picks";
export const SITE_TAGLINE = "Little treats, big smiles";
export const SITE_BRAND_LINE = "Small beginnings. Big possibilities.";
export const SITE_DESCRIPTION =
  "Ready-made pamper packs, supplied wholesale to South African resellers. Order the minimum, we courier anywhere in SA, and you resell and earn.";

export function siteUrl(path = ""): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}

/** Normalise a SA number like "069 576 9233" to wa.me format "27695769233" */
export function toWaNumber(local: string): string {
  const digits = local.replace(/\D/g, "");
  if (digits.startsWith("27")) return digits;
  if (digits.startsWith("0")) return `27${digits.slice(1)}`;
  return digits;
}

export function whatsappLink(number: string, text?: string): string {
  const base = `https://wa.me/${toWaNumber(number)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Address of the backend, or "" to run without one. Set with NEXT_PUBLIC_API_URL at build time. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

/** Where the browser remembers the checkout form */
export const CHECKOUT_DETAILS_KEY = "plp:checkout-details";
