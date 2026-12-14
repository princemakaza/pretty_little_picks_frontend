"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import Typography from "@mui/material/Typography";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/types";
import { updateOrderStatus } from "@/app/actions/admin";
import { useAppDispatch } from "@/store/hooks";
import { showToast } from "@/store/slices/uiSlice";

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING_PAYMENT: "PAID",
  PAID: "PACKING",
  PACKING: "SHIPPED",
  SHIPPED: "DELIVERED",
};

export function OrderStatusForm(props: {
  orderId: string;
  status: OrderStatus;
  courierName: string;
  trackingNumber: string;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<OrderStatus>(NEXT[props.status] ?? props.status);
  const [courierName, setCourier] = useState(props.courierName);
  const [trackingNumber, setTracking] = useState(props.trackingNumber);
  const [notifyCustomer, setNotify] = useState(true);

  const submit = () =>
    start(async () => {
      const r = await updateOrderStatus({
        orderId: props.orderId,
        status,
        courierName,
        trackingNumber,
        notifyCustomer,
      });
      dispatch(
        showToast(r.ok ? `Order marked ${ORDER_STATUS_LABEL[status]}` : r.error, r.ok ? "success" : "error"),
      );
      if (r.ok) router.refresh();
    });

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <TextField
        select
        label="New status"
        value={status}
        onChange={(e) => setStatus(e.target.value as OrderStatus)}
      >
        {ORDER_STATUSES.map((s) => (
          <MenuItem key={s} value={s}>
            {ORDER_STATUS_LABEL[s]}
            {s === props.status ? " (current)" : ""}
          </MenuItem>
        ))}
      </TextField>
      {(status === "SHIPPED" || props.trackingNumber) && (
        <>
          <TextField
            label="Courier name"
            value={courierName}
            onChange={(e) => setCourier(e.target.value)}
            placeholder="e.g. The Courier Guy"
          />
          <TextField
            label="Tracking number"
            value={trackingNumber}
            onChange={(e) => setTracking(e.target.value)}
          />
        </>
      )}
      {props.status === "PENDING_PAYMENT" && status === "PAID" && (
        <Typography variant="body2" color="text.secondary">
          Only mark as paid if you&rsquo;ve confirmed payment yourself (e.g. a WhatsApp/EFT order). PayFast
          orders update automatically. Stock is deducted once.
        </Typography>
      )}
      <FormControlLabel
        control={<Switch checked={notifyCustomer} onChange={(e) => setNotify(e.target.checked)} />}
        label="Email the reseller"
      />
      <Button variant="contained" onClick={submit} disabled={pending || status === props.status}>
        {pending ? "Saving…" : "Update order"}
      </Button>
    </Box>
  );
}
