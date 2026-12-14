import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Alert from "@mui/material/Alert";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { formatZAR } from "@/lib/money";
import { totalStock } from "@/lib/products";
import { OrderStatusChip } from "@/components/admin/OrderStatusChip";
import { NavLink } from "@/components/common/Links";

export const metadata = { title: "Dashboard" };

function startOfDaySA() {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(new Date());
  return new Date(`${ymd}T00:00:00+02:00`);
}

export default async function DashboardPage() {
  const today = startOfDaySA();
  const monthStart = new Date(`${today.toISOString().slice(0, 7)}-01T00:00:00+02:00`);
  const paidStatuses = ["PAID", "PACKING", "SHIPPED", "DELIVERED"] as const;
  const [settings, ordersToday, revenue, pending, recent, products] = await Promise.all([
    getSettings(),
    prisma.order.count({ where: { createdAt: { gte: today }, status: { in: [...paidStatuses] } } }),
    prisma.order.aggregate({
      _sum: { totalCents: true },
      where: { paidAt: { gte: monthStart }, status: { in: [...paidStatuses] } },
    }),
    prisma.order.count({ where: { status: { in: ["PAID", "PACKING"] } } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.product.findMany({
      include: { variants: true },
      where: { status: { notIn: ["HIDDEN", "COMING_SOON"] } },
    }),
  ]);
  const threshold = settings.lowStockThreshold;
  const lowStock = products.flatMap((p) =>
    p.variants.length
      ? p.variants
          .filter((v) => v.stock <= threshold)
          .map((v) => ({ id: p.id, name: `${p.name} (${v.name})`, stock: v.stock }))
      : totalStock(p) <= threshold
        ? [{ id: p.id, name: p.name, stock: p.stock }]
        : [],
  );

  const stats = [
    { label: "Paid orders today", value: String(ordersToday) },
    { label: "Revenue this month", value: formatZAR(revenue._sum.totalCents ?? 0) },
    { label: "Orders to pack", value: String(pending), href: "/admin/orders?status=PAID" },
    { label: "Low-stock alerts", value: String(lowStock.length) },
  ];

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      <Typography variant="h2" component="h1">
        Hello! ✦
      </Typography>
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr 1fr", lg: "repeat(4, 1fr)" } }}>
        {stats.map((s) => (
          <Box
            key={s.label}
            sx={{ p: 2.5, borderRadius: 5, bgcolor: "background.paper", border: 1, borderColor: "border" }}
          >
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
              {s.label}
            </Typography>
            <Typography sx={{ fontSize: { xs: 24, md: 30 }, fontWeight: 800, mt: 0.5 }}>{s.value}</Typography>
            {s.href && (
              <NavLink href={s.href} variant="body2" sx={{ fontWeight: 700 }}>
                View →
              </NavLink>
            )}
          </Box>
        ))}
      </Box>

      {lowStock.length > 0 && (
        <Alert severity="warning">
          <strong>Running low:</strong>{" "}
          {lowStock.map((l, i) => (
            <span key={`${l.name}-${i}`}>
              {i > 0 && " · "}
              <NavLink href={`/admin/products/${l.id}`} color="inherit" sx={{ fontWeight: 700 }}>
                {l.name}
              </NavLink>{" "}
              ({l.stock} left)
            </span>
          ))}
        </Alert>
      )}

      <Box
        sx={{
          borderRadius: 5,
          bgcolor: "background.paper",
          border: 1,
          borderColor: "border",
          overflow: "hidden",
        }}
      >
        <Box sx={{ p: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h4" component="h2">
            Recent orders
          </Typography>
          <NavLink href="/admin/orders" sx={{ fontWeight: 700 }}>
            All orders
          </NavLink>
        </Box>
        <Box sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Reseller</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {recent.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} sx={{ py: 4, textAlign: "center", color: "text.secondary" }}>
                    No orders yet. They&rsquo;ll appear here as soon as resellers check out.
                  </TableCell>
                </TableRow>
              )}
              {recent.map((o) => (
                <TableRow key={o.id} hover>
                  <TableCell>
                    <NavLink href={`/admin/orders/${o.id}`} sx={{ fontWeight: 800 }}>
                      {o.number}
                    </NavLink>
                  </TableCell>
                  <TableCell>{o.name}</TableCell>
                  <TableCell>
                    <OrderStatusChip status={o.status} />
                  </TableCell>
                  <TableCell align="right">{formatZAR(o.totalCents)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Box>
    </Box>
  );
}
