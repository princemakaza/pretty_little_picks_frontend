import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { PrintButton } from "@/components/admin/PrintButton";

export const metadata = { title: "Packing slip" };

export default async function SlipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!o) notFound();
  const totalPacks = o.items.reduce((s, i) => s + i.quantity, 0);
  return (
    <Box
      sx={{
        maxWidth: 720,
        mx: "auto",
        bgcolor: "#fff",
        color: "#3B2340",
        p: { xs: 3, md: 5 },
        borderRadius: 4,
        border: "1px solid #E8DDE8",
        "@media print": { border: 0, p: 0 },
      }}
    >
      <PrintButton />
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2 }}>
        <Box>
          <Typography
            sx={{
              fontFamily: "var(--font-display)",
              fontStyle: "italic",
              fontSize: 30,
              color: "#C93A76",
              lineHeight: 1,
            }}
          >
            Pretty
          </Typography>
          <Typography
            sx={{
              fontFamily: "var(--font-display)",
              fontStyle: "italic",
              fontWeight: 700,
              fontSize: 20,
              color: "#8E4C9B",
            }}
          >
            Little Picks
          </Typography>
        </Box>
        <Box sx={{ textAlign: "right" }}>
          <Typography sx={{ fontWeight: 800, fontSize: 22 }}>Packing slip</Typography>
          <Typography sx={{ fontWeight: 800 }}>{o.number}</Typography>
          <Typography variant="body2">
            {o.createdAt.toLocaleDateString("en-ZA", { timeZone: "Africa/Johannesburg" })}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ mt: 4, p: 2, border: "2px solid #3B2340", borderRadius: 2 }}>
        <Typography sx={{ fontWeight: 800, fontSize: 12, letterSpacing: ".1em" }}>DELIVER TO</Typography>
        <Typography sx={{ fontWeight: 800, fontSize: 18 }}>
          {o.name}
          {o.businessName ? ` · ${o.businessName}` : ""}
        </Typography>
        <Typography>
          {o.addressLine1}
          {o.addressLine2 ? `, ${o.addressLine2}` : ""}
          <br />
          {o.suburb ? `${o.suburb}, ` : ""}
          {o.city}, {o.province}, {o.postalCode}
          <br />
          {o.phone}
        </Typography>
      </Box>
      <Box
        component="table"
        sx={{
          width: "100%",
          mt: 3,
          borderCollapse: "collapse",
          "& td, & th": { borderBottom: "1px solid #E8DDE8", py: 1.25, textAlign: "left" },
        }}
      >
        <thead>
          <tr>
            <th style={{ width: 40 }}>✓</th>
            <th>Pack</th>
            <th>Colourway</th>
            <th style={{ textAlign: "right" }}>Qty</th>
          </tr>
        </thead>
        <tbody>
          {o.items.map((i) => (
            <tr key={i.id}>
              <td>
                <Box sx={{ width: 18, height: 18, border: "2px solid #3B2340", borderRadius: 0.5 }} />
              </td>
              <td>{i.productName}</td>
              <td>{i.variantName ?? "-"}</td>
              <td style={{ textAlign: "right", fontWeight: 800 }}>{i.quantity}</td>
            </tr>
          ))}
          <tr>
            <td />
            <td colSpan={2} style={{ fontWeight: 800 }}>
              Total packs
            </td>
            <td style={{ textAlign: "right", fontWeight: 800 }}>{totalPacks}</td>
          </tr>
        </tbody>
      </Box>
      {o.notes && <Typography sx={{ mt: 2 }}>Note: {o.notes}</Typography>}
      <Typography
        sx={{
          mt: 5,
          textAlign: "center",
          fontFamily: "var(--font-display)",
          fontStyle: "italic",
          fontSize: 18,
        }}
      >
        Thank you for supporting a young entrepreneur! ✦ Small beginnings. Big possibilities.
      </Typography>
    </Box>
  );
}
