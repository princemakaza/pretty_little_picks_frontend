"use client";
import { useState, useTransition } from "react";
import Image from "next/image";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Tooltip from "@mui/material/Tooltip";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import EditOutlined from "@mui/icons-material/EditOutlined";
import ContentCopyRounded from "@mui/icons-material/ContentCopyRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import { StatusChip } from "@/components/common/StatusChip";
import { useAppDispatch } from "@/store/hooks";
import { showToast } from "@/store/slices/uiSlice";
import {
  deleteProduct,
  duplicateProduct,
  setProductStatus,
  setProductStock,
  setVariantStock,
} from "@/app/actions/admin";
import { formatZAR } from "@/lib/money";
import { PRODUCT_STATUS_LABEL, PRODUCT_STATUSES, type ProductStatus } from "@/lib/types";

type Row = {
  id: string;
  name: string;
  slug: string;
  priceCents: number;
  moq: number;
  status: ProductStatus;
  shownAs: ProductStatus;
  stock: number;
  totalStock: number;
  image: string | null;
  variants: { id: string; name: string; colorHex: string; stock: number }[];
};

/** Small number field that saves on blur / Enter: built for updating stock on a phone */
function StockInput({
  value,
  onSave,
  label,
}: {
  value: number;
  onSave: (n: number) => Promise<void>;
  label: string;
}) {
  const [v, setV] = useState(String(value));
  const [saving, setSaving] = useState(false);
  const commit = async () => {
    const n = parseInt(v, 10);
    if (Number.isNaN(n) || n < 0 || n === value) return setV(String(value));
    setSaving(true);
    await onSave(n);
    setSaving(false);
  };
  return (
    <TextField
      size="small"
      type="number"
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      disabled={saving}
      fullWidth={false}
      slotProps={{
        htmlInput: {
          min: 0,
          "aria-label": label,
          inputMode: "numeric",
          style: { width: 56, padding: "6px 8px" },
        },
      }}
    />
  );
}

export function ProductTable({ rows }: { rows: Row[]; lowStockThreshold: number }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [, start] = useTransition();
  const [menu, setMenu] = useState<{ el: HTMLElement; id: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Row | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => {
      const r = await fn();
      dispatch(showToast(r.ok ? msg : (r.error ?? "Something went wrong"), r.ok ? "success" : "error"));
      router.refresh();
    });

  if (rows.length === 0)
    return (
      <Box
        sx={{
          p: 6,
          textAlign: "center",
          borderRadius: 5,
          border: 1,
          borderColor: "border",
          bgcolor: "background.paper",
        }}
      >
        <Typography variant="h5">No products yet</Typography>
        <Typography color="text.secondary">Add your first pamper pack to start selling.</Typography>
      </Box>
    );

  return (
    <Box sx={{ display: "grid", gap: 1.5 }}>
      {rows.map((r) => (
        <Box
          key={r.id}
          sx={{
            p: 2,
            borderRadius: 5,
            border: 1,
            borderColor: "border",
            bgcolor: "background.paper",
            display: "grid",
            gridTemplateColumns: { xs: "64px 1fr auto", md: "72px 1.4fr 1fr 1.6fr auto" },
            gap: 2,
            alignItems: "center",
          }}
        >
          <Box
            sx={{
              position: "relative",
              width: { xs: 64, md: 72 },
              aspectRatio: "1",
              borderRadius: 3,
              overflow: "hidden",
              bgcolor: "primary.light",
            }}
          >
            {r.image && <Image src={r.image} alt="" fill sizes="72px" style={{ objectFit: "cover" }} />}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              component={NextLink}
              href={`/admin/products/${r.id}`}
              sx={{
                fontWeight: 800,
                color: "text.primary",
                textDecoration: "none",
                "&:hover": { color: "primary.main" },
              }}
            >
              {r.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formatZAR(r.priceCents)} · MOQ {r.moq} · {r.totalStock} in stock
            </Typography>
          </Box>

          {/* One-click status toggle */}
          <Box sx={{ gridColumn: { xs: "1 / -1", md: "auto" }, order: { xs: 3, md: 0 } }}>
            <Tooltip title="Click to change status">
              <ButtonBase
                onClick={(e) => setMenu({ el: e.currentTarget, id: r.id })}
                aria-label={`Status: ${PRODUCT_STATUS_LABEL[r.status]}. Change status`}
                sx={{ borderRadius: 99 }}
              >
                <StatusChip
                  status={r.status === "IN_STOCK" || r.status === "LOW_STOCK" ? r.shownAs : r.status}
                  size="medium"
                />
              </ButtonBase>
            </Tooltip>
            {(r.status === "IN_STOCK" || r.status === "LOW_STOCK") && (
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5, ml: 1 }}>
                auto (low below threshold)
              </Typography>
            )}
          </Box>

          {/* Stock */}
          <Box
            sx={{
              gridColumn: { xs: "1 / -1", md: "auto" },
              order: { xs: 4, md: 0 },
              display: "flex",
              flexWrap: "wrap",
              gap: 1.5,
            }}
          >
            {r.variants.length ? (
              r.variants.map((v) => (
                <Box key={v.id} sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                  <Tooltip title={v.name}>
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: 99,
                        bgcolor: v.colorHex,
                        border: 1,
                        borderColor: "border",
                      }}
                    />
                  </Tooltip>
                  <StockInput
                    value={v.stock}
                    label={`${r.name} ${v.name} stock`}
                    onSave={async (n) => run(() => setVariantStock(v.id, n), `${v.name} stock set to ${n}`)}
                  />
                </Box>
              ))
            ) : (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  Stock
                </Typography>
                <StockInput
                  value={r.stock}
                  label={`${r.name} stock`}
                  onSave={async (n) => run(() => setProductStock(r.id, n), `Stock set to ${n}`)}
                />
              </Box>
            )}
          </Box>

          <Box sx={{ display: "flex", gap: 0.5, justifySelf: "end" }}>
            <Tooltip title="Edit">
              <IconButton component={NextLink} href={`/admin/products/${r.id}`} aria-label={`Edit ${r.name}`}>
                <EditOutlined />
              </IconButton>
            </Tooltip>
            <Tooltip title="Duplicate">
              <IconButton
                aria-label={`Duplicate ${r.name}`}
                onClick={() => run(() => duplicateProduct(r.id), "Duplicated as a hidden draft")}
              >
                <ContentCopyRounded />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete">
              <IconButton aria-label={`Delete ${r.name}`} onClick={() => setConfirmDelete(r)}>
                <DeleteOutlineRounded />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      ))}

      <Menu anchorEl={menu?.el} open={!!menu} onClose={() => setMenu(null)}>
        {PRODUCT_STATUSES.map((s) => (
          <MenuItem
            key={s}
            selected={rows.find((r) => r.id === menu?.id)?.status === s}
            onClick={() => {
              const id = menu!.id;
              setMenu(null);
              run(() => setProductStatus(id, s), `Status set to ${PRODUCT_STATUS_LABEL[s]}`);
            }}
          >
            <StatusChip status={s} />
            {s === "IN_STOCK" && (
              <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                (auto low-stock)
              </Typography>
            )}
          </MenuItem>
        ))}
      </Menu>

      <Dialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
        <DialogTitle>Delete {confirmDelete?.name}?</DialogTitle>
        <DialogContent>
          <Typography>
            This removes the product from the shop permanently. Past orders keep their details. Tip: set the
            status to &ldquo;Hidden&rdquo; instead if you might sell it again.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(null)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              const id = confirmDelete!.id;
              setConfirmDelete(null);
              run(() => deleteProduct(id), "Product deleted");
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
