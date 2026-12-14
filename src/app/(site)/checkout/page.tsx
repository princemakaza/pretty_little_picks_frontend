import type { Metadata } from "next";
import Container from "@mui/material/Container";
import { PageHeader } from "@/components/common/PageHeader";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Secure checkout"
        title="Almost there!"
        intro="Tell us where to courier your packs, then pay securely with PayFast."
      />
      <Container maxWidth="lg">
        <CheckoutClient />
      </Container>
    </>
  );
}
