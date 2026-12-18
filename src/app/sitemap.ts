import type { MetadataRoute } from "next";
import { getPublicProducts } from "@/lib/products";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const statics = [
    "",
    "/shop",
    "/resellers",
    "/our-story",
    "/contact",
    "/terms",
    "/privacy",
    "/returns",
    "/delivery",
  ];
  return [
    ...statics.map((p) => ({
      url: siteUrl(p || "/"),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1 : 0.7,
    })),
    ...getPublicProducts().map((p) => ({
      url: siteUrl(`/shop/${p.slug}`),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
