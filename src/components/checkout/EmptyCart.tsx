"use client";
import NextLink from "next/link";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { LogoMark } from "@/components/common/Logo";

export function EmptyCart({ onShop }: { onShop?: () => void }) {
  return (
    <Box sx={{ textAlign: "center", py: 6, px: 2 }}>
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{ display: "inline-block" }}
      >
        <LogoMark size={96} />
      </motion.div>
      <Typography variant="h5" component="p" sx={{ mt: 2 }}>
        Your cart is feeling a little empty
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        Pick a few pretty packs to get your reseller business started.
      </Typography>
      <Button component={NextLink} href="/shop" variant="contained" onClick={onShop}>
        Browse packs
      </Button>
    </Box>
  );
}
