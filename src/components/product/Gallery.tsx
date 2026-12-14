"use client";
import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import ZoomInRounded from "@mui/icons-material/ZoomInRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";

export type GalleryImage = { url: string; alt: string };

/** Main image with hover-zoom (follows the pointer), thumbnails and a full-screen lightbox. */
export function Gallery({
  images,
  active,
  onActiveChange,
  imageRef,
}: {
  images: GalleryImage[];
  active: number;
  onActiveChange: (i: number) => void;
  imageRef?: React.Ref<HTMLDivElement>;
}) {
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const current = images[active] ?? images[0];

  return (
    <Box>
      <Box
        ref={imageRef}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
        sx={{
          position: "relative",
          aspectRatio: "1 / 1",
          borderRadius: 7,
          overflow: "hidden",
          bgcolor: "primary.light",
          cursor: "zoom-in",
          border: 1,
          borderColor: "border",
        }}
        onClick={() => setLightbox(true)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.url}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            style={{ position: "absolute", inset: 0 }}
          >
            {current && (
              <Image
                src={current.url}
                alt={current.alt}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 560px"
                style={{
                  objectFit: "cover",
                  transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "center",
                  transform: zoom ? "scale(1.8)" : "scale(1)",
                  transition: "transform .25s ease-out",
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
        <IconButton
          aria-label="Open full-size image"
          onClick={(e) => {
            e.stopPropagation();
            setLightbox(true);
          }}
          sx={{
            position: "absolute",
            right: 14,
            bottom: 14,
            bgcolor: "background.paper",
            "&:hover": { bgcolor: "background.paper" },
            boxShadow: 2,
          }}
        >
          <ZoomInRounded />
        </IconButton>
      </Box>

      {images.length > 1 && (
        <Box
          role="list"
          aria-label="Product images"
          sx={{ display: "flex", gap: 1.25, mt: 1.5, overflowX: "auto", pb: 0.5 }}
        >
          {images.map((img, i) => (
            <Box
              role="listitem"
              key={`${img.url}-${i}`}
              component="button"
              type="button"
              aria-label={`Show image ${i + 1}: ${img.alt}`}
              aria-current={i === active}
              onClick={() => onActiveChange(i)}
              sx={{
                position: "relative",
                flex: "0 0 auto",
                width: 76,
                height: 76,
                p: 0,
                borderRadius: 3.5,
                overflow: "hidden",
                cursor: "pointer",
                border: 3,
                borderColor: i === active ? "primary.main" : "transparent",
                bgcolor: "primary.light",
                transition: "border-color .2s, transform .2s",
                "&:hover": { transform: "translateY(-2px)" },
              }}
            >
              <Image src={img.url} alt="" fill sizes="76px" style={{ objectFit: "cover" }} />
            </Box>
          ))}
        </Box>
      )}

      <Dialog
        open={lightbox}
        onClose={() => setLightbox(false)}
        maxWidth="md"
        fullWidth
        aria-label="Image viewer"
      >
        <Box sx={{ position: "relative", aspectRatio: "1 / 1", bgcolor: "background.paper" }}>
          {current && (
            <Image src={current.url} alt={current.alt} fill sizes="90vw" style={{ objectFit: "contain" }} />
          )}
          <IconButton
            aria-label="Close image viewer"
            onClick={() => setLightbox(false)}
            sx={{
              position: "absolute",
              top: 10,
              right: 10,
              bgcolor: "background.paper",
              "&:hover": { bgcolor: "background.paper" },
            }}
          >
            <CloseRounded />
          </IconButton>
        </Box>
      </Dialog>
    </Box>
  );
}
