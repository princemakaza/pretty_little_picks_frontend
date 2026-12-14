import Container from "@mui/material/Container";
import Box from "@mui/material/Box";

export default function Loading() {
  return (
    <Container maxWidth="lg" sx={{ pt: 8 }} aria-busy="true" aria-label="Loading">
      <Box sx={{ display: "grid", gap: 2, justifyItems: "center" }}>
        <div className="plp-shimmer" style={{ height: 16, width: 140 }} />
        <div className="plp-shimmer" style={{ height: 56, width: "min(90%, 560px)" }} />
        <div className="plp-shimmer" style={{ height: 18, width: "min(80%, 420px)" }} />
      </Box>
      <Box sx={{ mt: 6 }} className="plp-shimmer" style={{ height: 360 }} />
    </Container>
  );
}
