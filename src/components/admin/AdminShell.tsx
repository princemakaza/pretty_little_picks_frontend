"use client";
import { useState } from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Badge from "@mui/material/Badge";
import Button from "@mui/material/Button";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import PeopleOutline from "@mui/icons-material/GroupOutlined";
import MailOutline from "@mui/icons-material/MailOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import StorefrontOutlined from "@mui/icons-material/StorefrontOutlined";
import LogoutRounded from "@mui/icons-material/LogoutRounded";
import MenuRounded from "@mui/icons-material/MenuRounded";
import { Wordmark } from "@/components/common/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Toaster } from "@/components/layout/Toaster";
import { logoutAction } from "@/app/actions/admin";

const WIDTH = 260;

export function AdminShell({
  children,
  userName,
  counts,
}: {
  children: React.ReactNode;
  userName: string;
  counts: { pendingOrders: number; unreadEnquiries: number };
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = [
    { href: "/admin", label: "Dashboard", icon: <DashboardOutlined /> },
    { href: "/admin/products", label: "Products", icon: <Inventory2Outlined /> },
    { href: "/admin/orders", label: "Orders", icon: <ReceiptLongOutlined />, badge: counts.pendingOrders },
    { href: "/admin/customers", label: "Resellers", icon: <PeopleOutline /> },
    { href: "/admin/enquiries", label: "Enquiries", icon: <MailOutline />, badge: counts.unreadEnquiries },
    { href: "/admin/settings", label: "Settings", icon: <SettingsOutlined /> },
  ];
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const content = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", p: 2 }}>
      <Box sx={{ px: 1, py: 1.5 }}>
        <Wordmark />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontWeight: 700 }}>
          Admin portal
        </Typography>
      </Box>
      <List component="nav" aria-label="Admin" sx={{ flex: 1 }}>
        {nav.map((n) => (
          <ListItemButton
            key={n.href}
            component={NextLink}
            href={n.href}
            selected={active(n.href)}
            onClick={() => setOpen(false)}
            sx={{
              borderRadius: 3,
              mb: 0.5,
              "&.Mui-selected": {
                bgcolor: "primary.light",
                color: "text.primary",
                "&:hover": { bgcolor: "primary.light" },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: "inherit" }}>
              <Badge color="primary" badgeContent={n.badge || 0} max={99}>
                {n.icon}
              </Badge>
            </ListItemIcon>
            <ListItemText primary={n.label} slotProps={{ primary: { sx: { fontWeight: 700 } } }} />
          </ListItemButton>
        ))}
      </List>
      <ListItemButton component="a" href="/" target="_blank" sx={{ borderRadius: 3 }}>
        <ListItemIcon sx={{ minWidth: 40 }}>
          <StorefrontOutlined />
        </ListItemIcon>
        <ListItemText primary="View shop" />
      </ListItemButton>
      <Box sx={{ mt: 1, p: 1.5, borderRadius: 3, bgcolor: "action.hover" }}>
        <Typography variant="body2" sx={{ fontWeight: 800 }} noWrap>
          {userName}
        </Typography>
        <form action={logoutAction}>
          <Button type="submit" size="small" startIcon={<LogoutRounded />} sx={{ mt: 0.5, px: 1 }}>
            Sign out
          </Button>
        </form>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100dvh" }}>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: WIDTH,
          "& .MuiDrawer-paper": { width: WIDTH, borderColor: "border" },
        }}
      >
        {content}
      </Drawer>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        sx={{
          display: { md: "none" },
          "& .MuiDrawer-paper": { width: WIDTH, borderRadius: "0 24px 24px 0" },
        }}
      >
        {content}
      </Drawer>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box
          component="header"
          sx={{
            position: "sticky",
            top: 0,
            zIndex: 10,
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: { xs: 1.5, md: 4 },
            height: 64,
            borderBottom: 1,
            borderColor: "border",
            backdropFilter: "blur(12px)",
            bgcolor: "color-mix(in srgb, var(--mui-palette-background-default) 80%, transparent)",
          }}
        >
          <IconButton
            aria-label="Open admin menu"
            onClick={() => setOpen(true)}
            sx={{ display: { md: "none" } }}
          >
            <MenuRounded />
          </IconButton>
          <Typography sx={{ fontWeight: 800, flex: 1 }}>
            {nav.find((n) => active(n.href))?.label ?? "Admin"}
          </Typography>
          <ThemeToggle />
        </Box>
        <Box component="main" sx={{ p: { xs: 2, md: 4 }, maxWidth: 1280, mx: "auto" }}>
          {children}
        </Box>
      </Box>
      <Toaster />
    </Box>
  );
}
