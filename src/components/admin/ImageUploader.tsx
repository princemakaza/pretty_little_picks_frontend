"use client";
import { useCallback, useState } from "react";
import Image from "next/image";
import { useDropzone } from "react-dropzone";
import imageCompression from "browser-image-compression";
import { Reorder, AnimatePresence, motion } from "framer-motion";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import LinearProgress from "@mui/material/LinearProgress";
import CloudUploadOutlined from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import StarRounded from "@mui/icons-material/StarRounded";
import StarBorderRounded from "@mui/icons-material/StarBorderRounded";
import DragIndicatorRounded from "@mui/icons-material/DragIndicatorRounded";

export type UploadedImage = { url: string; alt: string };

export async function uploadFile(file: File): Promise<string> {
  // Compress in the browser first: max ~1600px / 600 KB, WebP where supported
  const compressed = await imageCompression(file, {
    maxWidthOrHeight: 1600,
    maxSizeMB: 0.6,
    useWebWorker: true,
    fileType: "image/webp",
  }).catch(() => file);
  const body = new FormData();
  body.append("file", compressed, file.name.replace(/\.\w+$/, ".webp"));
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Upload failed");
  return json.url as string;
}

/** Drag-and-drop uploader with reordering. The first image is the cover. */
export function ImageUploader({
  value,
  onChange,
  defaultAlt,
}: {
  value: UploadedImage[];
  onChange: (v: UploadedImage[]) => void;
  defaultAlt: string;
}) {
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    async (files: File[]) => {
      setError(null);
      setBusy(files.length);
      const added: UploadedImage[] = [];
      for (const f of files) {
        try {
          added.push({ url: await uploadFile(f), alt: defaultAlt });
        } catch (e) {
          setError((e as Error).message);
        }
        setBusy((b) => b - 1);
      }
      onChange([...value, ...added]);
    },
    [value, onChange, defaultAlt],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp", ".avif"] },
    maxFiles: 12,
  });

  return (
    <Box>
      <Box
        {...getRootProps()}
        sx={{
          p: 3,
          borderRadius: 5,
          border: "2px dashed",
          borderColor: isDragActive ? "primary.main" : "border",
          bgcolor: isDragActive ? "primary.light" : "background.default",
          textAlign: "center",
          cursor: "pointer",
          transition: "all .2s",
          "&:hover": { borderColor: "primary.main" },
        }}
      >
        <input {...getInputProps()} aria-label="Upload product images" />
        <CloudUploadOutlined sx={{ fontSize: 36, color: "primary.main" }} />
        <Typography sx={{ fontWeight: 800 }}>
          {isDragActive ? "Drop to upload" : "Drag photos here, or tap to choose"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          JPG, PNG or WebP. Photos are compressed automatically.
        </Typography>
      </Box>
      {busy > 0 && <LinearProgress sx={{ mt: 1.5, borderRadius: 99 }} aria-label="Uploading" />}
      {error && (
        <Typography color="error" variant="body2" sx={{ mt: 1 }}>
          {error}
        </Typography>
      )}

      {value.length > 0 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2, mb: 1 }}>
            Drag to reorder. The first photo (★) is the cover.
          </Typography>
          <Reorder.Group
            axis="y"
            values={value}
            onReorder={onChange}
            style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}
          >
            <AnimatePresence initial={false}>
              {value.map((img, i) => (
                <Reorder.Item
                  key={img.url}
                  value={img}
                  style={{ cursor: "grab" }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <motion.div layout>
                    <Box
                      sx={{
                        display: "flex",
                        gap: 1.5,
                        alignItems: "center",
                        p: 1,
                        borderRadius: 4,
                        border: 1,
                        borderColor: i === 0 ? "primary.main" : "border",
                        bgcolor: "background.paper",
                      }}
                    >
                      <DragIndicatorRounded sx={{ color: "text.secondary" }} />
                      <Box
                        sx={{
                          position: "relative",
                          width: 64,
                          height: 64,
                          borderRadius: 3,
                          overflow: "hidden",
                          flexShrink: 0,
                          bgcolor: "primary.light",
                        }}
                      >
                        <Image
                          src={img.url}
                          alt=""
                          fill
                          sizes="64px"
                          style={{ objectFit: "cover" }}
                          draggable={false}
                        />
                      </Box>
                      <TextField
                        size="small"
                        label="Alt text (describe the photo)"
                        value={img.alt}
                        onChange={(e) =>
                          onChange(value.map((v, j) => (j === i ? { ...v, alt: e.target.value } : v)))
                        }
                        onPointerDown={(e) => e.stopPropagation()}
                      />
                      <Tooltip title={i === 0 ? "Cover image" : "Make cover"}>
                        <span>
                          <IconButton
                            aria-label="Make cover image"
                            disabled={i === 0}
                            onClick={() => onChange([img, ...value.filter((_, j) => j !== i)])}
                          >
                            {i === 0 ? <StarRounded color="primary" /> : <StarBorderRounded />}
                          </IconButton>
                        </span>
                      </Tooltip>
                      <IconButton
                        aria-label="Remove image"
                        onClick={() => onChange(value.filter((_, j) => j !== i))}
                      >
                        <DeleteOutlineRounded />
                      </IconButton>
                    </Box>
                  </motion.div>
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>
        </>
      )}
    </Box>
  );
}
