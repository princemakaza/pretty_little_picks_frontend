"use client";
import { useState } from "react";
import NextLink from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import CloseRounded from "@mui/icons-material/CloseRounded";
import WhatsApp from "@mui/icons-material/WhatsApp";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { closeCart } from "@/store/slices/uiSlice";
import { selectCartLines, selectMoqIssues, selectStockIssues } from "@/store/slices/cartSlice";
import { CartLines, useCartRefresh } from "@/components/checkout/CartLines";
import { OrderSummary, useTotals } from "@/components/checkout/OrderSummary";
import { EmptyCart } from "@/components/checkout/EmptyCart";
import { useSiteSettings } from "@/components/common/SiteSettingsContext";
import { whatsappLink } from "@/lib/site";
import { cartToWhatsAppMessage } from "@/lib/whatsapp-order";

/** Cart drawer: MUI Modal for focus-trap/escape, Framer Motion for the spring slide. */
export function CartDrawer() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((s) => s.ui.cartOpen);
  const lines = useAppSelector(selectCartLines);
  const moqIssues = useAppSelector(selectMoqIssues);
  const stockIssues = useAppSelector(selectStockIssues);
  const totals = useTotals();
  const settings = useSiteSettings();
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  useCartRefresh(open);

  // Modal handles Escape + focus trap; it stays mounted until the exit animation finishes.
  const close = () => dispatch(closeCart());

  const blocked = moqIssues.length > 0 || stockIssues.length > 0;

  return (
    <Modal open={mounted} onClose={close} hideBackdrop aria-labelledby="cart-title" disableScrollLock={false}>
      <Box sx={{ position: "fixed", inset: 0, outline: "none" }}>
        <AnimatePresence onExitComplete={() => setMounted(false)}>
          {open && (
            <motion.div
              key="backdrop"
              onClick={close}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(42, 18, 38, .38)",
                backdropFilter: "blur(3px)",
              }}
            />
          )}
          {open && (
            <motion.aside
              key="panel"
              initial={{ x: "105%" }}
              animate={{ x: 0 }}
              exit={{ x: "105%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32, mass: 0.9 }}
              style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "min(100vw, 440px)" }}
            >
              <Box
                sx={{
                  height: "100%",
                  bgcolor: "background.paper",
                  borderRadius: { xs: 0, sm: "28px 0 0 28px" },
                  boxShadow: "-20px 0 60px -30px rgba(201,58,118,.5)",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", p: 2.5, pb: 1.5 }}>
                  <Typography id="cart-title" variant="h4" component="h2" sx={{ flex: 1 }}>
                    Your cart
                  </Typography>
                  <IconButton aria-label="Close cart" onClick={close}>
                    <CloseRounded />
                  </IconButton>
                </Box>
                <Box sx={{ flex: 1, overflowY: "auto", px: 2.5 }}>
                  {lines.length === 0 ? <EmptyCart onShop={close} /> : <CartLines compact />}
                </Box>
                {lines.length > 0 && (
                  <Box sx={{ p: 2.5, borderTop: 1, borderColor: "border" }}>
                    <OrderSummary />
                    <Stack spacing={1} sx={{ mt: 2 }}>
                      <Button
                        component={NextLink}
                        href="/checkout"
                        variant="contained"
                        size="large"
                        onClick={close}
                        disabled={blocked}
                        fullWidth
                      >
                        Checkout
                      </Button>
                      <Stack direction="row" spacing={1}>
                        <Button
                          component={NextLink}
                          href="/cart"
                          onClick={close}
                          variant="outlined"
                          fullWidth
                        >
                          View cart
                        </Button>
                        <Button
                          href={whatsappLink(
                            settings.whatsappNumber,
                            cartToWhatsAppMessage(lines, {
                              subtotal: totals.subtotal,
                              delivery: totals.delivery,
                            }),
                          )}
                          target="_blank"
                          rel="noopener"
                          variant="outlined"
                          color="secondary"
                          startIcon={<WhatsApp />}
                          fullWidth
                        >
                          Order via WhatsApp
                        </Button>
                      </Stack>
                    </Stack>
                  </Box>
                )}
              </Box>
            </motion.aside>
          )}
        </AnimatePresence>
      </Box>
    </Modal>
  );
}
