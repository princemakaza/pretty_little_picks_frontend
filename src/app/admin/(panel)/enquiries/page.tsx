import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { EnquiryList } from "@/components/admin/EnquiryList";

export const metadata = { title: "Enquiries" };

export default async function EnquiriesPage() {
  const enquiries = await prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 300 });
  return (
    <Box>
      <Typography variant="h2" component="h1" sx={{ mb: 3 }}>
        Enquiries
      </Typography>
      <EnquiryList items={enquiries.map((e) => ({ ...e, createdAt: e.createdAt.toISOString() }))} />
    </Box>
  );
}
