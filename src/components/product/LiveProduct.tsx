"use client";
import { useSearchParams } from "next/navigation";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import { LinkButton } from "@/components/common/Links";
import type { PublicProduct } from "@/lib/types";
import { useGetProductsQuery } from "@/store/api";
import { ProductDetail } from "./ProductDetail";

function NotAvailable() {
  return (
    <>
      <Typography variant="h2" component="h1">
        This pack isn&rsquo;t available right now
      </Typography>
      <LinkButton href="/shop" variant="contained" sx={{ mt: 3 }}>
        See all packs
      </LinkButton>
    </>
  );
}

/** The pre-rendered product, updated with the backend's current price, stock and photos */
export function LiveProduct({ product }: { product: PublicProduct }) {
  const { data } = useGetProductsQuery();
  const current = data ? data.find((p) => p.slug === product.slug) : product;
  return current ? <ProductDetail product={current} /> : <NotAvailable />;
}

/** For products added on the admin page after the site was built: /product?pack=<slug> */
export function ProductFromLink() {
  const slug = useSearchParams().get("pack");
  const { data } = useGetProductsQuery();
  if (!data) return <Skeleton variant="rounded" height={480} sx={{ borderRadius: 6 }} />;
  const product = data.find((p) => p.slug === slug);
  return product ? <ProductDetail key={product.slug} product={product} /> : <NotAvailable />;
}
