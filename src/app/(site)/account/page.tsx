import type { Metadata } from "next";
import Container from "@mui/material/Container";
import { AccountClient } from "@/components/account/AccountClient";
import { PageHeader } from "@/components/common/PageHeader";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default function AccountPage() {
  return (
    <>
      <PageHeader title="Your account" />
      <Container maxWidth="md">
        <AccountClient />
      </Container>
    </>
  );
}
