import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { Eyebrow } from "./Decor";
import { Reveal } from "@/components/motion/Reveal";

export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        pt: { xs: 6, md: 9 },
        pb: { xs: 4, md: 6 },
        background:
          "radial-gradient(700px 260px at 50% 0%, color-mix(in srgb, var(--mui-palette-primary-light) 55%, transparent), transparent 70%)",
      }}
    >
      <Container maxWidth="md" sx={{ textAlign: "center" }}>
        <Reveal>
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <Typography variant="h1" component="h1" sx={{ fontSize: "clamp(2.4rem, 4vw + 1rem, 3.75rem)" }}>
            {title}
          </Typography>
          {intro && (
            <Typography color="text.secondary" sx={{ mt: 2, fontSize: 18, maxWidth: 620, mx: "auto" }}>
              {intro}
            </Typography>
          )}
        </Reveal>
      </Container>
    </Box>
  );
}
