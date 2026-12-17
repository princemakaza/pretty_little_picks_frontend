import type { Metadata } from "next";
import { Suspense } from "react";
import { LinkButton } from "@/components/common/Links";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { SuccessCelebration, SuccessMessage } from "@/components/checkout/SuccessCelebration";

export const metadata: Metadata = { title: "Thank you!", robots: { index: false } };

export default function SuccessPage() {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 8, md: 12 }, textAlign: "center" }}>
      <SuccessCelebration />
      <Typography variant="h1" component="h1" sx={{ fontSize: "clamp(2.4rem, 4vw + 1rem, 3.5rem)", mt: 2 }}>
        Thank you!{" "}
        <Box component="em" sx={{ color: "primary.main" }}>
          ✦
        </Box>
      </Typography>
      <Suspense fallback={<Typography sx={{ mt: 2, fontSize: 18 }}>Thank you for your order.</Typography>}>
        <SuccessMessage />
      </Suspense>
      <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", mt: 4, flexWrap: "wrap" }}>
        <LinkButton href="/shop" variant="contained" size="large">
          Keep shopping
        </LinkButton>
        <LinkButton href="/" variant="outlined" size="large">
          Back home
        </LinkButton>
      </Box>
    </Container>
  );
}
