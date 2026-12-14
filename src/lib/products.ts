import "server-only";
import { cache } from "react";
import { prisma } from "./prisma";
import { getSettings } from "./settings";
import { effectiveStatus } from "./pricing";
import type { PublicProduct } from "./types";
import type { Prisma } from "@/generated/prisma/client";

const productInclude = {
  images: { orderBy: [{ isCover: "desc" }, { position: "asc" }] },
  variants: { orderBy: { position: "asc" } },
  category: true,
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export function totalStock(p: { stock: number; variants: { stock: number }[] }): number {
  return p.variants.length ? p.variants.reduce((s, v) => s + Math.max(0, v.stock), 0) : Math.max(0, p.stock);
}

export function toPublicProduct(p: ProductWithRelations, lowStockThreshold: number): PublicProduct {
  const stock = totalStock(p);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    description: p.description,
    priceCents: p.priceCents,
    moq: p.moq,
    inside: p.inside,
    featured: p.featured,
    category: p.category ? { name: p.category.name, slug: p.category.slug } : null,
    status: effectiveStatus(p.status, stock, lowStockThreshold),
    stock,
    images: p.images.map((i) => ({ id: i.id, url: i.url, alt: i.alt || p.name })),
    variants: p.variants.map((v) => ({
      id: v.id,
      name: v.name,
      colorHex: v.colorHex,
      imageUrl: v.imageUrl,
      stock: Math.max(0, v.stock),
    })),
  };
}

/** All products visible to the public (hidden/draft excluded) */
export const getPublicProducts = cache(async (): Promise<PublicProduct[]> => {
  const [settings, rows] = await Promise.all([
    getSettings(),
    prisma.product.findMany({
      where: { status: { not: "HIDDEN" } },
      include: productInclude,
      orderBy: [{ featured: "desc" }, { position: "asc" }, { createdAt: "asc" }],
    }),
  ]);
  return rows.map((p) => toPublicProduct(p, settings.lowStockThreshold));
});

export const getPublicProductBySlug = cache(async (slug: string): Promise<PublicProduct | null> => {
  const [settings, p] = await Promise.all([
    getSettings(),
    prisma.product.findUnique({ where: { slug }, include: productInclude }),
  ]);
  if (!p || p.status === "HIDDEN") return null;
  return toPublicProduct(p, settings.lowStockThreshold);
});

export const getCategories = cache(async () => prisma.category.findMany({ orderBy: { position: "asc" } }));

export function coverImage(p: PublicProduct): string {
  return p.images[0]?.url ?? p.variants.find((v) => v.imageUrl)?.imageUrl ?? "/brand/logo.png";
}
