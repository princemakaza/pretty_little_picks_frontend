import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Chip from "@mui/material/Chip";
import { prisma } from "@/lib/prisma";
import { formatZAR } from "@/lib/money";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/types";
import { OrderStatusChip } from "@/components/admin/OrderStatusChip";
import { NavLink } from "@/components/common/Links";
import { OrderSearch } from "@/components/admin/OrderSearch";
import type { Prisma } from "@/generated/prisma/client";

export const metadata = { title: "Orders" };

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status, q } = await searchParams;
  const where: Prisma.OrderWhereInput = {};
  if (status && (ORDER_STATUSES as readonly string[]).includes(status)) where.status = status as OrderStatus;
  if (q?.trim()) {
    const s = q.trim();
    where.OR = [
      { number: { contains: s, mode: "insensitive" } },
      { name: { contains: s, mode: "insensitive" } },
      { email: { contains: s, mode: "insensitive" } },
      { businessName: { contains: s, mode: "insensitive" } },
    ];
  }
  const [orders, counts] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { _count: { select: { items: true } } },
    }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const href = (s?: string) => `/admin/orders${s ? `?status=${s}` : ""}`;

  return (
    <Box>
      <Typography variant="h2" component="h1" sx={{ mb: 2 }}>
        Orders
      </Typography>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
        <Chip component="a" href={href()} clickable label="All" color={!status ? "primary" : "default"} />
        {ORDER_STATUSES.map((s) => (
          <Chip
            key={s}
            component="a"
            href={href(s)}
            clickable
            label={`${ORDER_STATUS_LABEL[s]} (${countOf(s)})`}
            color={status === s ? "primary" : "default"}
          />
        ))}
      </Box>
      <OrderSearch defaultValue={q ?? ""} />
      <Box
        sx={{
          mt: 2,
          borderRadius: 5,
          border: 1,
          borderColor: "border",
          bgcolor: "background.paper",
          overflowX: "auto",
        }}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Reseller</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Total</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} sx={{ py: 5, textAlign: "center", color: "text.secondary" }}>
                  No orders match this filter.
                </TableCell>
              </TableRow>
            )}
            {orders.map((o) => (
              <TableRow key={o.id} hover>
                <TableCell>
                  <NavLink href={`/admin/orders/${o.id}`} sx={{ fontWeight: 800, whiteSpace: "nowrap" }}>
                    {o.number}
                  </NavLink>
                </TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}>
                  {o.createdAt.toLocaleDateString("en-ZA", {
                    day: "numeric",
                    month: "short",
                    timeZone: "Africa/Johannesburg",
                  })}
                </TableCell>
                <TableCell>
                  {o.name}
                  {o.businessName && (
                    <Typography variant="body2" color="text.secondary">
                      {o.businessName}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <OrderStatusChip status={o.status} />
                </TableCell>
                <TableCell align="right" sx={{ whiteSpace: "nowrap", fontWeight: 700 }}>
                  {formatZAR(o.totalCents)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
}
