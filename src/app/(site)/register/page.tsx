import type { Metadata } from "next";
import { Suspense } from "react";
import Container from "@mui/material/Container";
import { AuthForm } from "@/components/auth/AuthForm";
import { PageHeader } from "@/components/common/PageHeader";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Join us"
        title="Create an account"
        intro="Save your cart and keep all your orders in one place."
      />
      <Container maxWidth="xs">
        <Suspense>
          <AuthForm mode="register" />
        </Suspense>
      </Container>
    </>
  );
}
