"use client";
import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import AddPhotoAlternateOutlined from "@mui/icons-material/AddPhotoAlternateOutlined";
import CloseRounded from "@mui/icons-material/CloseRounded";
import type { AdminProduct } from "@/lib/admin-types";
import { backend, errorText } from "@/lib/backend";
import { shrinkPhoto } from "@/lib/shrink-photo";

const thumb = { width: 88, height: 88, objectFit: "cover", borderRadius: 3, display: "block" } as const;

/** Photos are saved as soon as they are chosen, separately from the rest of the form */
export function ProductPhotos({
  product,
  onChange,
}: {
  product: AdminProduct;
  onChange: (product: AdminProduct) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const upload = (files: File[], variant?: AdminProduct["variants"][number]) =>
    run(async () => {
      for (const file of files) {
        const body = new FormData();
        body.append("file", await shrinkPhoto(file), "photo.jpg");
        body.append("alt", variant ? `${product.name} in ${variant.name}` : product.name);
        if (variant) body.append("variantId", variant.id);
        onChange(
          await backend<AdminProduct>(`/admin/products/${product.slug}/images`, { method: "POST", body }),
        );
      }
    });
  const remove = (id: string) =>
    run(async () =>
      onChange(
        await backend<AdminProduct>(`/admin/products/${product.slug}/images/${id}`, { method: "DELETE" }),
      ),
    );

  const picker = (label: string, multiple: boolean, variant?: AdminProduct["variants"][number]) => (
    <Button
      component="label"
      variant="outlined"
      size="small"
      startIcon={<AddPhotoAlternateOutlined />}
      disabled={busy}
      sx={{ "&:focus-within": { outline: "3px solid var(--mui-palette-candy)" } }}
    >
      {label}
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        aria-label={variant ? `Photo for ${variant.name}` : "Add photos"}
        style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = ""; // so the same file can be chosen again
          if (files.length) void upload(files, variant);
        }}
      />
    </Button>
  );

  return (
    <Box sx={{ display: "grid", gap: 1.5 }}>
      <Typography sx={{ fontWeight: 800 }}>Photos</Typography>
      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
        {product.images.map((image, i) => (
          <Box key={image.id} sx={{ position: "relative" }}>
            <Box component="img" src={image.url} alt={image.alt} sx={thumb} />
            <IconButton
              size="small"
              aria-label={`Remove photo ${i + 1}`}
              disabled={busy}
              onClick={() => remove(image.id)}
              sx={{
                position: "absolute",
                top: -8,
                right: -8,
                bgcolor: "background.paper",
                border: 1,
                borderColor: "border",
                "&:hover": { bgcolor: "background.paper" },
              }}
            >
              <CloseRounded fontSize="small" />
            </IconButton>
            {i === 0 && (
              <Typography variant="caption" color="text.secondary">
                Main photo
              </Typography>
            )}
          </Box>
        ))}
      </Box>
      <Box>{picker("Add photos", true)}</Box>
      {product.variants.map((v) => (
        <Box key={v.id} sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
          {v.imageUrl && (
            <Box component="img" src={v.imageUrl} alt="" sx={{ ...thumb, width: 48, height: 48 }} />
          )}
          <Typography sx={{ flex: 1 }}>{v.name}</Typography>
          {picker(v.imageUrl ? "Replace" : "Add photo", false, v)}
        </Box>
      ))}
      {busy && <LinearProgress aria-label="Saving photos" />}
      {error && <Alert severity="error">{error}</Alert>}
    </Box>
  );
}
