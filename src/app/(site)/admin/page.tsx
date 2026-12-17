import type { Metadata } from "next";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { AdminClient } from "@/components/admin/AdminClient";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminPage() {
  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 6 } }}>
      <Typography variant="h2" component="h1" sx={{ mb: 2 }}>
        Admin
      </Typography>
      <AdminClient />
    </Container>
  );
}
