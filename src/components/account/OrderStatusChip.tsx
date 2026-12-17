import Chip from "@mui/material/Chip";
import { ORDER_STATUS_COLOR, ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/orders";

/** Normal text colour on a light tint, so it stays readable in light and dark mode */
export function OrderStatusChip({ status }: { status: OrderStatus }) {
  const color = ORDER_STATUS_COLOR[status];
  const tint = color === "default" ? "text-secondary" : `${color}-main`;
  return (
    <Chip
      size="small"
      label={ORDER_STATUS_LABEL[status]}
      sx={{
        color: "text.primary",
        fontWeight: 800,
        bgcolor: `color-mix(in srgb, var(--mui-palette-${tint}) 16%, var(--mui-palette-background-paper))`,
      }}
    />
  );
}
