"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Trash2, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";
import { resolveApiAssetUrl } from "@/lib/config";

interface ProfileAvatarManagerProps {
  imageUrl: string | null;
  displayName: string;
  onUpdated: (imageUrl: string | null) => void;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProfileAvatarManager({
  imageUrl,
  displayName,
  onUpdated,
}: ProfileAvatarManagerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("فقط فایل‌های JPEG، PNG و WebP مجاز هستند.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setBusy(true);

    try {
      const body = new FormData();
      body.append("file", file);
      const result = await apiFetch<{ profileImageUrl: string }>("/api/profile/me/image", {
        method: "POST",
        includeBranch: false,
        body,
      });
      onUpdated(result.profileImageUrl);
      setPreviewUrl(null);
      toast.success("تصویر پروفایل با موفقیت به‌روزرسانی شد.");
    } catch (error) {
      setPreviewUrl(null);
      toast.error(error instanceof Error ? error.message : "آپلود تصویر ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    if (busy || !imageUrl) return;
    setBusy(true);
    try {
      await apiFetch<void>("/api/profile/me/image", {
        method: "DELETE",
        includeBranch: false,
      });
      onUpdated(null);
      setPreviewUrl(null);
      toast.success("تصویر پروفایل حذف شد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حذف تصویر ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  const visibleImage = previewUrl || resolveApiAssetUrl(imageUrl);

  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      <div className="relative size-20 overflow-hidden rounded-2xl bg-elf/10 text-elf dark:bg-elf/15">
        {visibleImage ? (
          <img src={visibleImage} alt={displayName} className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center"><UserRound size={34} /></div>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-white" aria-live="polite">
            <LoaderCircle size={25} className="animate-spin" />
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <ImagePlus size={15} />
          {busy ? "در حال پردازش..." : imageUrl ? "تغییر تصویر" : "انتخاب تصویر"}
        </button>
        {imageUrl && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleRemove()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/60 dark:text-red-300 dark:hover:bg-red-950/30"
          >
            <Trash2 size={14} />
            حذف
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => void handleFileChange(event)}
        className="hidden"
        aria-label="انتخاب تصویر پروفایل"
      />
      <p className="text-center text-[11px] text-gray-500">JPEG، PNG یا WebP · حداکثر ۵ مگابایت</p>
    </div>
  );
}
