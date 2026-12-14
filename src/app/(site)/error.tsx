"use client";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { LogoMark } from "@/components/common/Logo";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
      <LogoMark size={100} />
      <Typography variant="h2" component="h1" sx={{ mt: 2 }}>
        Something went a little wrong
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1.5, mb: 4 }}>
        Please try again. If it keeps happening, WhatsApp us on 069 576 9233.
      </Typography>
      <Button onClick={reset} variant="contained" size="large">
        Try again
      </Button>
    </Container>
  );
}
