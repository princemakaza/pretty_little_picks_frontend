import type { Metadata } from "next";
import { Suspense } from "react";
import Container from "@mui/material/Container";
import { ProductFromLink } from "@/components/product/LiveProduct";

export const metadata: Metadata = { title: "Pack", robots: { index: false } };

export default function ProductFromLinkPage() {
  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 } }}>
      <Suspense>
        <ProductFromLink />
      </Suspense>
    </Container>
  );
}
