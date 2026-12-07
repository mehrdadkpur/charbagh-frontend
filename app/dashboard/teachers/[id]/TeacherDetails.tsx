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
  UsersRound,
} from "lucide-react";

import { apiFetch } from "@/lib/apiFetch";
import EducationRelatedRecords from "@/app/ui/components/Admin/Education/EducationRelatedRecords";
import { ApiError } from "@/helper/ApiError";
import { useCurrentPermissions } from "@/lib/useCurrentPermissions";
import type { ITeacher } from "@/lib/types";

const TEACHER_STATUS = {
  Pending: 0,
  Active: 1,
  Suspended: 2,
  Blocked: 3,
} as const;

type TeacherAction = "activate" | "suspend" | "block" | "unblock";



function formatNumber(value: number) {
  return value.toLocaleString("fa-IR");
}

function formatDate(value?: string | null) {
  if (!value) return "ثبت نشده";
  const formatted = ShamsiDateOnly(value);
  return formatted === "—" ? "ثبت نشده" : formatted;
}

function getEducationLabel(value?: number | null) {
  const labels: Record<number, string> = {
    0: "بی‌سواد",
    1: "ابتدایی",
    2: "متوسطه",
    3: "دیپلم",
    4: "کاردانی",
    5: "کارشناسی",
    6: "کارشناسی ارشد",
    7: "دکتری",
    8: "پسادکتری",
    10: "سایر",
  };
  return value == null ? "ثبت نشده" : labels[value] ?? "نامشخص";
}

