"use client";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Typography from "@mui/material/Typography";
import ExpandMoreRounded from "@mui/icons-material/ExpandMoreRounded";

export function Faq({ items }: { items: { q: string; a: React.ReactNode }[] }) {
  return (
    <div>
      {items.map((f, i) => (
        <Accordion
          key={f.q}
          disableGutters
          elevation={0}
          sx={{
            mb: 1.5,
            borderRadius: "20px !important",
            border: 1,
            borderColor: "border",
            bgcolor: "background.paper",
            "&::before": { display: "none" },
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreRounded />}
            aria-controls={`faq-${i}`}
            id={`faq-h-${i}`}
            sx={{ px: 3, py: 0.5 }}
          >
            <Typography sx={{ fontWeight: 800, fontSize: 17 }}>{f.q}</Typography>
          </AccordionSummary>
          <AccordionDetails id={`faq-${i}`} sx={{ px: 3, pb: 3, pt: 0 }}>
            <Typography color="text.secondary" component="div">
              {f.a}
            </Typography>
          </AccordionDetails>
        </Accordion>
      ))}
    </div>
  );
}
