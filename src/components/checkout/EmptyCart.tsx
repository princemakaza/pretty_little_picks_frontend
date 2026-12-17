"use client";
import NextLink from "next/link";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { LogoMark } from "@/components/common/Logo";
import { API_URL } from "@/lib/site";

export function EmptyCart({ onShop }: { onShop?: () => void }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const guest = !!API_URL && !user;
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
        {guest ? "Sign in to see your cart" : "Your cart is feeling a little empty"}
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        {guest
          ? "Your cart is saved to your account, so it's there on every device."
          : "Pick a few pretty packs to get your reseller business started."}
      </Typography>
      {guest && (
        <Button
          component={NextLink}
          href={`/login?next=${encodeURIComponent(pathname)}`}
          variant="contained"
          onClick={onShop}
          sx={{ m: 0.5 }}
        >
          Sign in
        </Button>
      )}
      <Button
        component={NextLink}
        href="/shop"
        variant={guest ? "outlined" : "contained"}
        onClick={onShop}
        sx={{ m: 0.5 }}
      >
        Browse packs
      </Button>
    </Box>
  );
}
