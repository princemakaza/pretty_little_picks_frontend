import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import { ProductGridSkeleton } from "@/components/shop/ProductGridSkeleton";

export default function Loading() {
  return (
    <Container maxWidth="lg" sx={{ pt: 10 }}>
      <Box sx={{ display: "grid", justifyItems: "center", gap: 2, mb: 6 }}>
        <div className="plp-shimmer" style={{ height: 14, width: 120 }} />
        <div className="plp-shimmer" style={{ height: 48, width: "min(80%, 460px)" }} />
      </Box>
      <ProductGridSkeleton />
    </Container>
  );
}
