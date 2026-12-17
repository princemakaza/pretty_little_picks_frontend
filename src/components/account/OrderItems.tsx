import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { formatZAR } from "@/lib/money";
import type { Order } from "@/lib/orders";

export function OrderItems({ order }: { order: Order }) {
  const row = (key: string, label: string, cents: number, strong = false) => (
    <Box key={key} sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: strong ? 800 : 400 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: strong ? 800 : 600, whiteSpace: "nowrap" }}>
        {formatZAR(cents)}
      </Typography>
    </Box>
  );
  return (
    <Box sx={{ display: "grid", gap: 0.5 }}>
      {order.items.map((i) =>
        row(
          `${i.productId}:${i.variantId}`,
          `${i.quantity} × ${i.name}${i.variantName ? ` (${i.variantName})` : ""}`,
          i.totalCents,
        ),
      )}
      {row("delivery", "Delivery", order.deliveryCents)}
      {row("total", "Total", order.totalCents, true)}
    </Box>
  );
}
