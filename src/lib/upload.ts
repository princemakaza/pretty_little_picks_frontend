import "server-only";
import { createHash, randomUUID } from "node:crypto";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export function cloudinaryEnabled() {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

/** Signed upload through Cloudinary's REST API (plain fetch, works on Node and Cloudflare Workers). */
async function uploadToCloudinary(buf: Buffer, mime: string): Promise<string> {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME!;
  const apiKey = process.env.CLOUDINARY_API_KEY!;
  const secret = process.env.CLOUDINARY_API_SECRET!;
  const folder = process.env.CLOUDINARY_FOLDER || "pretty-little-picks";
  const timestamp = Math.floor(Date.now() / 1000).toString();
  // Signature = sha1 of the signed params sorted alphabetically, followed by the secret
  const signature = createHash("sha1")
    .update(`folder=${folder}&timestamp=${timestamp}${secret}`)
    .digest("hex");

  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(buf)], { type: mime }), `upload.${EXT[mime] ?? "jpg"}`);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("folder", folder);
  form.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`, {
    method: "POST",
    body: form,
  });
  const json = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !json.secure_url) {
    throw new Error(`Cloudinary upload failed: ${json.error?.message ?? res.status}`);
  }
  return json.secure_url;
}

/**
 * Uploads an image and returns its public URL.
 * Cloudinary when configured; otherwise /public/uploads (local development only).
 */
export async function uploadImage(buf: Buffer, mime: string): Promise<string> {
  if (cloudinaryEnabled()) return uploadToCloudinary(buf, mime);

  const onWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
  if (onWorkers || process.env.VERCEL) {
    throw new Error("Add the Cloudinary env vars to upload images on a hosted site");
  }
  const { mkdir, writeFile } = await import("node:fs/promises");
  const path = await import("node:path");
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${EXT[mime] ?? "jpg"}`;
  await writeFile(path.join(dir, name), buf);
  return `/uploads/${name}`;
}
