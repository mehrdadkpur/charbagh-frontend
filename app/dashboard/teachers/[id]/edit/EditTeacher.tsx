// app/dashboard/teachers/[id]/edit/EditTeacher.tsx

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  LoaderCircle,
  Save,
} from "lucide-react";

import { apiFetch } from "@/lib/apiFetch";
import { ApiError } from "@/helper/ApiError";
import type { ITeacher } from "@/lib/types";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";

interface EditTeacherProps {
  teacherId: string;
}

interface UpdateTeacherRequest {
  id:string;
  userId: string;
  employmentDate: string;
}

export default function EditTeacher({ teacherId }: EditTeacherProps) {
  const router = useRouter();

  const [teacher, setTeacher] = useState<ITeacher | null>(null);
  const [employmentDate, setEmploymentDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTeacher = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiFetch<ITeacher>(
        `/api/teachers/${teacherId}`
      );

      setTeacher(data);
      setEmploymentDate(data.employmentDate ?? "");
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "نشست شما منقضی شده است. دوباره وارد شوید."
          : err instanceof Error
            ? err.message
            : "دریافت اطلاعات مدرس ناموفق بود."
      );
    } finally {
      setLoading(false);
    }
  }, [teacherId]);

  useEffect(() => {
    void loadTeacher();
  }, [loadTeacher]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!teacher || !employmentDate || saving) return;

    setSaving(true);

    try {
      const payload: UpdateTeacherRequest = {
        id: teacher.id,
        userId: teacher.userId,
        employmentDate,
      };

      await apiFetch<unknown>(`/api/teachers/${teacher.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      await Swal.fire({
        title: "ذخیره شد",
        text: "تاریخ استخدام مدرس با موفقیت ویرایش شد.",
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

      router.push(`/dashboard/teachers/${teacher.id}`);
      router.refresh();
    } catch (err) {
      await Swal.fire({
        title: "ذخیره اطلاعات ناموفق بود",
        text:
          err instanceof ApiError && err.status === 401
            ? "نشست شما منقضی شده است. دوباره وارد شوید."
            : err instanceof Error
              ? err.message
              : "هنگام ویرایش اطلاعات خطایی رخ داد.",
        icon: "error",
        confirmButtonText: "متوجه شدم",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div
        dir="rtl"
        className="flex min-h-80 items-center justify-center"
      >
        <LoaderCircle className="animate-spin text-elf" size={32} />
      </div>
    );
  }

  if (error || !teacher) {
    return (
      <section
        dir="rtl"
        className="mx-auto max-w-3xl rounded-2xl border border-border-default bg-surface-raised p-8 text-center dark:border-border-default dark:bg-surface-page"
      >
        <AlertCircle className="mx-auto text-status-danger" size={32} />

        <p className="mt-4 text-sm text-content-secondary dark:text-content-secondary">
          {error ?? "مدرس موردنظر پیدا نشد."}
        </p>

        <button
          type="button"
          onClick={() => void loadTeacher()}
          className="mt-5 min-h-11 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20"
        >
          تلاش مجدد
        </button>
      </section>
    );
  }

  return (
    <section
      dir="rtl"
      className="mx-auto w-full max-w-4xl space-y-6 px-3 pb-8 sm:px-5 lg:px-8"
    >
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

        <Link
          href={`/dashboard/teachers/${teacher.id}`}
          className="transition hover:text-elf"
        >
          {teacher.firstName} {teacher.lastName}
        </Link>

        <span>/</span>

        <span className="text-content-secondary dark:text-content-primary">
          ویرایش
        </span>
      </div>

      <header>
        <h1 className="text-xl font-bold text-content-primary dark:text-content-primary sm:text-2xl">
          ویرایش اطلاعات مدرس
        </h1>

        <p className="mt-2 text-sm text-content-muted dark:text-content-muted">
          {teacher.firstName} {teacher.lastName}
          <span className="mx-2">·</span>
          کد پرسنلی: {teacher.personnelCode}
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:border-border-default dark:bg-surface-page"
      >
        <div className="border-b border-border-default p-4 dark:border-border-default sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-elf/10 text-elf dark:text-elf-400">
              <CalendarDays size={19} />
            </div>

            <h2 className="font-semibold text-content-primary dark:text-content-primary">
              اطلاعات استخدام
            </h2>
          </div>

          <div className="max-w-md">
            <label className="mb-2 block text-sm font-medium text-content-secondary dark:text-content-secondary">
              تاریخ استخدام
              <span className="mr-1 text-status-danger">*</span>
            </label>

            <ShamsiDatePicker
              initialDate={employmentDate || null}
              onChange={setEmploymentDate}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 bg-surface-subtle p-4 dark:bg-surface-page sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <Link
            href={`/dashboard/teachers/${teacher.id}`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default bg-surface-raised px-5 text-sm font-medium text-content-secondary transition hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf dark:border-border-default dark:bg-surface-page dark:text-content-primary dark:hover:bg-surface-muted"
          >
            <ArrowRight size={17} />
            بازگشت
          </Link>

          <button
            type="submit"
            disabled={saving || !employmentDate}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-6 text-sm font-semibold text-white transition hover:bg-elf-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </button>
        </div>
      </form>
    </section>
  );
}