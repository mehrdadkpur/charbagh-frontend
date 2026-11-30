"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  LoaderCircle,
  Save,
  UserRound,
} from "lucide-react";

import { useCurrentPermissions } from "@/lib/useCurrentPermissions";
import type { IUser, ITeacher } from "@/lib/types";
import ShamsiDatePicker from "./ShamsiDatePicker";

type TeacherFormValues = {
  userId: string;
  employmentDate: string;
  education: number;
  experienceYears: string;
  biography: string;
};

type Props = {
  mode: "create" | "edit";
  selectedUser: IUser;
  teacher?: ITeacher;
  onSubmit: (values: TeacherFormValues) => Promise<void>;
};

const EDUCATION_OPTIONS = [
  { value: 0, label: "نامشخص" },
  { value: 1, label: "دیپلم" },
  { value: 2, label: "کاردانی" },
  { value: 3, label: "کارشناسی" },
  { value: 4, label: "کارشناسی ارشد" },
  { value: 5, label: "دکتری" },
];

export default function TeacherForm({
  mode,
  selectedUser,
  teacher,
  onSubmit,
}: Props) {
  const router = useRouter();
  const { can, loading: permissionLoading } = useCurrentPermissions();
  const canSubmit = !permissionLoading && can("Teachers", [mode === "create" ? "Create" : "Update"]);

  const [values, setValues] = useState<TeacherFormValues>({
    userId: selectedUser.id,
    employmentDate: teacher?.employmentDate?.slice(0, 10) ?? "",
    education: teacher?.education ?? 0,
    experienceYears: String(teacher?.experienceYears ?? ""),
    biography: teacher?.biography ?? "بیوگرافی مدرس",
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const updateField = <K extends keyof TeacherFormValues>(
    field: K,
    value: TeacherFormValues[K]
  ) => {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!canSubmit) {
      setFormError("مجوز لازم برای این عملیات را ندارید.");
      return;
    }

    if (
      !selectedUser.id ||
      !selectedUser.nationalIdentificationNumber?.trim()
    ) {
      setFormError("انتخاب کاربری با کد ملی ثبت‌شده الزامی است.");
      return;
    }

    if (!values.employmentDate) {
      setFormError("تاریخ استخدام را وارد کنید.");
      return;
    }

    const experience =
      values.experienceYears.trim() === ""
        ? null
        : Number(values.experienceYears);

    if (
      experience !== null &&
      (!Number.isInteger(experience) || experience < 0)
    ) {
      setFormError("سابقه تدریس باید عدد صحیح و غیرمنفی باشد.");
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit({
        ...values,
        userId: selectedUser.id,
      });
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "ذخیره اطلاعات مدرس ناموفق بود."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Selected user */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-elf/10 text-elf dark:text-emerald-300">
            <UserRound size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              کاربر انتخاب‌شده
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              پروفایل مدرس به این حساب کاربری متصل خواهد شد.
            </p>
          </div>

          <span className="mr-auto inline-flex items-center gap-1 rounded-full bg-status-success/10 px-2.5 py-1 text-xs font-medium text-status-success">
            <CheckCircle2 size={14} />
            تأیید شده
          </span>
        </div>

        <div className="rounded-xl border border-elf/20 bg-elf/5 p-4 dark:border-elf/30 dark:bg-elf/10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-elf/10 text-lg font-bold text-elf dark:text-emerald-300">
              {selectedUser.firstName?.[0] ?? ""}
              {selectedUser.lastName?.[0] ?? ""}
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-semibold text-gray-900 dark:text-white">
                {selectedUser.firstName} {selectedUser.lastName}
              </p>

              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-600 dark:text-gray-300">
                <span>
                  کد ملی:{" "}
                  <strong className="font-semibold">
                    {selectedUser.nationalIdentificationNumber}
                  </strong>
                </span>

                {selectedUser.mobile && (
                  <span>موبایل: {selectedUser.mobile}</span>
                )}

                {selectedUser.email && (
                  <span>ایمیل: {selectedUser.email}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {mode === "edit" && (
          <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            ارتباط این پروفایل با کاربر قابل تغییر نیست.
          </p>
        )}
      </section>

      {/* Teacher professional information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-6">
        <div className="mb-5">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            اطلاعات حرفه‌ای مدرس
          </h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            اطلاعات استخدامی و سوابق حرفه‌ای را وارد کنید.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Employment date */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              تاریخ استخدام <span className="text-status-danger">*</span>
            </label>

            <ShamsiDatePicker
              initialDate={values.employmentDate}
              onChange={(date) => updateField("employmentDate", date)}
            />
          </div>
        </div>
      </section>

      {!permissionLoading && !canSubmit && <p role="alert" className="rounded-xl border border-status-warning/25 bg-status-warning/10 px-4 py-3 text-sm text-status-warning dark:border-status-warning/30 dark:bg-status-warning/10 dark:text-status-warning">مجوز لازم برای این عملیات را ندارید.</p>}

      {formError && (
        <div className="rounded-xl border border-status-danger/25 bg-status-danger/10 px-4 py-3 text-sm text-status-danger dark:border-status-danger/30 dark:bg-status-danger/10 dark:text-status-danger">
          {formError}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={submitting}
          className="min-h-11 rounded-xl border border-border-default bg-surface-raised px-5 text-sm font-semibold text-content-secondary transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf disabled:opacity-50 dark:border-border-default dark:text-content-primary"
        >
          انصراف
        </button>

        <button
          type="submit"
          disabled={
            submitting || permissionLoading || !canSubmit ||
            !selectedUser.nationalIdentificationNumber?.trim()
          }
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}

          {mode === "create" ? "ثبت مدرس" : "ذخیره تغییرات"}
        </button>
      </div>
    </form>
  );
}