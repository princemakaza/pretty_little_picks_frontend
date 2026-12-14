"use client";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import WhatsApp from "@mui/icons-material/WhatsApp";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearCart, selectCartLines, selectMoqIssues, selectStockIssues } from "@/store/slices/cartSlice";
import { CartLines, useCartRefresh } from "./CartLines";
import { OrderSummary, useTotals } from "./OrderSummary";
import { EmptyCart } from "./EmptyCart";
import { useSiteSettings } from "@/components/common/SiteSettingsContext";
import { whatsappLink } from "@/lib/site";
import { cartToWhatsAppMessage } from "@/lib/whatsapp-order";

export function CartPageClient() {
  const dispatch = useAppDispatch();
  const lines = useAppSelector(selectCartLines);
  const hydrated = useAppSelector((s) => s.cart.hydrated);
  const moqIssues = useAppSelector(selectMoqIssues);
  const stockIssues = useAppSelector(selectStockIssues);
  const blocked = moqIssues.length > 0 || stockIssues.length > 0;
  const totals = useTotals();
  const settings = useSiteSettings();
  useCartRefresh(true);

  if (!hydrated) return <div className="plp-shimmer" style={{ height: 300 }} />;
  if (!lines.length) return <EmptyCart />;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1.5fr 1fr" },
        gap: 4,
        alignItems: "start",
      }}
    >
      <Box
        sx={{
          p: { xs: 2.5, md: 3.5 },
          borderRadius: 6,
          border: 1,
          borderColor: "border",
          bgcolor: "background.paper",
        }}
      >
        <CartLines />
        <Box sx={{ display: "flex", justifyContent: "space-between", mt: 2, flexWrap: "wrap", gap: 1 }}>
          <Button component={NextLink} href="/shop" variant="text">
            ← Keep shopping
          </Button>
          <Button color="error" variant="text" onClick={() => dispatch(clearCart())}>
            Empty cart
          </Button>
        </Box>
      </Box>
      <Box
        sx={{
          p: { xs: 2.5, md: 3.5 },
          borderRadius: 6,
          border: 1,
          borderColor: "border",
          bgcolor: "background.paper",
          position: { md: "sticky" },
          top: { md: 100 },
        }}
      >
        <Typography variant="h4" component="h2" sx={{ mb: 2 }}>
          Summary
        </Typography>
        <OrderSummary />
        <Button
          component={NextLink}
          href="/checkout"
          variant="contained"
          size="large"
          fullWidth
          disabled={blocked}
          sx={{ mt: 3 }}
        >
          Checkout securely
        </Button>
        <Button
          href={whatsappLink(
            settings.whatsappNumber,
            cartToWhatsAppMessage(lines, { subtotal: totals.subtotal, delivery: totals.delivery }),
          )}
          target="_blank"
          rel="noopener"
          variant="outlined"
          color="secondary"
          fullWidth
          startIcon={<WhatsApp />}
          sx={{ mt: 1.5 }}
        >
          Order via WhatsApp
        </Button>
      </Box>
    </Box>
  );
}
