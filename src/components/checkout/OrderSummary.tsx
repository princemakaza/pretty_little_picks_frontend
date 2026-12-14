"use client";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import { useAppSelector } from "@/store/hooks";
import { selectSubtotal } from "@/store/slices/cartSlice";
import { deliveryFeeCents } from "@/lib/pricing";
import { formatZAR } from "@/lib/money";
import { useSiteSettings } from "@/components/common/SiteSettingsContext";

export function useTotals() {
  const subtotal = useAppSelector(selectSubtotal);
  const s = useSiteSettings();
  const delivery = deliveryFeeCents(subtotal, {
    flatRateCents: s.deliveryFeeCents,
    freeThresholdCents: s.freeDeliveryThresholdCents,
  });
  return { subtotal, delivery, total: subtotal + delivery, freeThreshold: s.freeDeliveryThresholdCents };
}

export function OrderSummary() {
  const { subtotal, delivery, total, freeThreshold } = useTotals();
  const remaining = freeThreshold ? freeThreshold - subtotal : 0;
  const row = (label: string, value: string, strong = false) => (
    <Box sx={{ display: "flex", justifyContent: "space-between", py: 0.5 }}>
      <Typography sx={{ fontWeight: strong ? 800 : 600 }} color={strong ? "text.primary" : "text.secondary"}>
        {label}
      </Typography>
      <Typography sx={{ fontWeight: strong ? 800 : 700, fontSize: strong ? 20 : undefined }}>
        {value}
      </Typography>
    </Box>
  );
  return (
    <Box>
      {freeThreshold != null && freeThreshold > 0 && subtotal > 0 && (
        <Box sx={{ mb: 2, p: 1.5, borderRadius: 3, bgcolor: "peach.main", color: "peach.contrastText" }}>
          <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>
            {remaining > 0
              ? `Add ${formatZAR(remaining)} more for free delivery ✦`
              : "You've unlocked free delivery! ✦"}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={Math.min(100, (subtotal / freeThreshold) * 100)}
            aria-label="Progress to free delivery"
            sx={{
              height: 8,
              borderRadius: 99,
              bgcolor: "background.paper",
              "& .MuiLinearProgress-bar": { borderRadius: 99 },
            }}
          />
        </Box>
      )}
      {row("Subtotal", formatZAR(subtotal))}
      {row("Courier delivery", delivery ? formatZAR(delivery) : "Free")}
      <Divider sx={{ my: 1 }} />
      {row("Total", formatZAR(total), true)}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        Prices in South African Rand. Final prices and stock are confirmed at checkout.
      </Typography>
    </Box>
  );
}
