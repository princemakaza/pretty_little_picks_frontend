import type { Metadata } from "next";
import { LinkButton } from "@/components/common/Links";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { SuccessCelebration } from "@/components/checkout/SuccessCelebration";
import { prisma } from "@/lib/prisma";
import { ORDER_STATUS_LABEL } from "@/lib/types";
import { formatZAR } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thank you!", robots: { index: false } };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order: number } = await searchParams;
  const order =
    number && /^PLP-[A-Z0-9]{6}$/.test(number)
      ? await prisma.order.findUnique({
          where: { number },
          select: { number: true, status: true, totalCents: true },
        })
      : null;

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 8, md: 12 }, textAlign: "center" }}>
      <SuccessCelebration />
      <Typography variant="h1" component="h1" sx={{ fontSize: "clamp(2.4rem, 4vw + 1rem, 3.5rem)", mt: 2 }}>
        Thank you!{" "}
        <Box component="em" sx={{ color: "primary.main" }}>
          ✦
        </Box>
      </Typography>
      {order ? (
        <>
          <Typography sx={{ mt: 2, fontSize: 18 }}>
            Your order <strong>{order.number}</strong> ({formatZAR(order.totalCents)}) has been received.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            {order.status === "PENDING_PAYMENT"
              ? "We're just waiting for PayFast to confirm your payment. You'll get a confirmation email shortly."
              : `Status: ${ORDER_STATUS_LABEL[order.status]}. A confirmation email is on its way.`}
          </Typography>
        </>
      ) : (
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          Your payment is being processed. You&rsquo;ll receive a confirmation email shortly.
        </Typography>
      )}
      <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", mt: 4, flexWrap: "wrap" }}>
        {order && (
          <LinkButton href={`/track?number=${order.number}`} variant="contained" size="large">
            Track my order
          </LinkButton>
        )}
        <LinkButton href="/shop" variant="outlined" size="large">
          Keep shopping
        </LinkButton>
      </Box>
    </Container>
  );
}
