import { API_URL } from "@/lib/site";
import type { Metadata } from "next";
import Container from "@mui/material/Container";
import { PageHeader } from "@/components/common/PageHeader";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Checkout"
        title="Almost there!"
        intro={
          API_URL
            ? "Tell us where to courier your packs, then pay securely online or send your order to us on WhatsApp."
            : "Tell us where to courier your packs, then send your order to us on WhatsApp. We’ll reply with payment details."
        }
      />
      <Container maxWidth="lg">
        <CheckoutClient />
      </Container>
    </>
  );
}
