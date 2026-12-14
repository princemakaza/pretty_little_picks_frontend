import type { Metadata } from "next";
import Container from "@mui/material/Container";
import { PageHeader } from "@/components/common/PageHeader";
import { CartPageClient } from "@/components/checkout/CartPageClient";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHeader eyebrow="Cart" title="Your cart" />
      <Container maxWidth="lg">
        <CartPageClient />
      </Container>
    </>
  );
}
