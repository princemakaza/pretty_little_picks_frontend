import Container from "@mui/material/Container";
import { LinkButton } from "@/components/common/Links";
import Typography from "@mui/material/Typography";
import { LogoMark } from "@/components/common/Logo";

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
      <LogoMark size={110} animated />
      <Typography variant="h2" component="h1" sx={{ mt: 2 }}>
        Oops, this page wandered off
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1.5, mb: 4 }}>
        We couldn&rsquo;t find what you were looking for. Let&rsquo;s get you back to the pretty packs.
      </Typography>
      <LinkButton href="/shop" variant="contained" size="large">
        Browse packs
      </LinkButton>
    </Container>
  );
}
