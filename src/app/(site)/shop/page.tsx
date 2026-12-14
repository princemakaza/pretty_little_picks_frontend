import type { Metadata } from "next";
import { Suspense } from "react";
import Container from "@mui/material/Container";
import { PageHeader } from "@/components/common/PageHeader";
import { ShopClient } from "@/components/shop/ShopClient";
import { ProductGridSkeleton } from "@/components/shop/ProductGridSkeleton";
import { getCategories, getPublicProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop pamper packs",
  description:
    "Wholesale pamper packs for resellers, from R30 a pack. Minimum 6 packs per product, courier delivery across South Africa.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getPublicProducts(), getCategories()]);
  return (
    <>
      <PageHeader
        eyebrow="Reseller shop"
        title={
          <>
            Pick your <em style={{ color: "var(--mui-palette-primary-main)" }}>pretty</em> packs
          </>
        }
        intro="All prices are per pack. Each product has a minimum order, and you can mix colourways to reach it."
      />
      <Container maxWidth="lg">
        <Suspense fallback={<ProductGridSkeleton />}>
          <ShopClient
            initialProducts={products}
            categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
          />
        </Suspense>
      </Container>
    </>
  );
}
