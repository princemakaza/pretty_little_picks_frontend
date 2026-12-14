"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import ReplyRounded from "@mui/icons-material/ReplyRounded";
import { setEnquiryRead, deleteEnquiry } from "@/app/actions/admin";

type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  read: boolean;
  createdAt: string;
};

export function EnquiryList({ items }: { items: Enquiry[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  const act = (fn: () => Promise<unknown>) =>
    start(async () => {
      await fn();
      router.refresh();
    });

  if (!items.length)
    return (
      <Typography color="text.secondary">
        No enquiries yet. Messages from the contact form appear here.
      </Typography>
    );

  return (
    <Box sx={{ display: "grid", gap: 1.5 }}>
      {items.map((e) => (
        <Box
          key={e.id}
          sx={{
            p: 2.5,
            borderRadius: 5,
            border: 1,
            borderColor: e.read ? "border" : "primary.main",
            bgcolor: "background.paper",
          }}
        >
          <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
            {!e.read && <Chip size="small" label="New" color="primary" />}
            <Typography sx={{ fontWeight: 800 }}>{e.name}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
              {e.email}
              {e.phone ? ` · ${e.phone}` : ""}
            </Typography>
            <Box sx={{ flex: 1 }} />
            <Typography variant="body2" color="text.secondary">
              {new Date(e.createdAt).toLocaleString("en-ZA")}
            </Typography>
          </Box>
          {e.subject && <Typography sx={{ fontWeight: 700, mt: 1 }}>{e.subject}</Typography>}
          <Typography sx={{ mt: 1, whiteSpace: "pre-wrap" }}>{e.message}</Typography>
          <Box sx={{ display: "flex", gap: 1, mt: 1.5, flexWrap: "wrap" }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ReplyRounded />}
              href={`mailto:${e.email}?subject=${encodeURIComponent(`Re: ${e.subject ?? "Your enquiry"}`)}`}
            >
              Reply by email
            </Button>
            <Button size="small" onClick={() => act(() => setEnquiryRead(e.id, !e.read))}>
              Mark {e.read ? "unread" : "read"}
            </Button>
            <Button
              size="small"
              color="error"
              onClick={() => confirm("Delete this enquiry?") && act(() => deleteEnquiry(e.id))}
            >
              Delete
            </Button>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
