"use client";

import { useState } from "react";

export default function FileUpload({
  accept,
  onUpload,
  type,
}: {
  accept: string;
  onUpload: (url: string) => void;
  type: "images" | "songs" | "videos";
}) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.[0]) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", event.target.files[0]);
      formData.append("type", type);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const { url } = await response.json();
      onUpload(url);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="inline-flex items-center">
      <input
        type="file"
        accept={accept}
        onChange={handleUpload}
        disabled={uploading}
        className="sr-only"
        id="file-upload"
      />
      <label
        htmlFor="file-upload"
        className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl bg-elf px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-elf/90 focus-within:outline-none focus-within:ring-4 focus-within:ring-elf/20"
      >
        {uploading ? "در حال آپلود..." : "انتخاب فایل"}
      </label>
    </div>
  );
}
