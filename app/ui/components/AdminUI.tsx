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
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-elf/15 bg-elf/10 font-bold text-elf dark:text-elf-400 ${avatarSizeClasses[size]} ${avatarShapeClasses[shape]}`}
      role="img"
      aria-label={fullName ? `تصویر ${fullName}` : "تصویر پروفایل"}
    >
      {resolvedImageUrl && !imageFailed ? (
        <Image
          src={resolvedImageUrl}
          alt=""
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
  0: "bg-status-warning-bg text-status-warning ring-status-warning/25",
  1: "bg-status-success-bg text-status-success ring-status-success/25",
  2: "bg-status-info-bg text-status-info ring-status-info/25",
  3: "bg-status-danger-bg text-status-danger ring-status-danger/25",
};

const defaultStatusLabels: Record<number, string> = {
  0: "در انتظار تأیید",
  1: "فعال",
  2: "تعلیق‌شده",
  3: "مسدودشده",
};

export function AdminStatusBadge({ status, labels, statusClassNames }: AdminStatusBadgeProps) {
  const label = labels?.[status] ?? defaultStatusLabels[status] ?? "نامشخص";
  const style = statusClassNames?.[status] ?? statusStyles[status] ?? "bg-surface-muted text-content-secondary ring-border-default";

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
  "rounded-2xl border border-border-default bg-surface-raised shadow-sm";

export const adminSectionHeadingClassName =
  "mb-5 flex items-center gap-3 border-b border-border-default pb-4";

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
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-border-default bg-surface-subtle p-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf dark:bg-elf/15 dark:text-elf-400">
        <Icon size={18} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-content-muted">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold leading-6 text-content-primary">{value || "ثبت نشده"}</p>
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
    <section className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm sm:p-5">
      <div className={adminSectionHeadingClassName}>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf dark:bg-elf/15 dark:text-elf-400">
          <Icon size={19} aria-hidden="true" />
        </div>
        <h2 className="font-semibold text-content-primary">{title}</h2>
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
    <div className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm transition-colors sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-content-muted">{title}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-content-primary">
            {value.toLocaleString("fa-IR")}
          </p>
        </div>
        <div className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${accent ? "bg-elf/10 text-elf dark:text-elf-400" : "bg-surface-muted text-content-secondary"}`}>
          <Icon size={21} aria-hidden="true" />
        </div>
      </div>
      <p className="mt-3 text-xs text-content-muted">{description}</p>
    </div>
  );
}

export const adminPrimaryButtonClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50";

export const adminSecondaryButtonClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default bg-surface-raised px-4 py-2.5 text-sm font-medium text-content-secondary transition hover:border-elf/40 hover:bg-elf/5 hover:text-elf focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/10 dark:hover:bg-elf/10 dark:hover:text-elf-400";

export const adminActionButtonBaseClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/10 disabled:cursor-not-allowed disabled:opacity-50";
