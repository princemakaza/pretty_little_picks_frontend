import { notFound } from "next/navigation";
import Image from "next/image";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import PrintRounded from "@mui/icons-material/PrintRounded";
import WhatsApp from "@mui/icons-material/WhatsApp";
import { prisma } from "@/lib/prisma";
import { formatZAR } from "@/lib/money";
import { whatsappLink } from "@/lib/site";
import { OrderStatusChip } from "@/components/admin/OrderStatusChip";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { LinkButton } from "@/components/common/Links";
import Button from "@mui/material/Button";

export const metadata = { title: "Order" };

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await prisma.order.findUnique({
    where: { id },
    include: { items: true, payments: { orderBy: { createdAt: "desc" } } },
  });
  if (!o) notFound();
  const card = {
    p: { xs: 2, md: 3 },
    borderRadius: 5,
    border: 1,
    borderColor: "border",
    bgcolor: "background.paper",
  } as const;

  return (
    <Box sx={{ display: "grid", gap: 2.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        <Typography variant="h2" component="h1">
          {o.number}
        </Typography>
        <OrderStatusChip status={o.status} />
        <Box sx={{ flex: 1 }} />
        <LinkButton href={`/admin/orders/${o.id}/slip`} variant="outlined" startIcon={<PrintRounded />}>
          Packing slip
        </LinkButton>
        <Button
          href={whatsappLink(
            o.phone,
            `Hi ${o.name.split(" ")[0]}! This is Pretty Little Picks about order ${o.number} ✦`,
          )}
          target="_blank"
          variant="outlined"
          color="secondary"
          startIcon={<WhatsApp />}
        >
          WhatsApp
        </Button>
      </Box>
      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: { xs: "1fr", lg: "1.4fr 1fr" },
          alignItems: "start",
          "& > *": { minWidth: 0 },
        }}
      >
        <Box sx={{ display: "grid", gap: 2.5 }}>
          <Box sx={card}>
            <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
              Items
            </Typography>
            {o.items.map((i) => (
              <Box key={i.id} sx={{ display: "flex", gap: 2, alignItems: "center", py: 1 }}>
                <Box
                  sx={{
                    position: "relative",
                    width: 56,
                    height: 56,
                    borderRadius: 3,
                    overflow: "hidden",
                    bgcolor: "primary.light",
                    flexShrink: 0,
                  }}
                >
                  {i.imageUrl && (
                    <Image src={i.imageUrl} alt="" fill sizes="56px" style={{ objectFit: "cover" }} />
                  )}
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 800 }}>
                    {i.productName}
                    {i.variantName ? ` (${i.variantName})` : ""}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {i.quantity} × {formatZAR(i.unitPriceCents)}
                  </Typography>
                </Box>
                <Typography sx={{ fontWeight: 800 }}>{formatZAR(i.lineTotalCents)}</Typography>
              </Box>
            ))}
            <Divider sx={{ my: 1.5 }} />
            {[
              ["Subtotal", formatZAR(o.subtotalCents)],
              ["Delivery", o.deliveryCents ? formatZAR(o.deliveryCents) : "Free"],
              ["Total", formatZAR(o.totalCents)],
            ].map(([k, v]) => (
              <Box key={k} sx={{ display: "flex", justifyContent: "space-between", py: 0.25 }}>
                <Typography
                  color={k === "Total" ? "text.primary" : "text.secondary"}
                  sx={{ fontWeight: k === "Total" ? 800 : 600 }}
                >
                  {k}
                </Typography>
                <Typography sx={{ fontWeight: 800 }}>{v}</Typography>
              </Box>
            ))}
          </Box>
          <Box sx={card}>
            <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>
              Payments
            </Typography>
            {o.payments.length === 0 ? (
              <Typography color="text.secondary">No payment notifications yet.</Typography>
            ) : (
              o.payments.map((p) => (
                <Typography key={p.id} variant="body2" sx={{ py: 0.5 }}>
                  {p.createdAt.toLocaleString("en-ZA", { timeZone: "Africa/Johannesburg" })} · {p.provider} ·{" "}
                  <strong>{p.status}</strong> · {formatZAR(p.amountCents)}
                  {p.reference ? ` · ref ${p.reference}` : ""}
                </Typography>
              ))
            )}
          </Box>
        </Box>
        <Box sx={{ display: "grid", gap: 2.5 }}>
          <Box sx={card}>
            <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
              Update status
            </Typography>
            <OrderStatusForm
              orderId={o.id}
              status={o.status}
              courierName={o.courierName ?? ""}
              trackingNumber={o.trackingNumber ?? ""}
            />
          </Box>
          <Box sx={card}>
            <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
              Reseller
            </Typography>
            <Typography sx={{ fontWeight: 800 }}>{o.name}</Typography>
            {o.businessName && <Typography>{o.businessName}</Typography>}
            <Typography>{o.phone}</Typography>
            <Typography sx={{ overflowWrap: "anywhere" }}>{o.email}</Typography>
            <Divider sx={{ my: 1.5 }} />
            <Typography sx={{ fontWeight: 800 }}>Deliver to</Typography>
            <Typography>
              {o.addressLine1}
              {o.addressLine2 && (
                <>
                  <br />
                  {o.addressLine2}
                </>
              )}
              <br />
              {o.suburb && `${o.suburb}, `}
              {o.city}
              <br />
              {o.province}, {o.postalCode}
            </Typography>
            {o.notes && (
              <Typography
                sx={{ mt: 1.5, p: 1.5, borderRadius: 3, bgcolor: "peach.main", color: "peach.contrastText" }}
              >
                Note: {o.notes}
              </Typography>
            )}
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              Ordered {o.createdAt.toLocaleString("en-ZA", { timeZone: "Africa/Johannesburg" })}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
