"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import { useAuth } from "@/components/auth/AuthProvider";
import { loadAuth } from "@/lib/firebase";
import { AdminsPanel } from "./AdminsPanel";
import { OrdersPanel } from "./OrdersPanel";
import { ProductsPanel } from "./ProductsPanel";

const TABS = { products: "Products", orders: "Orders", admins: "Admins" } as const;
type TabKey = keyof typeof TABS;

/** Hiding this page is only a courtesy: the backend checks admin rights on every request */
export function AdminClient() {
  const { ready, user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("products");
  const [checkedUid, setCheckedUid] = useState<string | null>(null);
  const uid = user?.uid;
  const admin = user?.admin ?? false;

  useEffect(() => {
    if (!ready) return;
    if (!uid) {
      router.replace("/login?next=/admin");
      return;
    }
    if (admin) return;
    // Someone just made an admin still has an old sign-in, so ask Firebase for a fresh one
    let active = true;
    loadAuth()
      .then(({ auth }) => auth.currentUser?.getIdToken(true))
      .catch(() => undefined)
      .then(() => active && setCheckedUid(uid));
    return () => {
      active = false;
    };
  }, [ready, uid, admin, router]);

  if (!admin) {
    return uid && checkedUid === uid ? (
      <Alert severity="warning">This page is for admins only. Please ask an admin to add you.</Alert>
    ) : (
      <Skeleton variant="rounded" height={320} sx={{ borderRadius: 6 }} />
    );
  }

  return (
    <Box>
      <Tabs
        value={tab}
        onChange={(_, value: TabKey) => setTab(value)}
        aria-label="Admin sections"
        sx={{ mb: 3 }}
      >
        {Object.entries(TABS).map(([value, label]) => (
          <Tab key={value} value={value} label={label} id={`tab-${value}`} aria-controls={`panel-${value}`} />
        ))}
      </Tabs>
      <Box role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "products" && <ProductsPanel />}
        {tab === "orders" && <OrdersPanel />}
        {tab === "admins" && <AdminsPanel currentUid={uid ?? ""} />}
      </Box>
    </Box>
  );
}
