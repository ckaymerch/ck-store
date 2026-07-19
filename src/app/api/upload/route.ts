import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { getSupabaseServer, isSupabaseConfigured } from "@/lib/supabase";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

/**
 * Upload merch images.
 * - With Supabase: stores in public "merch" bucket
 * - Without: saves under public/uploads for local/dev
 */
export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!ALLOWED.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, WebP, or GIF images are allowed" },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be under 5MB" },
        { status: 400 }
      );
    }

    const ext =
      file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
          ? "webp"
          : file.type === "image/gif"
            ? "gif"
            : "jpg";
    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    // Prefer Supabase Storage when configured
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseServer();
      if (supabase) {
        const objectPath = `products/${filename}`;
        const { error } = await supabase.storage
          .from("merch")
          .upload(objectPath, buffer, {
            contentType: file.type,
            upsert: false,
          });

        if (!error) {
          const { data } = supabase.storage
            .from("merch")
            .getPublicUrl(objectPath);
          return NextResponse.json({
            url: data.publicUrl,
            storage: "supabase",
            path: objectPath,
          });
        }

        console.warn(
          "[C&K] Supabase storage upload failed, falling back to local:",
          error.message
        );
      }
    }

    // Local filesystem fallback (public/uploads)
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    const diskPath = path.join(uploadsDir, filename);
    await writeFile(diskPath, buffer);

    const url = `/uploads/${filename}`;
    return NextResponse.json({
      url,
      storage: "local",
      path: url,
    });
  } catch (err) {
    console.error("[C&K] Upload error", err);
    return NextResponse.json(
      { error: "Upload failed. Try a smaller image." },
      { status: 500 }
    );
  }
}
