import type { ProductStatus } from "./types";

export type AdminStatus = Exclude<ProductStatus, "LOW_STOCK">;

/** A product as stored on the backend (GET /admin/products) */
export type AdminProduct = {
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  priceCents: number;
  moq: number;
  inside: string[];
  category: { name: string; slug: string };
  featured: boolean;
  status: AdminStatus;
  stock: number;
  images: { id: string; url: string; alt: string }[];
  variants: { id: string; name: string; colorHex: string; stock: number; imageUrl: string | null }[];
};

export type Admin = { uid: string; email: string | null; name: string | null };

export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-$/, "");
