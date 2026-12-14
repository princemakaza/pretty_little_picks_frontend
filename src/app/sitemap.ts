import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statics = [
    "",
    "/shop",
    "/resellers",
    "/our-story",
    "/contact",
    "/track",
    "/terms",
    "/privacy",
    "/returns",
    "/delivery",
  ];
  let products: { slug: string; updatedAt: Date }[] = [];
  try {
    products = await prisma.product.findMany({
      where: { status: { not: "HIDDEN" } },
      select: { slug: true, updatedAt: true },
    });
  } catch {
    /* DB unavailable at build: static routes only */
  }
  return [
    ...statics.map((p) => ({
      url: siteUrl(p || "/"),
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1 : 0.7,
    })),
    ...products.map((p) => ({
      url: siteUrl(`/shop/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
