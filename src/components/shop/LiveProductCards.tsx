"use client";
import { StaggerItem } from "@/components/motion/Reveal";
import type { PublicProduct } from "@/lib/types";
import { useGetProductsQuery } from "@/store/api";
import { ProductCard } from "./ProductCard";

/** Up to three cards: the pre-rendered list first, then the backend's current one */
export function LiveProductCards({
  initialProducts,
  excludeId,
  stagger = false,
}: {
  initialProducts: PublicProduct[];
  excludeId?: string;
  stagger?: boolean;
}) {
  const { data } = useGetProductsQuery();
  const all = (data ?? initialProducts).filter((p) => p.id !== excludeId);
  const featured = all.filter((p) => p.featured);
  return (featured.length && !excludeId ? featured : all).slice(0, 3).map((p) =>
    stagger ? (
      <StaggerItem key={p.id}>
        <ProductCard product={p} />
      </StaggerItem>
    ) : (
      <ProductCard key={p.id} product={p} />
    ),
  );
}
