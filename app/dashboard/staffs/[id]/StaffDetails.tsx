"use client";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminProfileAvatar, AdminInfoItem, AdminDetailSection, AdminStatusBadge, adminPageContainerClassName, adminSecondaryButtonClassName, adminActionButtonBaseClassName } from "@/app/ui/components/AdminUI";
import Swal from "sweetalert2";
import {
  AlertCircle,
  Ban,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  LoaderCircle,
  Mail,
  Pencil,
  PauseCircle,
  RefreshCw,
  RotateCcw,
  UserRound,
} from "lucide-react";

import { apiFetch } from "@/lib/apiFetch";
import { ApiError } from "@/helper/ApiError";
import type { IStaff } from "@/lib/types";

const STAFF_STATUS = {
  Pending: 0,
  Active: 1,
  Suspended: 2,
  Blocked: 3,
} as const;

type StaffAction = "activate" | "suspend" | "block" | "unblock";



function formatDate(value?: string | null) {
  if (!value) return "ثبت نشده";
  const formatted = ShamsiDateOnly(value);
  return formatted === "—" ? "ثبت نشده" : formatted;
}

function getAvailableActions(status: number) {
  switch (status) {
    case STAFF_STATUS.Pending:
      return [
        {
          key: "activate" as const,
          label: "فعال‌سازی",
          icon: CheckCircle2,
          className:
            "border-status-success/30 text-status-success hover:bg-status-success-bg dark:border-status-success/30 dark:text-status-success dark:hover:bg-status-success-bg",
        },
        {
          key: "block" as const,
          label: "مسدودسازی",
          icon: Ban,
          className:
            "border-status-danger/30 text-status-danger hover:bg-status-danger/10 dark:border-status-danger/30 dark:hover:bg-status-danger/10",
        },
      ];

    case STAFF_STATUS.Active:
      return [
        {
          key: "suspend" as const,
          label: "تعلیق کارمند",
          icon: PauseCircle,
          className:
            "border-status-warning/30 text-status-warning hover:bg-status-warning/10 dark:border-status-warning/30 dark:hover:bg-status-warning/10",
        },
        {
          key: "block" as const,
          label: "مسدودسازی",
          icon: Ban,
          className:
            "border-status-danger/30 text-status-danger hover:bg-status-danger/10 dark:border-status-danger/30 dark:hover:bg-status-danger/10",
        },
      ];

    case STAFF_STATUS.Suspended:
      return [
        {
          key: "activate" as const,
          label: "فعال‌سازی مجدد",
          icon: CheckCircle2,
          className:
            "border-status-success/30 text-status-success hover:bg-status-success-bg dark:border-status-success/30 dark:text-status-success dark:hover:bg-status-success-bg",
        },
        {
          key: "block" as const,
          label: "مسدودسازی",
          icon: Ban,
          className:
            "border-status-danger/30 text-status-danger hover:bg-status-danger/10 dark:border-status-danger/30 dark:hover:bg-status-danger/10",
        },
      ];

    case STAFF_STATUS.Blocked:
      return [
        {
          key: "unblock" as const,
          label: "رفع مسدودی",
          icon: RotateCcw,
          className:
            "border-status-success/30 text-status-success hover:bg-status-success-bg dark:border-status-success/30 dark:text-status-success dark:hover:bg-status-success-bg",
        },
      ];

    default:
      return [];
  }
}

function StaffAvatar({ staff }: { staff: IStaff }) {
  return (
    <AdminProfileAvatar
      firstName={staff.firstName}
      lastName={staff.lastName}
      imageUrl={staff.profileImageUrl}
      size="lg"
      shape="rounded"
    />
  );
}

function InfoItem({ label, value, icon: Icon }: { label: string; value: string; icon: typeof UserRound }) {
  return <AdminInfoItem label={label} value={value} icon={Icon} />;
}

function DetailSection({ title, icon: Icon, children }: { title: string; icon: typeof UserRound; children: React.ReactNode }) {
  return <AdminDetailSection title={title} icon={Icon}>{children}</AdminDetailSection>;
}

function StaffDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-40 rounded-2xl bg-surface-muted dark:bg-surface-raised" />
      <div className="h-56 rounded-2xl bg-surface-muted dark:bg-surface-raised" />
      <div className="h-48 rounded-2xl bg-surface-muted dark:bg-surface-raised" />
    </div>
  );
}

export default function StaffDetails({
  staffId,
}: {
  staffId: string;
}) {
  const [staff, setStaff] = useState<IStaff | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadStaff = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiFetch<IStaff>(
        `/api/staffs/${staffId}`
      );

      setStaff(data);
    } catch (error) {
      console.error("Error loading staff:", error);

      setError(
        error instanceof ApiError && error.status === 401
          ? "نشست شما منقضی شده است. دوباره وارد شوید."
          : error instanceof Error
            ? error.message
            : "دریافت اطلاعات کارمند ناموفق بود."
      );
    } finally {
      setLoading(false);
    }
  }, [staffId]);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const handleAction = async (action: StaffAction) => {
    if (!staff || busy) return;

    const actionConfig: Record<
      StaffAction,
      {
        endpoint: string;
        title: string;
        message: string;
        success: string;
      }
    > = {
      activate: {
        endpoint: "activate",
        title: "فعال‌سازی کارمند؟",
        message: "وضعیت این کارمند فعال شود؟",
        success: "کارمند با موفقیت فعال شد.",
      },
      suspend: {
        endpoint: "suspend",
        title: "تعلیق کارمند؟",
        message: "آیا از تعلیق این کارمند مطمئن هستید؟",
        success: "کارمند با موفقیت تعلیق شد.",
      },
      block: {
        endpoint: "block",
        title: "مسدودسازی کارمند؟",
        message: "آیا از مسدودسازی این کارمند مطمئن هستید؟",
        success: "کارمند با موفقیت مسدود شد.",
      },
      unblock: {
        endpoint: "unblock",
        title: "رفع مسدودی کارمند؟",
        message: "آیا از رفع مسدودی این کارمند مطمئن هستید؟",
        success: "مسدودی کارمند با موفقیت برداشته شد.",
      },
    };

    const config = actionConfig[action];

    const result = await Swal.fire({
      title: config.title,
      text: `${staff.firstName} ${staff.lastName} — ${config.message}`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "تأیید",
      cancelButtonText: "انصراف",
      reverseButtons: true,
      buttonsStyling: false,
      customClass: {
        popup:
          "rounded-2xl border border-border-default dark:border-border-default dark:bg-surface-page",
        title: "text-lg font-semibold dark:text-content-primary",
        htmlContainer: "text-sm dark:text-content-secondary",
        actions: "gap-2",
        confirmButton:
          "rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white",
        cancelButton:
          "rounded-xl bg-surface-muted px-4 py-2.5 text-sm font-semibold text-content-secondary dark:bg-surface-raised dark:text-content-primary",
      },
    });

    if (!result.isConfirmed) return;

    setBusy(true);

    try {
      await apiFetch<unknown>(
        `/api/staffs/${staff.id}/${config.endpoint}`,
        { method: "PATCH" }
      );

      await loadStaff();

      await Swal.fire({
        title: "انجام شد",
        text: config.success,
        icon: "success",
        confirmButtonText: "متوجه شدم",
        buttonsStyling: false,
        customClass: {
          popup:
            "rounded-2xl border border-border-default dark:border-border-default dark:bg-surface-page",
          title: "text-lg font-semibold dark:text-content-primary",
          htmlContainer: "text-sm dark:text-content-secondary",
          confirmButton:
            "rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white",
        },
      });
    } catch (error) {
      await Swal.fire({
        title: "عملیات ناموفق بود",
        text:
          error instanceof ApiError && error.status === 401
            ? "نشست شما منقضی شده است. دوباره وارد شوید."
            : error instanceof Error
              ? error.message
              : "اجرای عملیات با خطا مواجه شد.",
        icon: "error",
        confirmButtonText: "متوجه شدم",
      });
    } finally {
      setBusy(false);
    }
  };

  const availableActions = staff? getAvailableActions(staff.status): [];  

  return (
    <section
      dir="rtl"
      className={adminPageContainerClassName}
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-content-muted dark:text-content-muted">
        <Link href="/dashboard" className="transition hover:text-elf">
          داشبورد
        </Link>

        <span>/</span>

        <Link
          href="/dashboard/staffs"
          className="transition hover:text-elf"
        >
          کارمند‌ها
        </Link>

        <span>/</span>

        <span className="text-content-secondary dark:text-content-primary">
          جزئیات کارمند
        </span>
      </div>

      {loading ? (
        <StaffDetailsSkeleton />
      ) : error || !staff ? (
        <div className="rounded-2xl border border-border-default bg-surface-raised px-5 py-14 text-center dark:border-border-default dark:bg-surface-page">
          <AlertCircle className="mx-auto text-status-danger" size={30} />

          <h2 className="mt-4 font-semibold text-content-primary dark:text-content-primary">
            دریافت اطلاعات کارمند ناموفق بود
          </h2>

          <p className="mt-2 text-sm text-content-muted dark:text-content-muted">
            {error ?? "کارمند موردنظر پیدا نشد."}
          </p>

          <button
            type="button"
            onClick={() => void loadStaff()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white"
          >
            <RefreshCw size={16} />
            تلاش مجدد
          </button>
        </div>
      ) : (
        <>
          {/* Profile Header */}
          <section className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm dark:border-border-default dark:bg-surface-page sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <StaffAvatar staff={staff} />

                <div className="min-w-0">
                  <h1 className="text-lg font-bold text-content-primary dark:text-content-primary sm:text-2xl">
                    {staff.firstName} {staff.lastName}
                  </h1>

                  <p className="mt-1 text-sm text-content-muted dark:text-content-muted">
                    کد پرسنلی: {staff.personnelCode}
                  </p>

                  <div className="mt-3">
                    <AdminStatusBadge status={staff.status} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/dashboard/staffs/${staff.id}/edit`}
                  className={adminSecondaryButtonClassName}
                >
                  <Pencil size={16} />
                  ویرایش اطلاعات
                </Link>

                {availableActions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <button
                      key={action.key}
                      type="button"
                      disabled={busy}
                      onClick={() => void handleAction(action.key)}
                      className={`${adminActionButtonBaseClassName} ${action.className}`}
                    >
                      <Icon size={16} />
                      {action.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Personal Information */}
          <DetailSection title="اطلاعات فردی" icon={UserRound}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <InfoItem
                label="نام"
                value={staff.firstName || "ثبت نشده"}
                icon={UserRound}
              />

              <InfoItem
                label="نام خانوادگی"
                value={staff.lastName || "ثبت نشده"}
                icon={UserRound}
              />

              <InfoItem
                label="ایمیل"
                value={staff.email || "ثبت نشده"}
                icon={Mail}
              />
            </div>
          </DetailSection>

          {/* Professional Information */}
          <DetailSection title="اطلاعات حرفه‌ای" icon={GraduationCap}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <InfoItem
                label="کد پرسنلی"
                value={staff.personnelCode || "ثبت نشده"}
                icon={UserRound}
              />

              <InfoItem
                label="تاریخ استخدام"
                value={formatDate(staff.employmentDate)}
                icon={CalendarDays}
              />

                <InfoItem
                label="تاریخ پایان همکاری"
                value={formatDate(staff.terminationDate)}
                icon={CalendarDays}
              />

              <InfoItem
                label="نوع استخدام"
                value={String(staff.employmentType)}
                icon={CalendarDays}
              />
            </div>

            <div className="mt-6 border-t border-border-default pt-5 dark:border-border-default">
              <p className="text-xs text-content-muted dark:text-content-muted">
                بیوگرافی
              </p>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-content-secondary dark:text-content-secondary">
                {staff.bio || "بیوگرافی ثبت نشده است."}
              </p>
            </div>
          </DetailSection>
        </>
      )}

      {busy && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-xl border border-border-default bg-surface-raised px-4 py-3 text-sm text-content-secondary shadow-lg dark:border-border-default dark:bg-surface-page dark:text-content-primary">
          <LoaderCircle size={17} className="animate-spin text-elf" />
          در حال اجرای عملیات...
        </div>
      )}
    </section>
  );
}