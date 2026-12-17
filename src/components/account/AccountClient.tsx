"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import { useAuth } from "@/components/auth/AuthProvider";
import { saveCartNow } from "@/components/auth/CartSync";
import { LinkButton } from "@/components/common/Links";
import { backend, errorText } from "@/lib/backend";
import { authErrorMessage, loadAuth } from "@/lib/firebase";
import { CHECKOUT_DETAILS_KEY } from "@/lib/site";
import { formatDate, type Order } from "@/lib/orders";
import { formatZAR } from "@/lib/money";
import { PayButton } from "@/components/payment/PayButton";
import { useAppDispatch } from "@/store/hooks";
import { showToast } from "@/store/slices/uiSlice";
import { OrderItems } from "./OrderItems";
import { OrderStatusChip } from "./OrderStatusChip";

const card = {
  p: { xs: 2.5, md: 3.5 },
  borderRadius: 6,
  border: 1,
  borderColor: "border",
  bgcolor: "background.paper",
};

export function AccountClient() {
  const { ready, user } = useAuth();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const uid = user?.uid;
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  // PayFast sends people back here (?cancelled=PLP-…) if they leave without paying
  // (only shown once signed in, so never in the first render)
  const [cancelled, setCancelled] = useState(() => {
    const n =
      typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("cancelled");
    return n && /^PLP-[A-Z0-9]{6}$/.test(n) ? n : null;
  });

  useEffect(() => {
    if (ready && !uid) router.replace("/login?next=/account");
  }, [ready, uid, router]);

  useEffect(() => {
    if (!uid) return;
    let active = true;
    backend<Order[]>("/transactions/mine").then(
      (data) => active && setOrders(data),
      (e: unknown) => active && setError(errorText(e)),
    );
    return () => {
      active = false;
    };
  }, [uid]);

  if (!user) return <Skeleton variant="rounded" height={240} sx={{ borderRadius: 6 }} />;

  const email = async (kind: "password" | "verify") => {
    try {
      const { auth, sdk } = await loadAuth();
      if (kind === "password") await sdk.sendPasswordResetEmail(auth, user.email);
      else if (auth.currentUser) await sdk.sendEmailVerification(auth.currentUser);
      dispatch(showToast(`We've emailed a link to ${user.email}`));
    } catch (e) {
      dispatch(showToast(authErrorMessage(e) ?? "Please try again", "error"));
    }
  };
  const signOut = async () => {
    await saveCartNow();
    const { auth, sdk } = await loadAuth();
    await sdk.signOut(auth);
    try {
      localStorage.removeItem(CHECKOUT_DETAILS_KEY); // the next person here shouldn't see their address
    } catch {
      /* storage blocked: nothing was saved */
    }
  };

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      <Box sx={card}>
        <Typography variant="h4" component="h2">
          {user.name || "Your details"}
        </Typography>
        <Typography color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
          {user.email}
        </Typography>
        {!user.emailVerified && (
          <Alert
            severity="info"
            sx={{ mt: 2 }}
            action={
              <Button color="inherit" size="small" onClick={() => email("verify")}>
                Resend
              </Button>
            }
          >
            Please confirm your email with the link we sent you.
          </Alert>
        )}
        <Box sx={{ display: "flex", gap: 1, mt: 2.5, flexWrap: "wrap" }}>
          {user.admin && (
            <LinkButton href="/admin" variant="contained">
              Admin area
            </LinkButton>
          )}
          <Button variant="outlined" onClick={() => email("password")}>
            Change password
          </Button>
          <Button variant="text" color="secondary" onClick={signOut}>
            Sign out
          </Button>
        </Box>
      </Box>

      <Box sx={card}>
        <Typography variant="h4" component="h2" sx={{ mb: 2 }}>
          Your orders
        </Typography>
        {cancelled && (
          <Alert severity="info" sx={{ mb: 2 }} onClose={() => setCancelled(null)}>
            Payment for {cancelled} was cancelled, but your order is saved. Pay for it below when you&rsquo;re
            ready.
          </Alert>
        )}
        {error && <Alert severity="error">{error}</Alert>}
        {!orders && !error && <Skeleton variant="rounded" height={120} />}
        {orders?.length === 0 && (
          <>
            <Typography color="text.secondary">Orders you place while signed in will show here.</Typography>
            <LinkButton href="/shop" variant="contained" sx={{ mt: 2 }}>
              Shop packs
            </LinkButton>
          </>
        )}
        <Box sx={{ display: "grid", gap: 2 }}>
          {orders?.map((o) => (
            <Box key={o.orderNumber} sx={{ border: 1, borderColor: "border", borderRadius: 4, p: 2 }}>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap", mb: 1 }}>
                <Typography sx={{ fontWeight: 800 }}>{o.orderNumber}</Typography>
                <OrderStatusChip status={o.status} />
                <Typography variant="body2" color="text.secondary" sx={{ ml: "auto" }}>
                  {formatDate(o.createdAt)}
                </Typography>
              </Box>
              <OrderItems order={o} />
              {o.status === "PENDING" &&
                (o.paymentMethod === "PAYFAST" ? (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                    We&rsquo;ve received your PayFast payment and are checking it.
                  </Typography>
                ) : (
                  <Box sx={{ mt: 1.5 }}>
                    <PayButton orderNumber={o.orderNumber}>{`Pay ${formatZAR(o.totalCents)}`}</PayButton>
                  </Box>
                ))}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
