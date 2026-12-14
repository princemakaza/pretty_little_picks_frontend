import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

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

/**
 * Uploads an image and returns its public URL.
 * Cloudinary when configured; otherwise /public/uploads (local development only).
 */
export async function uploadImage(buf: Buffer, mime: string): Promise<string> {
  if (cloudinaryEnabled()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    const res = await new Promise<{ secure_url: string }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { folder: process.env.CLOUDINARY_FOLDER || "pretty-little-picks", resource_type: "image" },
          (err, result) => (err || !result ? reject(err) : resolve(result as { secure_url: string })),
        )
        .end(buf);
    });
    return res.secure_url;
  }

  if (process.env.VERCEL) throw new Error("Configure Cloudinary env vars to upload images on Vercel");
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${EXT[mime] ?? "jpg"}`;
  await writeFile(path.join(dir, name), buf);
  return `/uploads/${name}`;
}
