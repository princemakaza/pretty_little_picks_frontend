"use client";
import Button from "@mui/material/Button";
import PrintRounded from "@mui/icons-material/PrintRounded";

export function PrintButton() {
  return (
    <Button
      className="no-print"
      variant="contained"
      startIcon={<PrintRounded />}
      onClick={() => window.print()}
      sx={{ mb: 3 }}
    >
      Print packing slip
    </Button>
  );
}
