import type { Metadata } from "next";
import { Suspense } from "react";
import Container from "@mui/material/Container";
import { PageHeader } from "@/components/common/PageHeader";
import { TrackClient } from "@/components/checkout/TrackClient";

export const metadata: Metadata = {
  title: "Track my order",
  description: "Check the status of your Pretty Little Picks order with your order number and email.",
  alternates: { canonical: "/track" },
};

export default function TrackPage() {
  return (
    <>
      <PageHeader
        eyebrow="Orders"
        title="Track my order"
        intro="Enter your order number (e.g. PLP-AB12CD) and the email you ordered with."
      />
      <Container maxWidth="sm">
        <Suspense>
          <TrackClient />
        </Suspense>
      </Container>
    </>
  );
}
