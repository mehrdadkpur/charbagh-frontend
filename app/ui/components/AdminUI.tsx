"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type AvatarSize = "sm" | "md" | "lg" | "xl";
type AvatarShape = "circle" | "rounded";

interface AdminProfileAvatarProps {
  firstName?: string | null;
  lastName?: string | null;
  imageUrl?: string | null;
  size?: AvatarSize;
  shape?: AvatarShape;
  priority?: boolean;
}

const avatarSizeClasses: Record<AvatarSize, string> = {
  sm: "size-9 text-xs",
  md: "size-11 text-sm",
  lg: "size-20 text-2xl",
  xl: "size-24 text-3xl",
};

const avatarShapeClasses: Record<AvatarShape, string> = {
  circle: "rounded-full",
  rounded: "rounded-2xl",
};

export function AdminProfileAvatar({
  firstName,
  lastName,
  imageUrl,
  size = "md",
  shape = "circle",
  priority = false,
}: AdminProfileAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  const initials = `${firstName?.trim().charAt(0) ?? ""}${lastName?.trim().charAt(0) ?? ""}` || "؟";

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-elf/15 bg-elf/10 font-bold text-elf dark:text-emerald-300 ${avatarSizeClasses[size]} ${avatarShapeClasses[shape]}`}
      role="img"
      aria-label={fullName ? `تصویر ${fullName}` : "تصویر پروفایل"}
    >
      {imageUrl && !imageFailed ? (
        <Image
          src={imageUrl}
          alt={fullName || "تصویر پروفایل"}
          fill
          sizes={size === "xl" ? "96px" : size === "lg" ? "80px" : size === "md" ? "44px" : "36px"}
          unoptimized
          priority={priority}
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}

interface AdminStatusBadgeProps {
  status: number;
  labels?: Partial<Record<number, string>>;
}

const statusStyles: Record<number, string> = {
  0: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20",
  1: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20",
  2: "bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-400/10 dark:text-orange-300 dark:ring-orange-400/20",
  3: "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-400/10 dark:text-red-300 dark:ring-red-400/20",
};

const defaultStatusLabels: Record<number, string> = {
  0: "در انتظار تأیید",
  1: "فعال",
  2: "تعلیق‌شده",
  3: "مسدودشده",
};

export function AdminStatusBadge({ status, labels }: AdminStatusBadgeProps) {
  const label = labels?.[status] ?? defaultStatusLabels[status] ?? "نامشخص";
  const style = statusStyles[status] ?? "bg-gray-100 text-gray-600 ring-gray-500/20 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-600/30";

  return (
    <span className={`inline-flex w-fit items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}>
      <span className="me-1.5 size-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {label}
    </span>
  );
}

export const adminPageContainerClassName =
  "mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-8 sm:px-5 lg:px-8";

export const adminSurfaceClassName =
  "rounded-2xl border border-gray-200/80 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900";

export const adminSectionHeadingClassName =
  "mb-5 flex items-center gap-3 border-b border-gray-100 pb-4 dark:border-gray-800";
