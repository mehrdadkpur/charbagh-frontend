"use client";

import {
  ChangeEvent,
  FormEvent,
  useState,
} from "react";

import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

import {
  ArrowRight,
  Loader2,
  Save,
  ShieldCheck,
  Info,
  X,
  KeyRound,
  FileText,
  Layers3,
  Code2,
  LockKeyhole,
} from "lucide-react";

import { ApiError, apiFetch } from "@/lib/apiFetch";

// --------------------------------------------------
// Types
// --------------------------------------------------

interface IPermission {
  module: string;
  name: string;
  action: number | null;
  displayName: string;
  description: string;
  isSystem: boolean;
}

// --------------------------------------------------
// Constants
// --------------------------------------------------

const PERMISSIONS_ROUTE = "/dashboard/permissions";

const initialState: IPermission = {
  module: "",
  name: "",
  action: null,
  displayName: "",
  description: "",
  isSystem: false,
};

// --------------------------------------------------
// Component
// --------------------------------------------------

export default function AddPermission() {
  const router = useRouter();

  const [fields, setFields] = useState<IPermission>(initialState);
  const [loading, setLoading] = useState(false);

  // --------------------------------------------------
  // Handle Changes
  // --------------------------------------------------

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFields((previous) => ({
      ...previous,
      [name]: name === "action"
        ? value === ""
          ? null
          : Number(value)
        : value,
    }));
  };

  const handleSystemChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setFields((previous) => ({
      ...previous,
      isSystem: event.target.checked,
    }));
  };

  // --------------------------------------------------
  // Validation
  // --------------------------------------------------

  const validate = (): boolean => {
    const moduleName = fields.module.trim();
    const name = fields.name.trim();
    const displayName = fields.displayName.trim();

    if (!moduleName) {
      toast.error("نام ماژول را وارد کنید.");
      return false;
    }

    if (!name) {
      toast.error("نام فنی مجوز را وارد کنید.");
      return false;
    }

    if (fields.action === null) {
      toast.error("نوع عملیات را انتخاب کنید.");
      return false;
    }

    if (!displayName) {
      toast.error("نام نمایشی مجوز را وارد کنید.");
      return false;
    }

    if (moduleName.length > 100) {
      toast.error("نام ماژول نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.");
      return false;
    }

    if (name.length > 100) {
      toast.error("نام فنی مجوز نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.");
      return false;
    }

    if (displayName.length > 150) {
      toast.error("نام نمایشی نمی‌تواند بیشتر از ۱۵۰ کاراکتر باشد.");
      return false;
    }

    if (fields.description.trim().length > 1000) {
      toast.error("توضیحات نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد.");
      return false;
    }

    if (
      !Number.isInteger(fields.action) ||
      fields.action < 1 ||
      fields.action > 8
    ) {
      toast.error("نوع عملیات معتبر نیست.");
      return false;
    }

    return true;
  };

  // --------------------------------------------------
  // Submit
  // --------------------------------------------------

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading || !validate()) return;

    const payload = {
      module: fields.module.trim(),
      name: fields.name.trim(),
      action: fields.action,
      displayName: fields.displayName.trim(),
      description: fields.description.trim() || null,
      isSystem: fields.isSystem,
    };

    try {
      setLoading(true);

      await apiFetch(
        "/api/permissions",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      toast.success("مجوز جدید با موفقیت ایجاد شد.");

      router.push(PERMISSIONS_ROUTE);
      router.refresh();
    } catch (error) {
      console.error("Error creating permission:", error);

      if (error instanceof ApiError) {
        if (error.status === 400) {
          toast.error(
            error.message || "اطلاعات واردشده معتبر نیست."
          );
          return;
        }

        if (error.status === 409) {
          toast.error(
            error.message || "مجوزی با این مشخصات قبلاً ثبت شده است."
          );
          return;
        }

        if (error.status === 403) {
          toast.error("شما مجوز ایجاد مجوز جدید را ندارید.");
          return;
        }

        toast.error(
          error.message || "ایجاد مجوز با خطا مواجه شد."
        );
        return;
      }

      toast.error("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <section
      dir="rtl"
      className="mx-auto w-full space-y-6 px-3 pb-10 sm:px-5 lg:px-7"
    >
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-content-muted dark:text-content-muted">
            <Link
              href="/dashboard"
              className="transition hover:text-elf-700 dark:hover:text-elf-300"
            >
              داشبورد
            </Link>

            <span>/</span>

            <Link
              href={PERMISSIONS_ROUTE}
              className="transition hover:text-elf-700 dark:hover:text-elf-300"
            >
              مدیریت مجوزها
            </Link>

            <span>/</span>

            <span className="text-content-secondary dark:text-content-primary">
              افزودن مجوز
            </span>
          </div>

          <h1 className="text-2xl font-MorabbaBold text-content-primary dark:text-content-primary">
            افزودن مجوز جدید
          </h1>

          <p className="mt-2 text-sm leading-7 text-content-muted dark:text-content-muted">
            اطلاعات مجوز جدید را وارد کنید تا در سیستم ثبت شود.
          </p>
        </div>

        <Link
          href={PERMISSIONS_ROUTE}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-border-default bg-surface-raised px-4 py-3 text-sm text-content-secondary transition hover:bg-surface-subtle border-border-default dark:bg-surface-page dark:text-content-primary dark:hover:bg-surface-muted sm:self-auto"
        >
          <ArrowRight size={17} />
          بازگشت به فهرست
        </Link>
      </div>

      {/* Information */}

      <div className="flex items-start gap-3 rounded-2xl border border-elf/20 bg-elf/10 p-4 dark:border-elf/30 dark:bg-elf/15">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf dark:bg-elf/100/10 dark:text-elf-400">
          <Info size={19} />
        </div>

        <div>
          <p className="text-sm font-DanaDemiBold text-elf dark:text-elf-400">
            درباره ایجاد مجوز
          </p>

          <p className="mt-1 text-xs leading-7 text-elf/80 dark:text-elf-400/80">
            مجوزها مشخص می‌کنند کاربران از طریق نقش‌های اختصاص‌یافته
            به چه بخش‌ها و عملیات‌هایی دسترسی دارند. مجوزهای سیستمی
            برای ساختار اصلی برنامه در نظر گرفته شده‌اند و قابل ویرایش نیستند.
          </p>
        </div>
      </div>

      {/* Form */}

      <form onSubmit={handleSubmit}>
        <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm border-border-default dark:bg-surface-page">

          {/* Form Header */}

          <div className="flex items-center gap-3 border-b border-border-default px-5 py-5 border-border-default sm:px-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-elf/10 text-elf dark:bg-elf/100/10 dark:text-elf-400">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h2 className="font-DanaDemiBold text-content-primary dark:text-content-primary">
                اطلاعات مجوز
              </h2>

              <p className="mt-1 text-xs text-content-muted dark:text-content-muted">
                فیلدهای ستاره‌دار الزامی هستند.
              </p>
            </div>
          </div>

          {/* Form Fields */}

          <div className="space-y-6 p-5 sm:p-6">

            {/* Module */}

            <div className="space-y-2">
              <label
                htmlFor="module"
                className="block text-sm font-DanaDemiBold text-content-secondary dark:text-content-primary"
              >
                نام ماژول
                <span className="mr-1 text-status-danger">*</span>
              </label>

              <div className="relative">
                <Layers3
                  size={18}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-content-muted"
                />

                <input
                  id="module"
                  name="module"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="off"
                  value={fields.module}
                  onChange={handleChange}
                  placeholder="مثلاً Students"
                  className="h-12 w-full rounded-xl border border-border-default bg-surface-subtle pr-11 pl-4 text-sm text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:bg-surface-raised focus:ring-4 focus:ring-elf/10 border-border-default dark:bg-surface-raised dark:text-content-primary dark:focus:bg-surface-page"
                />
              </div>

              <p className="text-xs text-content-muted">
                نام بخشی از سیستم که این مجوز به آن تعلق دارد.
              </p>
            </div>

            {/* Name */}

            <div className="space-y-2">
              <label
                htmlFor="name"
                className="block text-sm font-DanaDemiBold text-content-secondary dark:text-content-primary"
              >
                نام فنی مجوز
                <span className="mr-1 text-status-danger">*</span>
              </label>

              <div className="relative">
                <Code2
                  size={18}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-content-muted"
                />

                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="off"
                  dir="ltr"
                  value={fields.name}
                  onChange={handleChange}
                  placeholder="Students.View"
                  className="h-12 w-full rounded-xl border border-border-default bg-surface-subtle pr-11 pl-4 text-left text-sm text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:bg-surface-raised focus:ring-4 focus:ring-elf/10 border-border-default dark:bg-surface-raised dark:text-content-primary dark:focus:bg-surface-page"
                />
              </div>

              <p className="text-xs leading-6 text-content-muted">
                یک نام یکتا و قابل تشخیص برای استفاده در منطق دسترسی سیستم.
              </p>
            </div>

            {/* Action */}

            <div className="space-y-2">
              <label
                htmlFor="action"
                className="block text-sm font-DanaDemiBold text-content-secondary dark:text-content-primary"
              >
                نوع عملیات
                <span className="mr-1 text-status-danger">*</span>
              </label>

              <div className="relative">
                <KeyRound
                  size={18}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-content-muted"
                />

                <select
                  id="action"
                  name="action"
                  required
                  value={fields.action ?? ""}
                  onChange={handleChange}
                  className="h-12 w-full appearance-none rounded-xl border border-border-default bg-surface-subtle pr-11 pl-4 text-sm text-content-primary outline-none transition focus:border-elf focus:bg-surface-raised focus:ring-4 focus:ring-elf/10 border-border-default dark:bg-surface-raised dark:text-content-primary dark:focus:bg-surface-page"
                >
                  <option value="">انتخاب عملیات</option>
                  <option value="1">مشاهده</option>
                  <option value="2">ایجاد</option>
                  <option value="3">بروزرسانی</option>
                  <option value="4">حذف</option>
                  <option value="5">استخراج</option>
                  <option value="6">چاپ</option>
                  <option value="7">تأیید</option>
                  <option value="8">مدیریت</option>
                </select>
              </div>

              <p className="text-xs text-content-muted">
                عملیاتی که دارنده این مجوز اجازه انجام آن را خواهد داشت.
              </p>
            </div>

            {/* Display Name */}

            <div className="space-y-2">
              <label
                htmlFor="displayName"
                className="block text-sm font-DanaDemiBold text-content-secondary dark:text-content-primary"
              >
                نام نمایشی مجوز
                <span className="mr-1 text-status-danger">*</span>
              </label>

              <div className="relative">
                <ShieldCheck
                  size={18}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-content-muted"
                />

                <input
                  id="displayName"
                  name="displayName"
                  type="text"
                  required
                  maxLength={150}
                  autoComplete="off"
                  value={fields.displayName}
                  onChange={handleChange}
                  placeholder="مثلاً مشاهده فهرست هنرجویان"
                  className="h-12 w-full rounded-xl border border-border-default bg-surface-subtle pr-11 pl-4 text-sm text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:bg-surface-raised focus:ring-4 focus:ring-elf/10 border-border-default dark:bg-surface-raised dark:text-content-primary dark:focus:bg-surface-page"
                />
              </div>

              <p className="text-xs text-content-muted">
                عنوانی که در پنل مدیریت برای این مجوز نمایش داده می‌شود.
              </p>
            </div>

            {/* Description */}

            <div className="space-y-2">
              <label
                htmlFor="description"
                className="block text-sm font-DanaDemiBold text-content-secondary dark:text-content-primary"
              >
                توضیحات مجوز
                <span className="mr-1 text-xs font-normal text-content-muted">
                  (اختیاری)
                </span>
              </label>

              <div className="relative">
                <FileText
                  size={18}
                  className="absolute right-3.5 top-4 text-content-muted"
                />

                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  maxLength={1000}
                  value={fields.description}
                  onChange={handleChange}
                  placeholder="توضیح مختصری درباره کاربرد این مجوز بنویسید..."
                  className="w-full resize-y rounded-xl border border-border-default bg-surface-subtle py-3 pr-11 pl-4 text-sm leading-7 text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:bg-surface-raised focus:ring-4 focus:ring-elf/10 border-border-default dark:bg-surface-raised dark:text-content-primary dark:focus:bg-surface-page"
                />
              </div>
            </div>

            {/* Is System */}

            <div className="rounded-xl border border-border-default p-4 border-border-default">
              <label
                htmlFor="isSystem"
                className="flex cursor-pointer items-start gap-3"
              >
                <input
                  id="isSystem"
                  name="isSystem"
                  type="checkbox"
                  checked={fields.isSystem}
                  onChange={handleSystemChange}
                  className="mt-1 h-4 w-4 rounded border-border-default text-elf focus:ring-elf dark:border-border-default dark:bg-surface-raised"
                />

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <LockKeyhole
                      size={16}
                      className="text-elf dark:text-elf-400"
                    />

                    <span className="text-sm font-DanaDemiBold text-content-primary dark:text-content-primary">
                      مجوز سیستمی
                    </span>
                  </div>

                  <p className="mt-1 text-xs leading-6 text-content-muted dark:text-content-muted">
                    مجوز سیستمی قابل ویرایش نیست. این گزینه را فقط برای
                    مجوزهایی فعال کنید که بخشی از ساختار اصلی سیستم هستند.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Form Footer */}

          <div className="flex flex-col-reverse gap-3 border-t border-border-default bg-surface-subtle px-5 py-4 border-border-default dark:bg-surface-raised sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <Link
              href={PERMISSIONS_ROUTE}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border-default bg-surface-raised px-5 text-sm text-content-secondary transition hover:bg-surface-subtle border-border-default dark:bg-surface-page dark:text-content-primary dark:hover:bg-surface-muted"
            >
              <X size={17} />
              انصراف
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-elf px-6 text-sm font-DanaDemiBold text-white shadow-sm transition hover:bg-elf/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  در حال ثبت...
                </>
              ) : (
                <>
                  <Save size={17} />
                  ثبت مجوز جدید
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}