function getAvailableActions(status: number) {
  switch (status) {
    case TEACHER_STATUS.Pending:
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

    case TEACHER_STATUS.Active:
      return [
        {
          key: "suspend" as const,
          label: "تعلیق مدرس",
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

    case TEACHER_STATUS.Suspended:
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

    case TEACHER_STATUS.Blocked:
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

function TeacherAvatar({ teacher }: { teacher: ITeacher }) {
  return (
    <AdminProfileAvatar
      firstName={teacher.firstName}
      lastName={teacher.lastName}
      imageUrl={teacher.profileImageUrl}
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

function TeacherDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-40 rounded-2xl bg-surface-muted dark:bg-surface-raised" />
      <div className="h-56 rounded-2xl bg-surface-muted dark:bg-surface-raised" />
      <div className="h-48 rounded-2xl bg-surface-muted dark:bg-surface-raised" />
    </div>
  );
}

export default function TeacherDetails({
  teacherId,
}: {
  teacherId: string;
}) {
  const [teacher, setTeacher] = useState<ITeacher | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { can } = useCurrentPermissions();

  const loadTeacher = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiFetch<ITeacher>(
        `/api/teachers/${teacherId}`
      );

      setTeacher(data);
    } catch (error) {
      console.error("Error loading teacher:", error);

      setError(
        error instanceof ApiError && error.status === 401
          ? "نشست شما منقضی شده است. دوباره وارد شوید."
          : error instanceof Error
            ? error.message
            : "دریافت اطلاعات مدرس ناموفق بود."
      );
    } finally {
      setLoading(false);
    }
  }, [teacherId]);

  useEffect(() => {
    void loadTeacher();
  }, [loadTeacher]);

  const handleAction = async (action: TeacherAction) => {
    if (!teacher || busy) return;

    const actionConfig: Record<
      TeacherAction,
      {
        endpoint: string;
        title: string;
        message: string;
        success: string;
      }
    > = {
      activate: {
        endpoint: "activate",
        title: "فعال‌سازی مدرس؟",
        message: "وضعیت این مدرس فعال شود؟",
        success: "مدرس با موفقیت فعال شد.",
      },
      suspend: {
        endpoint: "suspend",
        title: "تعلیق مدرس؟",
        message: "آیا از تعلیق این مدرس مطمئن هستید؟",
        success: "مدرس با موفقیت تعلیق شد.",
      },
      block: {
        endpoint: "block",
        title: "مسدودسازی مدرس؟",
        message: "آیا از مسدودسازی این مدرس مطمئن هستید؟",
        success: "مدرس با موفقیت مسدود شد.",
      },
      unblock: {
        endpoint: "unblock",
        title: "رفع مسدودی مدرس؟",
        message: "آیا از رفع مسدودی این مدرس مطمئن هستید؟",
        success: "مسدودی مدرس با موفقیت برداشته شد.",
      },
    };

    const config = actionConfig[action];

    const result = await Swal.fire({
      title: config.title,
      text: `${teacher.firstName} ${teacher.lastName} — ${config.message}`,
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
        `/api/teachers/${teacher.id}/${config.endpoint}`,
        { method: "PATCH" }
      );

      await loadTeacher();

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

  const availableActions = teacher
    ? getAvailableActions(teacher.status)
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
          href="/dashboard/teachers"
          className="transition hover:text-elf"
        >
          مدرس‌ها
        </Link>

        <span>/</span>

        <span className="text-content-secondary dark:text-content-primary">
          جزئیات مدرس
        </span>
      </div>

      {loading ? (
        <TeacherDetailsSkeleton />
      ) : error || !teacher ? (
        <div className="rounded-2xl border border-border-default bg-surface-raised px-5 py-14 text-center dark:border-border-default dark:bg-surface-page">
          <AlertCircle className="mx-auto text-status-danger" size={30} />

          <h2 className="mt-4 font-semibold text-content-primary dark:text-content-primary">
            دریافت اطلاعات مدرس ناموفق بود
          </h2>

          <p className="mt-2 text-sm text-content-muted dark:text-content-muted">
            {error ?? "مدرس موردنظر پیدا نشد."}
          </p>

          <button
            type="button"
            onClick={() => void loadTeacher()}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20"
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
                <TeacherAvatar teacher={teacher} />

                <div className="min-w-0">
                  <h1 className="text-lg font-bold text-content-primary dark:text-content-primary sm:text-2xl">
                    {teacher.firstName} {teacher.lastName}
                  </h1>

                  <p className="mt-1 text-sm text-content-muted dark:text-content-muted">
                    کد پرسنلی: {teacher.personnelCode}
                  </p>

                  <div className="mt-3">
                    <AdminStatusBadge status={teacher.status} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {can("Teachers", ["Update"]) && <Link
                  href={`/dashboard/teachers/${teacher.id}/edit`}
                  className={adminSecondaryButtonClassName}
                >
                  <Pencil size={16} />
                  ویرایش اطلاعات
                </Link>}

                {can("Teachers", ["Manage"]) && availableActions.map((action) => {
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
                value={teacher.firstName || "ثبت نشده"}
                icon={UserRound}
              />

              <InfoItem
                label="نام خانوادگی"
                value={teacher.lastName || "ثبت نشده"}
                icon={UserRound}
              />

              <InfoItem
                label="ایمیل"
                value={teacher.email || "ثبت نشده"}
                icon={Mail}
              />
            </div>
          </DetailSection>

          {/* Professional Information */}
          <DetailSection title="اطلاعات حرفه‌ای" icon={GraduationCap}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <InfoItem
                label="کد پرسنلی"
                value={teacher.personnelCode || "ثبت نشده"}
                icon={UserRound}
              />

              <InfoItem
                label="تاریخ استخدام"
                value={formatDate(teacher.employmentDate)}
                icon={CalendarDays}
              />

              <InfoItem
                label="تحصیلات"
                value={getEducationLabel(teacher.education)}
                icon={GraduationCap}
              />

              <InfoItem
                label="سابقه تدریس"
                value={
                  teacher.experienceYears == null
                    ? "ثبت نشده"
                    : `${formatNumber(teacher.experienceYears)} سال`
                }
                icon={CalendarDays}
              />
            </div>

            <div className="mt-6 border-t border-border-default pt-5 dark:border-border-default">
              <p className="text-xs text-content-muted dark:text-content-muted">
                بیوگرافی
              </p>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-content-secondary dark:text-content-secondary">
                {teacher.biography || "بیوگرافی ثبت نشده است."}
              </p>
            </div>
          </DetailSection>
          <EducationRelatedRecords resource="Teachers" item={teacher as unknown as Record<string, unknown>} />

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