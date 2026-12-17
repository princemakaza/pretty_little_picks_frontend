"use client";
import { useState } from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import MenuRounded from "@mui/icons-material/MenuRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import PersonOutlineRounded from "@mui/icons-material/PersonOutlineRounded";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import { Wordmark } from "@/components/common/Logo";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "@/components/auth/AuthProvider";
import { API_URL } from "@/lib/site";
import { useAppDispatch, useAppSelector, useCartReady } from "@/store/hooks";
import { selectCartCount } from "@/store/slices/cartSlice";
import { openCart } from "@/store/slices/uiSlice";
import { CART_ICON_ID } from "@/components/motion/FlyToCart";

export const NAV = [
  { href: "/shop", label: "Shop packs" },
  { href: "/resellers", label: "Become a reseller" },
  { href: "/our-story", label: "Our story" },
  { href: "/contact", label: "Contact" },
];

function CartButton() {
  const dispatch = useAppDispatch();
  const count = useAppSelector(selectCartCount);
  const hydrated = useCartReady();
  const bump = useAppSelector((s) => s.ui.cartBump);
  return (
    <IconButton
      id={CART_ICON_ID}
      aria-label={`Open cart${hydrated && count ? `, ${count} packs` : ""}`}
      onClick={() => dispatch(openCart())}
      sx={{ color: "text.primary", position: "relative" }}
    >
      <motion.span
        key={bump}
        initial={bump ? { scale: 1 } : false}
        animate={{ scale: [1, 1.35, 0.9, 1.1, 1], rotate: [0, -10, 8, -4, 0] }}
        transition={{ duration: 0.6 }}
        style={{ display: "inline-flex" }}
      >
        <ShoppingBagOutlined />
      </motion.span>
      {hydrated && count > 0 && (
        <motion.span
          key={`b-${bump}`}
          initial={{ scale: 0.4 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 600, damping: 12 }}
          style={{
            position: "absolute",
            top: 2,
            right: 0,
            minWidth: 20,
            height: 20,
            padding: "0 5px",
            borderRadius: 99,
            background: "var(--mui-palette-primary-main)",
            color: "var(--mui-palette-primary-contrastText)",
            fontSize: 11,
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {count > 99 ? "99+" : count}
        </motion.span>
      )}
    </IconButton>
  );
}

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { ready, user } = useAuth();
  const onAuthPage = pathname === "/login" || pathname === "/register";
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 1100,
        backdropFilter: "saturate(160%) blur(14px)",
        WebkitBackdropFilter: "saturate(160%) blur(14px)",
        bgcolor: "color-mix(in srgb, var(--mui-palette-background-default) 78%, transparent)",
        borderBottom: 1,
        borderColor: "border",
      }}
    >
      <Container
        maxWidth="lg"
        sx={{ display: "flex", alignItems: "center", height: { xs: 64, md: 76 }, gap: { xs: 0, sm: 1 } }}
      >
        <Box
          component={NextLink}
          href="/"
          aria-label="Pretty Little Picks home"
          sx={{ textDecoration: "none", mr: "auto", whiteSpace: "nowrap", flexShrink: 0 }}
        >
          <Wordmark />
        </Box>

        <Box component="nav" aria-label="Main" sx={{ display: { xs: "none", md: "flex" }, gap: 0.5, mr: 1 }}>
          {NAV.map((n) => (
            <Button
              key={n.href}
              component={NextLink}
              href={n.href}
              color="inherit"
              aria-current={isActive(n.href) ? "page" : undefined}
              sx={{
                color: isActive(n.href) ? "primary.main" : "text.primary",
                fontWeight: 700,
                position: "relative",
                "&::after": {
                  content: '""',
                  position: "absolute",
                  left: 22,
                  right: 22,
                  bottom: 8,
                  height: 2,
                  borderRadius: 2,
                  bgcolor: "primary.main",
                  transform: isActive(n.href) ? "scaleX(1)" : "scaleX(0)",
                  transition: "transform .25s ease",
                },
                "&:hover::after": { transform: "scaleX(1)" },
                "&:hover": { bgcolor: "transparent" },
              }}
            >
              {n.label}
            </Button>
          ))}
        </Box>

        <ThemeToggle />
        {API_URL && user && (
          <IconButton
            component={NextLink}
            href="/account"
            aria-label="Your account"
            sx={{ color: "primary.main" }}
          >
            <PersonOutlineRounded />
          </IconButton>
        )}
        {API_URL && !user && !onAuthPage && (
          <Button
            component={NextLink}
            href={pathname === "/" ? "/login" : `/login?next=${encodeURIComponent(pathname)}`}
            variant="outlined"
            size="small"
            // Keeps its place while we find out whether someone is signed in
            sx={{
              visibility: ready ? "visible" : "hidden",
              whiteSpace: "nowrap",
              flexShrink: 0,
              px: { xs: 1.5, md: 2.5 },
            }}
          >
            Sign in
          </Button>
        )}
        <CartButton />
        <IconButton
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          sx={{ display: { md: "none" }, color: "text.primary" }}
        >
          <MenuRounded />
        </IconButton>
      </Container>

      <Drawer
        anchor="right"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        slotProps={{ paper: { sx: { width: "min(86vw, 340px)", borderRadius: "24px 0 0 24px", p: 2 } } }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Wordmark />
          <IconButton aria-label="Close menu" onClick={() => setMenuOpen(false)}>
            <CloseRounded />
          </IconButton>
        </Box>
        <List component="nav" aria-label="Mobile">
          {[
            { href: "/", label: "Home" },
            ...NAV,
            ...(user?.admin ? [{ href: "/admin", label: "Admin" }] : []),
          ].map((n, i) => (
            <motion.div
              key={n.href}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i }}
            >
              <ListItemButton
                component={NextLink}
                href={n.href}
                onClick={() => setMenuOpen(false)}
                selected={n.href === "/" ? pathname === "/" : isActive(n.href)}
                sx={{ borderRadius: 3, mb: 0.5 }}
              >
                <ListItemText
                  primary={n.label}
                  slotProps={{
                    primary: { sx: { fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 600 } },
                  }}
                />
              </ListItemButton>
            </motion.div>
          ))}
        </List>
      </Drawer>
    </Box>
  );
}
