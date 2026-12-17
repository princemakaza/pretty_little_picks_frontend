"use client";
import { useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ExpandMoreRounded from "@mui/icons-material/ExpandMoreRounded";
import { OrderItems } from "@/components/account/OrderItems";
import { OrderStatusChip } from "@/components/account/OrderStatusChip";
import { backend, errorText } from "@/lib/backend";
import { formatZAR } from "@/lib/money";
import { formatDate, ORDER_STATUS_LABEL, type Order, type OrderStatus } from "@/lib/orders";
import { whatsappLink } from "@/lib/site";
import { api } from "@/store/api";
import { useAppDispatch } from "@/store/hooks";
import { showToast } from "@/store/slices/uiSlice";
import { ConfirmDialog } from "./ConfirmDialog";
import { useBackendList } from "./useBackendList";

const PAGE = 50;
const METHODS = { EFT: "EFT / bank transfer", PAYFAST: "PayFast", CASH: "Cash", OTHER: "Other" };

export function OrdersPanel() {
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const path = `/admin/transactions?limit=${PAGE}${status === "ALL" ? "" : `&status=${status}`}`;
  return (
    <Box>
      <TextField
        select
        size="small"
        label="Show"
        value={status}
        onChange={(e) => setStatus(e.target.value as OrderStatus | "ALL")}
        sx={{ mb: 2, minWidth: 220 }}
      >
        <MenuItem value="ALL">All orders</MenuItem>
        {Object.entries(ORDER_STATUS_LABEL).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </TextField>
      <OrderList key={path} path={path} />
    </Box>
  );
}

type Change = { order: Order; to: Exclude<OrderStatus, "PENDING"> };

function OrderList({ path }: { path: string }) {
  const dispatch = useAppDispatch();
  const { items, error, reload } = useBackendList<Order>(path);
  const [older, setOlder] = useState<Order[]>([]);
  const [noMore, setNoMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [change, setChange] = useState<Change | null>(null);

  if (error)
    return (
      <Alert severity="error" action={<Button onClick={reload}>Retry</Button>}>
        {error}
      </Alert>
    );
  if (!items) return <Skeleton variant="rounded" height={280} sx={{ borderRadius: 6 }} />;

  const orders = [...items, ...older];
  const more = async () => {
    setLoadingMore(true);
    try {
      const next = await backend<Order[]>(
        `${path}&before=${encodeURIComponent(orders[orders.length - 1].createdAt)}`,
      );
      setOlder((o) => [...o, ...next]);
      setNoMore(next.length < PAGE);
    } catch (e) {
      dispatch(showToast(errorText(e), "error"));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <Box>
      {orders.length === 0 && <Typography color="text.secondary">No orders here yet.</Typography>}
      {orders.map((o) => (
        <OrderRow key={o.orderNumber} order={o} onChange={(to) => setChange({ order: o, to })} />
      ))}
      {items.length === PAGE && !noMore && (
        <Button onClick={more} disabled={loadingMore} sx={{ mt: 2 }}>
          Show older orders
        </Button>
      )}
      {change && (
        <ChangeDialog
          {...change}
          onClose={() => setChange(null)}
          onDone={() => {
            setOlder([]);
            setNoMore(false);
            reload();
            dispatch(api.util.invalidateTags(["Products"])); // stock may have changed
          }}
        />
      )}
    </Box>
  );
}

function OrderRow({ order: o, onChange }: { order: Order; onChange: (to: Change["to"]) => void }) {
  const c = o.customer;
  const address = [c.addressLine1, c.addressLine2, c.suburb, c.city, c.province, c.postalCode]
    .filter(Boolean)
    .join(", ");
  return (
    <Accordion disableGutters>
      <AccordionSummary expandIcon={<ExpandMoreRounded />}>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center", width: "100%", pr: 1 }}>
          <Typography sx={{ fontWeight: 800 }}>{o.orderNumber}</Typography>
          <OrderStatusChip status={o.status} />
          <Typography sx={{ flex: "1 1 120px" }}>{c.name}</Typography>
          <Typography sx={{ fontWeight: 700 }}>{formatZAR(o.totalCents)}</Typography>
          <Typography variant="body2" color="text.secondary">
            {formatDate(o.createdAt)}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ display: "grid", gap: 2 }}>
        <OrderItems order={o} />
        <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
          {c.businessName && (
            <>
              {c.businessName}
              <br />
            </>
          )}
          {c.phone} · {c.email}
          <br />
          {address}
          {c.notes && (
            <>
              <br />
              Notes: {c.notes}
            </>
          )}
          {o.paymentMethod && (
            <>
              <br />
              Paid by {METHODS[o.paymentMethod as keyof typeof METHODS] ?? o.paymentMethod}
              {o.paymentReference && ` (${o.paymentReference})`}
            </>
          )}
        </Typography>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {o.status === "PENDING" && (
            <>
              <Button variant="contained" size="small" onClick={() => onChange("PAID")}>
                Mark as paid
              </Button>
              <Button color="error" size="small" onClick={() => onChange("CANCELLED")}>
                Cancel order
              </Button>
            </>
          )}
          {o.status === "PAID" && (
            <Button color="error" size="small" onClick={() => onChange("REFUNDED")}>
              Mark as refunded
            </Button>
          )}
          <Button
            size="small"
            variant="outlined"
            href={whatsappLink(c.phone, `Hi ${c.name}, about your order ${o.orderNumber}: `)}
            target="_blank"
            rel="noopener"
          >
            WhatsApp customer
          </Button>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}

const CHANGE_TEXT = {
  PAID: { title: "Mark as paid?", action: "Mark as paid", text: "The packs come off your stock." },
  CANCELLED: { title: "Cancel this order?", action: "Cancel order", text: "This can't be undone." },
  REFUNDED: {
    title: "Mark as refunded?",
    action: "Mark as refunded",
    text: "This only records the refund: send the money back yourself. Stock isn't put back, so edit the product if you can sell the packs again.",
  },
};

function ChangeDialog({ order, to, onClose, onDone }: Change & { onClose: () => void; onDone: () => void }) {
  const dispatch = useAppDispatch();
  const [method, setMethod] = useState("EFT");
  const [reference, setReference] = useState("");
  const { title, action, text } = CHANGE_TEXT[to];
  return (
    <ConfirmDialog
      title={title}
      action={action}
      danger={to !== "PAID"}
      onClose={onClose}
      onConfirm={async () => {
        await backend(`/admin/transactions/${order.orderNumber}`, {
          method: "PATCH",
          body: {
            status: to,
            ...(to === "PAID" ? { paymentMethod: method } : {}),
            ...(to === "PAID" && reference.trim() ? { paymentReference: reference.trim() } : {}),
          },
        });
        dispatch(showToast(`${order.orderNumber}: ${ORDER_STATUS_LABEL[to].toLowerCase()}`));
        onDone();
      }}
    >
      <Typography>
        <strong>{order.orderNumber}</strong>, {order.customer.name}, {formatZAR(order.totalCents)}. {text}
      </Typography>
      {to === "PAID" && (
        <Box sx={{ display: "grid", gap: 2, mt: 2 }}>
          <TextField select label="How they paid" value={method} onChange={(e) => setMethod(e.target.value)}>
            {Object.entries(METHODS).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Payment reference (optional)"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 120 } }}
          />
        </Box>
      )}
    </ConfirmDialog>
  );
}
