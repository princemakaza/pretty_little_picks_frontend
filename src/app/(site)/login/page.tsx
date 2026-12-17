import type { Metadata } from "next";
import { Suspense } from "react";
import Container from "@mui/material/Container";
import { AuthForm } from "@/components/auth/AuthForm";
import { PageHeader } from "@/components/common/PageHeader";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Welcome back" title="Sign in" intro="Sign in to see your orders." />
      <Container maxWidth="xs">
        <Suspense>
          <AuthForm mode="login" />
        </Suspense>
      </Container>
    </>
  );
}
