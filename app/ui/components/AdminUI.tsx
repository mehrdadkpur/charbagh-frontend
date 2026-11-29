"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { resolveApiAssetUrl } from "@/lib/config";

type AvatarSize = "sm" | "md" | "lg" | "xl" | "2xl" | "avatarLg";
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
  "2xl": "size-13 text-lg",
  avatarLg: "size-14 text-base",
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
  const resolvedImageUrl = resolveApiAssetUrl(imageUrl);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-elf/15 bg-elf/10 font-bold text-elf dark:text-emerald-300 ${avatarSizeClasses[size]} ${avatarShapeClasses[shape]}`}
      role="img"
      aria-label={fullName ? `تصویر ${fullName}` : "تصویر پروفایل"}
    >
      {resolvedImageUrl && !imageFailed ? (
        <Image
          src={resolvedImageUrl}
          alt={fullName || "تصویر پروفایل"}
          fill
          sizes={size === "2xl" ? "52px" : size === "avatarLg" ? "56px" : size === "xl" ? "96px" : size === "lg" ? "80px" : size === "md" ? "44px" : "36px"}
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
  statusClassNames?: Partial<Record<number, string>>;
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

export function AdminStatusBadge({ status, labels, statusClassNames }: AdminStatusBadgeProps) {
  const label = labels?.[status] ?? defaultStatusLabels[status] ?? "نامشخص";
  const style = statusClassNames?.[status] ?? statusStyles[status] ?? "bg-gray-100 text-gray-600 ring-gray-500/20 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-600/30";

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


type AdminIcon = LucideIcon;

export function AdminInfoItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: AdminIcon;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/80 p-4 dark:border-gray-800 dark:bg-gray-950/50">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf dark:bg-elf/15 dark:text-emerald-300">
        <Icon size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold leading-6 text-gray-900 dark:text-gray-100">{value || "ثبت نشده"}</p>
      </div>
    </div>
  );
}

export function AdminDetailSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: AdminIcon;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-5">
      <div className={adminSectionHeadingClassName}>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf dark:bg-elf/15 dark:text-emerald-300">
          <Icon size={19} />
        </div>
        <h2 className="font-semibold text-gray-900 dark:text-white">{title}</h2>
      </div>
      {children}
    </section>
  );
}


export function AdminSummaryCard({
  title,
  value,
  description,
  icon: Icon,
  accent = false,
}: {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-gray-900 dark:text-white">
            {value.toLocaleString("fa-IR")}
          </p>
        </div>
        <div className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${accent ? "bg-elf/10 text-elf dark:text-emerald-300" : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"}`}>
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{description}</p>
    </div>
  );
}


export const adminPrimaryButtonClassName =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50";

export const adminSecondaryButtonClassName =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-elf/40 hover:bg-elf/5 hover:text-elf focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-elf/10 dark:hover:text-emerald-300";

export const adminActionButtonBaseClassName =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/10 disabled:cursor-not-allowed disabled:opacity-50";
