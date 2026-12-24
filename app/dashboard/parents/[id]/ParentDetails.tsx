"use client";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminProfileAvatar, AdminInfoItem, AdminDetailSection, AdminStatusBadge, adminPageContainerClassName, adminSecondaryButtonClassName, adminActionButtonBaseClassName } from "@/app/ui/components/AdminUI";
import Swal from "sweetalert2";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  GraduationCap,
  CalendarDays,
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
import { useCurrentPermissions } from "@/lib/useCurrentPermissions";
import type { IParentDetails, IParentStudentDetails } from "@/lib/types";

const PARENT_STATUS = {
  Pending: 0,
  Active: 1,
  Suspended: 2,
  Blocked: 3,
} as const;

type ParentAction = "activate" | "suspend" | "block" | "unblock";




function getAvailableActions(status: number) {
  switch (status) {
    case PARENT_STATUS.Pending:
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

    case PARENT_STATUS.Active:
      return [
        {
          key: "suspend" as const,
          label: "تعلیق والد",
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

    case PARENT_STATUS.Suspended:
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

    case PARENT_STATUS.Blocked:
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

function ParentAvatar({ parent }: { parent: IParentDetails }) {
  return (
    <AdminProfileAvatar
      firstName={parent.firstName}
      lastName={parent.lastName}
      imageUrl={parent.profileImageUrl}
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

function formatStudentDate(value?: string | null) {
  if (!value) return "ثبت نشده";
  const formatted = ShamsiDateOnly(value);
  return formatted === "—" ? "ثبت نشده" : formatted;
}

function getStudentStatusLabel(status: number) {
  const labels: Record<number, string> = {
    0: "در انتظار تأیید",
    1: "فعال",
    2: "تعلیق‌شده",
    3: "مسدودشده",
  };
  return labels[status] ?? "نامشخص";
}

function getRelationshipLabel(value: number) {
  const labels: Record<number, string> = {
    1: "پدر",
    2: "مادر",
    3: "قیم",
    4: "پدربزرگ",
    5: "مادربزرگ",
    6: "برادر",
    7: "خواهر",
    99: "سایر",
  };
  return labels[value] ?? "نامشخص";
}

function ChildCard({ child }: { child: IParentStudentDetails }) {
  return (
    <Link
      href={`/dashboard/students/${child.studentId}`}
      className="group block rounded-xl border border-border-default p-4 transition hover:border-elf/40 hover:bg-elf/[0.03] border-border-default dark:hover:bg-elf/10"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <AdminProfileAvatar firstName={child.firstName} lastName={child.lastName} imageUrl={child.profileImageUrl} size="2xl" shape="rounded" />
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-content-primary group-hover:text-elf dark:text-content-primary">
              {child.firstName} {child.lastName}
            </h3>
            <p className="mt-1 text-xs text-content-muted dark:text-content-muted">
              کد هنرآموزی: {child.studentCode || "پس از تکمیل پذیرش صادر می‌شود"}
            </p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${child.status === 1 ? "bg-status-success/10 text-status-success" : child.status === 0 ? "bg-status-warning/10 text-status-warning" : "bg-surface-muted text-content-secondary dark:bg-surface-raised dark:text-content-secondary"}`}>
          {getStudentStatusLabel(child.status)}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-border-default pt-3 text-sm dark:border-gray-800 sm:grid-cols-2">
        <div className="flex items-center gap-2 text-content-secondary dark:text-content-secondary">
          <CalendarDays size={16} className="text-content-muted" />
          <span className="text-xs">تاریخ تولد: {formatStudentDate(child.birthDate)}</span>
        </div>
        <div className="flex items-center gap-2 text-content-secondary dark:text-content-secondary">
          <UserRound size={16} className="text-content-muted" />
          <span className="text-xs">نسبت: {getRelationshipLabel(child.relationship)}</span>
        </div>
      </div>
    </Link>
  );
}

function ParentDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-40 rounded-2xl bg-surface-muted dark:bg-surface-raised" />
      <div className="h-56 rounded-2xl bg-surface-muted dark:bg-surface-raised" />
      <div className="h-48 rounded-2xl bg-surface-muted dark:bg-surface-raised" />
    </div>
  );
}

export default function ParentDetails({parentId,}: {parentId: string;}) {
  
  const [parent, setParent] = useState<IParentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { can } = useCurrentPermissions();

  const loadParent = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiFetch<IParentDetails>(
        `/api/parents/${parentId}`
      );

      setParent(data);
    } catch (error) {
      console.error("Error loading parent:", error);

      setError(
        error instanceof ApiError && error.status === 401
          ? "نشست شما منقضی شده است. دوباره وارد شوید."
          : error instanceof Error
            ? error.message
            : "دریافت اطلاعات والد ناموفق بود."
      );
    } finally {
      setLoading(false);
    }
  }, [parentId]);

  useEffect(() => {
    void loadParent();
  }, [loadParent]);

  const handleAction = async (action: ParentAction) => {
    if (!parent || busy) return;

    const actionConfig: Record<
      ParentAction,
      {
        endpoint: string;
        title: string;
        message: string;
        success: string;
      }
    > = {
      activate: {
        endpoint: "activate",
        title: "فعال‌سازی والد؟",
        message: "وضعیت این والد فعال شود؟",
        success: "والد با موفقیت فعال شد.",
      },
      suspend: {
        endpoint: "suspend",
        title: "تعلیق والد؟",
        message: "آیا از تعلیق این والد مطمئن هستید؟",
        success: "والد با موفقیت تعلیق شد.",
      },
      block: {
        endpoint: "block",
        title: "مسدودسازی والد؟",
        message: "آیا از مسدودسازی این والد مطمئن هستید؟",
        success: "والد با موفقیت مسدود شد.",
      },
      unblock: {
        endpoint: "unblock",
        title: "رفع مسدودی والد؟",
        message: "آیا از رفع مسدودی این والد مطمئن هستید؟",
        success: "مسدودی والد با موفقیت برداشته شد.",
      },
    };

    const config = actionConfig[action];

    const result = await Swal.fire({
      title: config.title,
      text: `${parent.firstName} ${parent.lastName} — ${config.message}`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "تأیید",
      cancelButtonText: "انصراف",
      reverseButtons: true,
      buttonsStyling: false,
      customClass: {
        popup:
          "rounded-2xl border border-border-default border-border-default dark:bg-surface-page",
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
        `/api/parents/${parent.id}/${config.endpoint}`,
        { method: "PATCH" }
      );

      await loadParent();

      await Swal.fire({
        title: "انجام شد",
        text: config.success,
        icon: "success",
        confirmButtonText: "متوجه شدم",
        buttonsStyling: false,
        customClass: {
          popup:
            "rounded-2xl border border-border-default border-border-default dark:bg-surface-page",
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

  const availableActions = parent
    ? getAvailableActions(parent.status)
    : [];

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
          href="/dashboard/parents"
          className="transition hover:text-elf"
        >
          والد‌ها
        </Link>

        <span>/</span>

        <span className="text-content-secondary dark:text-content-primary">
          جزئیات والد
        </span>
      </div>

      {loading ? (
        <ParentDetailsSkeleton />
      ) : error || !parent ? (
        <div className="rounded-2xl border border-border-default bg-surface-raised px-5 py-14 text-center dark:border-gray-800 dark:bg-surface-page">
          <AlertCircle className="mx-auto text-status-danger" size={30} />

          <h2 className="mt-4 font-semibold text-content-primary dark:text-content-primary">
            دریافت اطلاعات والد ناموفق بود
          </h2>

          <p className="mt-2 text-sm text-content-muted dark:text-content-muted">
            {error ?? "والد موردنظر پیدا نشد."}
          </p>

          <button
            type="button"
            onClick={() => void loadParent()}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20"
          >
            <RefreshCw size={16} />
            تلاش مجدد
          </button>
        </div>
      ) : (
        <>
          {/* Profile Header */}
          <section className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm dark:border-gray-800 dark:bg-surface-page sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <ParentAvatar parent={parent} />

                <div className="min-w-0">
                  <h1 className="text-lg font-bold text-content-primary dark:text-content-primary sm:text-2xl">
                    {parent.firstName} {parent.lastName}
                  </h1>

                  <p className="mt-1 text-sm text-content-muted dark:text-content-muted">
                     شماره ملی: {parent.nationalIdentificationNumber}
                  </p>

                  <div className="mt-3">
                    <AdminStatusBadge status={parent.status} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {can("Parents", ["Manage"]) && availableActions.map((action) => {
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
                value={parent.firstName || "ثبت نشده"}
                icon={UserRound}
              />

              <InfoItem
                label="نام خانوادگی"
                value={parent.lastName || "ثبت نشده"}
                icon={UserRound}
              />

              <InfoItem
                label="ایمیل"
                value={parent.email || "ثبت نشده"}
                icon={Mail}
              />
            </div>
          </DetailSection>

          <DetailSection title="فرزندان و هنرآموزان تحت سرپرستی" icon={GraduationCap}>
            {!parent.children?.length ? (
              <div className="py-8 text-center">
                <GraduationCap size={30} className="mx-auto mb-3 text-content-muted" />
                <p className="text-sm text-content-muted dark:text-content-muted">
                  هنوز هیچ هنرآموزی به این والد یا سرپرست متصل نشده است.
                </p>
              </div>
            ) : (
              <>
                <p className="mb-4 text-sm text-content-muted dark:text-content-muted">
                  تعداد فرزندان و هنرآموزان متصل‌شده: {parent.children.length.toLocaleString("fa-IR")}
                </p>
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {parent.children.map((child) => (
                    <ChildCard key={child.studentId} child={child} />
                  ))}
                </div>
              </>
            )}
          </DetailSection>

          {/* Professional Information */}
          <DetailSection title="اطلاعات حرفه‌ای" icon={GraduationCap}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <InfoItem
                label="شماره ملی"
                value={parent.nationalIdentificationNumber || "ثبت نشده"}
                icon={UserRound}
              />

            </div>

            <div className="mt-6 border-t border-border-default pt-5 dark:border-gray-800">
              <p className="text-xs text-content-muted dark:text-content-muted">
                بیوگرافی
              </p>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-content-secondary dark:text-content-secondary">
                {parent.bio || "بیوگرافی ثبت نشده است."}
              </p>
            </div>
          </DetailSection>
        </>
      )}

      {busy && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-xl border border-border-default bg-surface-raised px-4 py-3 text-sm text-content-secondary shadow-lg border-border-default dark:bg-surface-page dark:text-content-primary">
          <LoaderCircle size={17} className="animate-spin text-elf" />
          در حال اجرای عملیات...
        </div>
      )}
    </section>
  );
}