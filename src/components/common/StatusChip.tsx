import Chip from "@mui/material/Chip";
import { PRODUCT_STATUS_LABEL, type ProductStatus } from "@/lib/types";

const styles: Record<ProductStatus, { bg: string; dot: string }> = {
  IN_STOCK: {
    bg: "color-mix(in srgb, var(--mui-palette-success-main) 14%, var(--mui-palette-background-paper))",
    dot: "var(--mui-palette-success-main)",
  },
  LOW_STOCK: {
    bg: "color-mix(in srgb, var(--mui-palette-warning-main) 16%, var(--mui-palette-background-paper))",
    dot: "var(--mui-palette-warning-main)",
  },
  OUT_OF_STOCK: {
    bg: "color-mix(in srgb, var(--mui-palette-error-main) 12%, var(--mui-palette-background-paper))",
    dot: "var(--mui-palette-error-main)",
  },
  COMING_SOON: { bg: "var(--mui-palette-peach-main)", dot: "var(--mui-palette-secondary-main)" },
  HIDDEN: { bg: "var(--mui-palette-action-hover)", dot: "var(--mui-palette-text-secondary)" },
};

export function StatusChip({ status, size = "small" }: { status: ProductStatus; size?: "small" | "medium" }) {
  const s = styles[status];
  return (
    <Chip
      size={size}
      label={PRODUCT_STATUS_LABEL[status]}
      icon={
        <span
          style={{ width: 8, height: 8, borderRadius: 99, background: s.dot, marginLeft: 10 }}
          aria-hidden
        />
      }
      sx={{ bgcolor: s.bg, color: "text.primary", fontWeight: 800, backdropFilter: "blur(6px)" }}
    />
  );
}
