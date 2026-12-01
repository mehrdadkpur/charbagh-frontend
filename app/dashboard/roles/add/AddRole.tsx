"use client";

import { ChangeEvent, FormEvent, useState } from "react";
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
} from "lucide-react";

import { ApiError, apiFetch } from "@/lib/apiFetch";

interface CreateRoleFormValues {
  name: string;
  displayName: string;
  description: string;
}

interface CreateRoleResponse {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  isActive: boolean;
  isSystem: boolean;
}

const initialState: CreateRoleFormValues = {
  name: "",
  displayName: "",
  description: "",
};

export default function AddRole() {
  const router = useRouter();

  const [fields, setFields] =
    useState<CreateRoleFormValues>(initialState);

  const [loading, setLoading] = useState(false);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFields((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) return;

    const name = fields.name.trim();
    const displayName = fields.displayName.trim();
    const description = fields.description.trim();

    if (!displayName) {
      toast.error("نام نمایشی نقش را وارد کنید.");
      return;
    }

    if (!name) {
      toast.error("نام فنی نقش را وارد کنید.");
      return;
    }

    if (name.length > 100) {
      toast.error("نام فنی نقش نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.");
      return;
    }

    if (displayName.length > 150) {
      toast.error("نام نمایشی نمی‌تواند بیشتر از ۱۵۰ کاراکتر باشد.");
      return;
    }

    const payload = {
      name,
      displayName,
      description: description || null,
    };

    try {
      setLoading(true);

      const result = await apiFetch<CreateRoleResponse>(
        "/api/roles",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      toast.success("نقش جدید با موفقیت ایجاد شد.");

      router.push("/dashboard/roles");
      router.refresh();
    } catch (error) {
      console.error("Error creating role:", error);

      if (error instanceof ApiError) {
        if (error.status === 400) {
          toast.error(
            error.message || "اطلاعات واردشده معتبر نیست."
          );
          return;
        }

        if (error.status === 409) {
          toast.error(
            error.message || "نقشی با این نام قبلاً ثبت شده است."
          );
          return;
        }

        if (error.status === 403) {
          toast.error("شما مجوز ایجاد نقش را ندارید.");
          return;
        }

        toast.error(
          error.message || "ایجاد نقش با خطا مواجه شد."
        );
        return;
      }

      toast.error("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  };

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
              href="/dashboard/roles"
              className="transition hover:text-elf dark:hover:text-elf-400"
            >
              مدیریت نقش‌ها
            </Link>

            <span>/</span>

            <span className="text-content-secondary dark:text-content-primary">
              افزودن نقش
            </span>
          </div>

          <h1 className="text-2xl font-MorabbaBold text-content-primary dark:text-content-primary">
            افزودن نقش جدید
          </h1>

          <p className="mt-2 text-sm leading-7 text-content-muted dark:text-content-muted">
            اطلاعات نقش جدید را وارد کنید تا در سیستم ثبت شود.
          </p>
        </div>

        <Link
          href="/dashboard/roles"
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-border-default bg-surface-raised px-4 py-3 text-sm text-content-secondary transition hover:bg-surface-subtle border-border-default dark:bg-surface-page dark:text-content-primary dark:hover:bg-surface-muted sm:self-auto"
        >
          <ArrowRight size={17} />
          بازگشت به فهرست
        </Link>
      </div>

      {/* Information */}
      <div className="flex items-start gap-3 rounded-2xl border border-elf/20 bg-elf/10/70 p-4 dark:border-elf/30 dark:bg-elf/15">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf dark:bg-elf/100/10 dark:text-elf-400">
          <Info size={19} />
        </div>

        <div>
          <p className="text-sm font-DanaDemiBold text-elf dark:text-elf-400">
            درباره ایجاد نقش
          </p>

          <p className="mt-1 text-xs leading-7 text-elf/80 dark:text-elf-400/80">
            نقش جدید به‌صورت فعال و غیراسیستمی ایجاد می‌شود.
            پس از ثبت نقش، می‌توانید آن را به کاربران و شعبه‌ها
            اختصاص دهید.
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm border-border-default dark:bg-surface-page">
          {/* Form Header */}
          <div className="flex items-center gap-3 border-b border-border-default px-5 py-5 border-border-default sm:px-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-elf/10 text-elf dark:bg-elf/100/10 dark:text-elf-400">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h2 className="font-DanaDemiBold text-content-primary dark:text-content-primary">
                اطلاعات نقش
              </h2>

              <p className="mt-1 text-xs text-content-muted dark:text-content-muted">
                فیلدهای ستاره‌دار الزامی هستند.
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-6 p-5 sm:p-6">
            {/* Display Name */}
            <div className="space-y-2">
              <label
                htmlFor="displayName"
                className="block text-sm font-DanaDemiBold text-content-secondary dark:text-content-primary"
              >
                نام نمایشی نقش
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
                  placeholder="مثلاً مدیر شعبه"
                  className="h-12 w-full rounded-xl border border-border-default bg-surface-subtle pr-11 pl-4 text-sm text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:bg-surface-raised focus:ring-4 focus:ring-elf/10 border-border-default dark:bg-surface-raised dark:text-content-primary dark:focus:bg-surface-page"
                />
              </div>

              <p className="text-xs text-content-muted">
                نامی که در پنل مدیریت به کاربران نمایش داده می‌شود.
              </p>
            </div>

            {/* Technical Name */}
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="block text-sm font-DanaDemiBold text-content-secondary dark:text-content-primary"
              >
                نام فنی نقش
                <span className="mr-1 text-status-danger">*</span>
              </label>

              <div className="relative">
                <KeyRound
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
                  placeholder="BranchManager"
                  className="h-12 w-full rounded-xl border border-border-default bg-surface-subtle pr-11 pl-4 text-left text-sm text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:bg-surface-raised focus:ring-4 focus:ring-elf/10 border-border-default dark:bg-surface-raised dark:text-content-primary dark:focus:bg-surface-page"
                />
              </div>

              <p className="text-xs leading-6 text-content-muted">
                نام فنی برای استفاده در منطق برنامه و کنترل دسترسی است.
                بهتر است از نام‌های انگلیسی و بدون فاصله استفاده کنید.
              </p>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label
                htmlFor="description"
                className="block text-sm font-DanaDemiBold text-content-secondary dark:text-content-primary"
              >
                توضیحات نقش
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
                  value={fields.description}
                  onChange={handleChange}
                  placeholder="توضیح مختصری درباره مسئولیت‌ها و کاربرد این نقش بنویسید..."
                  className="w-full resize-y rounded-xl border border-border-default bg-surface-subtle py-3 pr-11 pl-4 text-sm leading-7 text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:bg-surface-raised focus:ring-4 focus:ring-elf/10 border-border-default dark:bg-surface-raised dark:text-content-primary dark:focus:bg-surface-page"
                />
              </div>
            </div>
          </div>

          {/* Form Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-border-default bg-surface-subtle px-5 py-4 border-border-default dark:bg-surface-raised sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <Link
              href="/dashboard/roles"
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
                  ثبت نقش جدید
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}