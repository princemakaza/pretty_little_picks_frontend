import { CATEGORIES, PRODUCTS, type ProductData } from "@/data/products";
import { SITE_SETTINGS } from "@/data/settings";
import { effectiveStatus } from "./pricing";
import type { PublicProduct } from "./types";

export function totalStock(p: { stock: number; variants: { stock: number }[] }): number {
  return p.variants.length ? p.variants.reduce((s, v) => s + Math.max(0, v.stock), 0) : Math.max(0, p.stock);
}

export function toPublicProduct(p: ProductData): PublicProduct {
  const stock = totalStock(p);
  return {
    id: p.slug,
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    description: p.description,
    priceCents: p.priceCents,
    moq: p.moq,
    inside: p.inside,
    featured: p.featured,
    category: p.category,
    status: effectiveStatus(p.status, stock, SITE_SETTINGS.lowStockThreshold),
    stock,
    images: p.images.map((img, i) => ({ id: `${p.slug}-${i}`, url: img.url, alt: img.alt || p.name })),
    variants: p.variants.map((v) => ({ ...v, stock: Math.max(0, v.stock) })),
  };
}

/** All products visible to the public (hidden ones excluded), featured first */
export function getPublicProducts(): PublicProduct[] {
  return PRODUCTS.filter((p) => p.status !== "HIDDEN")
    .map((p, i) => ({ p, i }))
    .sort((a, b) => Number(b.p.featured) - Number(a.p.featured) || a.i - b.i)
    .map(({ p }) => toPublicProduct(p));
}

export function getPublicProductBySlug(slug: string): PublicProduct | null {
  const p = PRODUCTS.find((x) => x.slug === slug);
  return p && p.status !== "HIDDEN" ? toPublicProduct(p) : null;
}

export function getProductSeo(slug: string): { title?: string; description?: string } {
  const p = PRODUCTS.find((x) => x.slug === slug);
  return { title: p?.seoTitle, description: p?.seoDescription };
}

export function getCategories() {
  return CATEGORIES;
}

export function coverImage(p: PublicProduct): string {
  return p.images[0]?.url ?? p.variants.find((v) => v.imageUrl)?.imageUrl ?? "/brand/logo.png";
}

/** Products added on the admin page have no pre-built page of their own, so they share /product */
export function productHref(slug: string): string {
  return PRODUCTS.some((p) => p.slug === slug)
    ? `/shop/${slug}`
    : `/product?pack=${encodeURIComponent(slug)}`;
}
