import Chip from "@mui/material/Chip";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/types";

const color: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "var(--mui-palette-action-hover)",
  PAID: "color-mix(in srgb, var(--mui-palette-warning-main) 22%, var(--mui-palette-background-paper))",
  PACKING: "var(--mui-palette-peach-main)",
  SHIPPED: "var(--mui-palette-accent-main)",
  DELIVERED: "color-mix(in srgb, var(--mui-palette-success-main) 22%, var(--mui-palette-background-paper))",
  CANCELLED: "color-mix(in srgb, var(--mui-palette-error-main) 16%, var(--mui-palette-background-paper))",
  REFUNDED: "color-mix(in srgb, var(--mui-palette-error-main) 16%, var(--mui-palette-background-paper))",
};

export function OrderStatusChip({ status }: { status: OrderStatus }) {
  return (
    <Chip
      size="small"
      label={ORDER_STATUS_LABEL[status]}
      sx={{ bgcolor: color[status], color: "text.primary" }}
    />
  );
}
