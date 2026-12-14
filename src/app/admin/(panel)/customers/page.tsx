import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreRounded from "@mui/icons-material/ExpandMoreRounded";
import { prisma } from "@/lib/prisma";
import { formatZAR } from "@/lib/money";
import { OrderStatusChip } from "@/components/admin/OrderStatusChip";
import { NavLink } from "@/components/common/Links";

export const metadata = { title: "Resellers" };

export default async function CustomersPage() {
  const customers = await prisma.customer.findMany({
    include: { orders: { orderBy: { createdAt: "desc" } } },
    orderBy: { updatedAt: "desc" },
  });
  const paid = new Set(["PAID", "PACKING", "SHIPPED", "DELIVERED"]);
  return (
    <Box>
      <Typography variant="h2" component="h1" sx={{ mb: 3 }}>
        Resellers
      </Typography>
      {customers.length === 0 && (
        <Typography color="text.secondary">
          No resellers yet. They&rsquo;re added automatically when someone checks out.
        </Typography>
      )}
      {customers.map((c) => {
        const spent = c.orders.filter((o) => paid.has(o.status)).reduce((s, o) => s + o.totalCents, 0);
        return (
          <Accordion
            key={c.id}
            disableGutters
            elevation={0}
            sx={{
              mb: 1.5,
              borderRadius: "20px !important",
              border: 1,
              borderColor: "border",
              "&::before": { display: "none" },
            }}
          >
            <AccordionSummary expandIcon={<ExpandMoreRounded />}>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: { xs: 0.5, md: 3 },
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <Box sx={{ flex: "1 1 220px" }}>
                  <Typography sx={{ fontWeight: 800 }}>
                    {c.name}
                    {c.businessName ? ` · ${c.businessName}` : ""}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
                    {c.email} · {c.phone}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {c.orders.length} order{c.orders.length === 1 ? "" : "s"} · {formatZAR(spent)} paid
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              {c.orders.map((o) => (
                <Box
                  key={o.id}
                  sx={{ display: "flex", gap: 2, alignItems: "center", py: 0.75, flexWrap: "wrap" }}
                >
                  <NavLink href={`/admin/orders/${o.id}`} sx={{ fontWeight: 800 }}>
                    {o.number}
                  </NavLink>
                  <Typography variant="body2">{o.createdAt.toLocaleDateString("en-ZA")}</Typography>
                  <OrderStatusChip status={o.status} />
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {formatZAR(o.totalCents)}
                  </Typography>
                </Box>
              ))}
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Box>
  );
}
