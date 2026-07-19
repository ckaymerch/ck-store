"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

interface ImageUploadProps {
  /** Comma-separated image URLs (matches admin form state) */
  value: string;
  onChange: (urls: string) => void;
}

function parseUrls(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function ImageUpload({ value, onChange }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const urls = parseUrls(value);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError("");

    const next = [...urls];

    try {
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");
        next.push(data.url);
      }
      onChange(next.join(", "));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeAt(index: number) {
    const next = urls.filter((_, i) => i !== index);
    onChange(next.join(", "));
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        {urls.map((url, i) => (
          <div
            key={`${url}-${i}`}
            className="group relative h-24 w-24 overflow-hidden rounded-xl border border-ck-gray-200 bg-ck-gray-100"
          >
            <Image
              src={url}
              alt={`Product image ${i + 1}`}
              fill
              className="object-cover"
              sizes="96px"
              unoptimized={url.startsWith("/uploads/")}
            />
            <button
              type="button"
              onClick={() => removeAt(i)}
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ck-black/80 text-ck-white opacity-0 transition group-hover:opacity-100"
              aria-label="Remove image"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-ck-gray-200 text-ck-gray-400 transition hover:border-ck-teal hover:text-ck-black disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-ck-teal" />
          ) : (
            <>
              <ImagePlus className="h-6 w-6" />
              <span className="text-[10px] font-bold uppercase">Upload</span>
            </>
          )}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div>
        <label className="mb-1.5 block text-sm font-semibold">
          Or paste image URLs
        </label>
        <input
          className="input-ck"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… or upload above"
        />
        <p className="mt-1 text-xs text-ck-gray-400">
          Upload photos from your phone/computer (max 5MB each). With Supabase
          connected, files go to the <code>merch</code> storage bucket;
          otherwise they save to <code>public/uploads</code>.
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
