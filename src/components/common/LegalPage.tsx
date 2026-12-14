import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { PageHeader } from "./PageHeader";

export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: { h: string; p: React.ReactNode[] }[];
}) {
  return (
    <>
      <PageHeader eyebrow="Policies" title={title} intro={`Last updated ${updated}`} />
      <Container maxWidth="md">
        <Box
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 7,
            border: 1,
            borderColor: "border",
            bgcolor: "background.paper",
          }}
        >
          {sections.map((s) => (
            <Box key={s.h} component="section" sx={{ mb: 4, "&:last-of-type": { mb: 0 } }}>
              <Typography variant="h4" component="h2" sx={{ mb: 1.5 }}>
                {s.h}
              </Typography>
              {s.p.map((para, i) => (
                <Typography key={i} color="text.secondary" sx={{ mb: 1.5 }}>
                  {para}
                </Typography>
              ))}
            </Box>
          ))}
        </Box>
      </Container>
    </>
  );
}
