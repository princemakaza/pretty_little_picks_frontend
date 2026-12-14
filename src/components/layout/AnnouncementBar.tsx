import Box from "@mui/material/Box";

export function AnnouncementBar({ text }: { text: string }) {
  return (
    <Box
      role="note"
      sx={{
        bgcolor: "peach.main",
        color: "peach.contrastText",
        textAlign: "center",
        fontSize: { xs: 12.5, sm: 13.5 },
        fontWeight: 700,
        py: 0.9,
        px: 2,
        letterSpacing: "0.02em",
      }}
    >
      {text}
    </Box>
  );
}
