import type { Metadata } from "next";
import { LinkButton } from "@/components/common/Links";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { LogoMark } from "@/components/common/Logo";

export const metadata: Metadata = { title: "Payment cancelled", robots: { index: false } };

export default function CancelledPage() {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 8, md: 12 }, textAlign: "center" }}>
      <LogoMark size={96} />
      <Typography variant="h2" component="h1" sx={{ mt: 2 }}>
        Payment cancelled
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1.5 }}>
        No worries. You haven&rsquo;t been charged and your cart is still saved. You can try again whenever
        you&rsquo;re ready, or order via WhatsApp.
      </Typography>
      <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", mt: 4, flexWrap: "wrap" }}>
        <LinkButton href="/checkout" variant="contained" size="large">
          Try again
        </LinkButton>
        <LinkButton href="/cart" variant="outlined" size="large">
          View cart
        </LinkButton>
      </Box>
    </Container>
  );
}
