"use client";
import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import AddRounded from "@mui/icons-material/AddRounded";
import { StatusChip } from "@/components/common/StatusChip";
import type { AdminProduct } from "@/lib/admin-types";
import { backend } from "@/lib/backend";
import { formatZAR } from "@/lib/money";
import { effectiveStatus } from "@/lib/pricing";
import { totalStock } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { api } from "@/store/api";
import { useAppDispatch } from "@/store/hooks";
import { showToast } from "@/store/slices/uiSlice";
import { ConfirmDialog } from "./ConfirmDialog";
import { ProductDialog } from "./ProductDialog";
import { useBackendList } from "./useBackendList";

export function ProductsPanel() {
  const { items, error, reload } = useBackendList<AdminProduct>("/admin/products");
  const dispatch = useAppDispatch();
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminProduct | null>(null);

  const changed = () => {
    reload();
    dispatch(api.util.invalidateTags(["Products"])); // the shop pages in this tab
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
        <Button variant="contained" startIcon={<AddRounded />} onClick={() => setEditing("new")}>
          Add product
        </Button>
      </Box>
      {error && (
        <Alert severity="error" action={<Button onClick={reload}>Retry</Button>}>
          {error}
        </Alert>
      )}
      {!items && !error && <Skeleton variant="rounded" height={280} sx={{ borderRadius: 6 }} />}
      {items?.length === 0 && (
        <Typography color="text.secondary">No products yet. Add your first one.</Typography>
      )}
      <Box component="ul" sx={{ display: "grid", gap: 1.5, p: 0, m: 0, listStyle: "none" }}>
        {items?.map((p) => {
          const stock = totalStock(p);
          return (
            <Box
              component="li"
              key={p.slug}
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 2,
                p: 1.5,
                border: 1,
                borderColor: "border",
                borderRadius: 4,
                bgcolor: "background.paper",
              }}
            >
              <Box
                component="img"
                src={p.images[0]?.url ?? "/brand/logo.png"}
                alt=""
                sx={{ width: 72, height: 72, objectFit: "cover", borderRadius: 3 }}
              />
              <Box sx={{ flex: "1 1 180px", minWidth: 0 }}>
                <Typography sx={{ fontWeight: 800 }}>{p.name}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
                  {formatZAR(p.priceCents)} · {stock} in stock
                </Typography>
                <StatusChip status={effectiveStatus(p.status, stock, getSettings().lowStockThreshold)} />
              </Box>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setEditing(p)}
                  aria-label={`Edit ${p.name}`}
                >
                  Edit
                </Button>
                <Button
                  color="error"
                  size="small"
                  onClick={() => setDeleting(p)}
                  aria-label={`Delete ${p.name}`}
                >
                  Delete
                </Button>
              </Box>
            </Box>
          );
        })}
      </Box>

      {editing && (
        <ProductDialog
          initial={editing === "new" ? null : editing}
          categories={[...new Map((items ?? []).map((p) => [p.category.slug, p.category.name])).values()]}
          onChanged={changed}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          action="Delete"
          danger
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await backend(`/admin/products/${deleting.slug}`, { method: "DELETE" });
            dispatch(showToast(`${deleting.name} deleted`));
            changed();
          }}
        >
          <Typography>
            This can&rsquo;t be undone. Past orders are kept. To take it out of the shop for a while, set its
            status to Hidden instead.
          </Typography>
        </ConfirmDialog>
      )}
    </Box>
  );
}
