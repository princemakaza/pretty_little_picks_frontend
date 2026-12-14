import Box from "@mui/material/Box";

export function ProductGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <Box
      aria-busy="true"
      aria-label="Loading packs"
      sx={{
        display: "grid",
        gap: 3,
        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <Box
          key={i}
          sx={{ p: 1.25, borderRadius: 6, border: 1, borderColor: "border", bgcolor: "background.paper" }}
        >
          <div className="plp-shimmer" style={{ aspectRatio: "1 / 1" }} />
          <Box sx={{ p: 1.5 }}>
            <div className="plp-shimmer" style={{ height: 22, width: "70%", marginTop: 8 }} />
            <div className="plp-shimmer" style={{ height: 14, width: "90%", marginTop: 12 }} />
            <div className="plp-shimmer" style={{ height: 14, width: "60%", marginTop: 8 }} />
            <div className="plp-shimmer" style={{ height: 26, width: "40%", marginTop: 18 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}
