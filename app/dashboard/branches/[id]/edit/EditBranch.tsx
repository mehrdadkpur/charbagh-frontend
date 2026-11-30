"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  MapPin,
  Phone,
  Hash,
  Save,
  RotateCcw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Info,
  Power,
  PowerOff,
  ShieldCheck,
} from "lucide-react";

import { ApiError, apiFetch } from "@/lib/apiFetch";

interface IBranch {
  id: string;
  name: string;
  code: string | null;
  phoneNumber: string | null;
  address: string | null;
  isActive: boolean;
}

interface IBranchForm {
  name: string;
  code: string;
  phoneNumber: string;
  address: string;
}

const BRANCHES_ROUTE = "/dashboard/branches";

const EMPTY_FORM: IBranchForm = {
  name: "",
  code: "",
  phoneNumber: "",
  address: "",
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message || "خطایی در ارتباط با سرور رخ داد.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "خطای غیرمنتظره‌ای رخ داد.";
}

export default function EditBranchPage() {
  const router = useRouter();
  const params = useParams();

  const branchId = params.id as string;

  const [branch, setBranch] = useState<IBranch | null>(null);
  const [form, setForm] = useState<IBranchForm>(EMPTY_FORM);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof IBranchForm, string>>
  >({});

  const loadBranch = useCallback(async () => {
    if (!branchId) {
      setError("شناسه شعبه معتبر نیست.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await apiFetch<IBranch>(
        `/api/branches/${branchId}`
      );

      setBranch(result);

      setForm({
        name: result.name ?? "",
        code: result.code ?? "",
        phoneNumber: result.phoneNumber ?? "",
        address: result.address ?? "",
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    loadBranch();
  }, [loadBranch]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));

    setSuccess("");
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof IBranchForm, string>> = {};

    if (!form.name.trim()) {
      errors.name = "نام شعبه الزامی است.";
    } else if (form.name.trim().length > 150) {
      errors.name = "نام شعبه نمی‌تواند بیشتر از ۱۵۰ کاراکتر باشد.";
    }

    if (form.code.trim().length > 50) {
      errors.code = "کد شعبه نمی‌تواند بیشتر از ۵۰ کاراکتر باشد.";
    }

    if (form.phoneNumber.trim().length > 30) {
      errors.phoneNumber = "شماره تماس نمی‌تواند بیشتر از ۳۰ کاراکتر باشد.";
    }

    if (form.address.trim().length > 500) {
      errors.address = "آدرس نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!branch) return;
    if (!validate()) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const updatedBranch = await apiFetch<IBranch>(
        `/api/branches/${branch.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            id: branch.id,
            name: form.name.trim(),
            code: form.code.trim() || null,
            phoneNumber: form.phoneNumber.trim() || null,
            address: form.address.trim() || null,
          }),
        }
      );

      setBranch((previous) =>
        previous ? { ...previous, ...updatedBranch } : updatedBranch
      );

      setForm({
        name: updatedBranch.name ?? "",
        code: updatedBranch.code ?? "",
        phoneNumber: updatedBranch.phoneNumber ?? "",
        address: updatedBranch.address ?? "",
      });

      setSuccess("تغییرات شعبه با موفقیت ذخیره شد.");

      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!branch) return;

    setForm({
      name: branch.name ?? "",
      code: branch.code ?? "",
      phoneNumber: branch.phoneNumber ?? "",
      address: branch.address ?? "",
    });

    setFieldErrors({});
    setError("");
    setSuccess("");
  };

  const handleStatusChange = async () => {
    if (!branch) return;

    const action = branch.isActive ? "deactivate" : "activate";

    setChangingStatus(true);
    setError("");
    setSuccess("");

    try {
      const updatedBranch = await apiFetch<IBranch>(
        `/api/branches/${branch.id}/${action}`,
        { method: "PATCH" }
      );

      setBranch((previous) =>
        previous ? { ...previous, ...updatedBranch } : updatedBranch
      );

      setSuccess(
        updatedBranch.isActive
          ? "شعبه با موفقیت فعال شد."
          : "شعبه با موفقیت غیرفعال شد."
      );

      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setChangingStatus(false);
    }
  };

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-sm text-content-primary outline-none transition placeholder:text-content-muted dark:bg-surface-page dark:text-content-primary dark:placeholder:text-content-muted ${
      hasError
        ? "border-status-danger/50 focus:border-status-danger focus:ring-4 focus:ring-status-danger/10 dark:border-status-danger/50 dark:focus:ring-status-danger/10"
        : "border-border-default focus:border-elf-700 focus:ring-4 focus:ring-elf-100 border-border-default dark:focus:border-elf-300 dark:focus:ring-elf-900"
    }`;

  const FieldError = ({ message }: { message?: string }) => {
    if (!message) return null;

    return (
      <p className="mt-2 flex items-center gap-1.5 text-sm text-status-danger dark:text-status-danger">
        <AlertCircle size={15} />
        {message}
      </p>
    );
  };

  const StatusBadge = ({ isActive }: { isActive: boolean }) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
        isActive
          ? "bg-elf-100 text-elf-900 dark:bg-elf-900 dark:text-elf-100"
          : "bg-surface-muted text-content-secondary dark:bg-surface-raised dark:text-content-secondary"
      }`}
    >
      {isActive ? <CheckCircle2 size={14} /> : <PowerOff size={14} />}
      {isActive ? "فعال" : "غیرفعال"}
    </span>
  );

  // Loading
  if (loading) {
    return (
      <div
        dir="rtl"
        className="flex min-h-[420px] items-center justify-center bg-surface-subtle dark:bg-surface-page"
      >
        <div className="flex flex-col items-center gap-3 text-content-muted dark:text-content-muted">
          <Loader2
            className="animate-spin text-elf-700 dark:text-elf-300"
            size={34}
          />
          <span>در حال دریافت اطلاعات شعبه...</span>
        </div>
      </div>
    );
  }

  // Error / Not Found
  if (error && !branch) {
    return (
      <div
        dir="rtl"
        className="mx-auto max-w-3xl bg-surface-subtle p-6 dark:bg-surface-page"
      >
        <div className="rounded-2xl border border-status-danger/30 bg-status-danger-bg p-6 dark:border-status-danger/30 dark:bg-status-danger-bg">
          <div className="flex items-center gap-3 text-status-danger dark:text-status-danger">
            <AlertCircle size={24} />
            <h2 className="font-semibold">
              دریافت اطلاعات شعبه ناموفق بود
            </h2>
          </div>

          <p className="mt-3 text-sm text-status-danger dark:text-status-danger">
            {error}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={loadBranch}
              className="rounded-xl bg-status-danger-solid px-4 py-2.5 text-sm font-medium text-white transition hover:brightness-95"
            >
              تلاش مجدد
            </button>

            <Link
              href={BRANCHES_ROUTE}
              className="rounded-xl border border-border-default bg-white px-4 py-2.5 text-sm font-medium text-content-secondary transition hover:bg-surface-subtle border-border-default dark:bg-surface-page dark:text-content-primary dark:hover:bg-surface-muted"
            >
              بازگشت به شعب
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!branch) {
    return (
      <div
        dir="rtl"
        className="mx-auto max-w-3xl bg-surface-subtle p-6 dark:bg-surface-page"
      >
        <div className="rounded-2xl border border-border-default bg-white p-8 text-center border-border-default dark:bg-surface-page">
          <Building2
            className="mx-auto text-content-muted dark:text-content-muted"
            size={40}
          />

          <h2 className="mt-4 text-lg font-semibold text-content-primary dark:text-content-primary">
            شعبه موردنظر پیدا نشد
          </h2>

          <p className="mt-2 text-sm text-content-muted dark:text-content-muted">
            ممکن است شعبه حذف شده باشد یا شناسه آن معتبر نباشد.
          </p>

          <Link
            href={BRANCHES_ROUTE}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-elf-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-elf-700 dark:bg-elf-700 dark:hover:bg-elf-900"
          >
            <ArrowRight size={16} />
            بازگشت به فهرست شعب
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="mx-auto max-w-5xl space-y-6 bg-surface-subtle p-4 dark:bg-surface-page sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-content-muted dark:text-content-muted">
            <Link
              href={BRANCHES_ROUTE}
              className="transition hover:text-elf-700 dark:hover:text-elf-300"
            >
              شعب
            </Link>
            <ArrowRight size={14} />
            <span>ویرایش شعبه</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-elf-100 p-3 text-elf-900 dark:bg-elf-900 dark:text-elf-100">
              <Building2 size={26} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-content-primary dark:text-content-primary">
                ویرایش شعبه
              </h1>

              <p className="mt-1 text-sm text-content-muted dark:text-content-muted">
                اطلاعات و وضعیت شعبه {branch.name} را مدیریت کنید.
              </p>
            </div>
          </div>
        </div>

        <Link
          href={BRANCHES_ROUTE}
          className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-white px-4 py-2.5 text-sm font-medium text-content-secondary transition hover:bg-surface-subtle border-border-default dark:bg-surface-page dark:text-content-primary dark:hover:bg-surface-muted"
        >
          <ArrowRight size={16} />
          بازگشت به شعب
        </Link>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-status-danger/30 bg-status-danger-bg p-4 text-sm text-status-danger dark:border-status-danger/30 dark:bg-status-danger-bg dark:text-status-danger">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-status-success/30 bg-status-success-bg p-4 text-sm text-status-success dark:border-status-success/30 dark:bg-status-success-bg dark:text-status-success">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Form */}
        <section className="overflow-hidden rounded-2xl border border-border-default bg-white shadow-sm border-border-default dark:bg-surface-page">
          <div className="border-b border-border-default bg-surface-subtle px-6 py-5 border-border-default dark:bg-surface-raised">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white p-2.5 text-elf-900 shadow-sm dark:bg-surface-raised dark:text-elf-300">
                <Building2 size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-content-primary dark:text-content-primary">
                  اطلاعات اصلی شعبه
                </h2>

                <p className="mt-1 text-sm text-content-muted dark:text-content-muted">
                  مشخصات شعبه را ویرایش کنید.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 flex items-center gap-2 text-sm font-medium text-content-secondary dark:text-content-secondary"
              >
                <Building2 size={16} className="text-content-muted" />
                نام شعبه
                <span className="text-status-danger">*</span>
              </label>

              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                maxLength={150}
                placeholder="مثلاً شعبه مرکزی"
                className={inputClass(!!fieldErrors.name)}
              />

              <FieldError message={fieldErrors.name} />
            </div>

            {/* Code */}
            <div>
              <label
                htmlFor="code"
                className="mb-2 flex items-center gap-2 text-sm font-medium text-content-secondary dark:text-content-secondary"
              >
                <Hash size={16} className="text-content-muted" />
                کد شعبه
                <span className="text-xs font-normal text-content-muted">
                  (اختیاری)
                </span>
              </label>

              <input
                id="code"
                name="code"
                value={form.code}
                onChange={handleChange}
                maxLength={50}
                placeholder="مثلاً BR-001"
                className={inputClass(!!fieldErrors.code)}
              />

              <FieldError message={fieldErrors.code} />
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phoneNumber"
                className="mb-2 flex items-center gap-2 text-sm font-medium text-content-secondary dark:text-content-secondary"
              >
                <Phone size={16} className="text-content-muted" />
                شماره تماس
                <span className="text-xs font-normal text-content-muted">
                  (اختیاری)
                </span>
              </label>

              <input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                dir="ltr"
                value={form.phoneNumber}
                onChange={handleChange}
                maxLength={30}
                placeholder="02112345678"
                className={`${inputClass(!!fieldErrors.phoneNumber)} text-left`}
              />

              <FieldError message={fieldErrors.phoneNumber} />
            </div>

            {/* Address */}
            <div className="md:col-span-2">
              <label
                htmlFor="address"
                className="mb-2 flex items-center gap-2 text-sm font-medium text-content-secondary dark:text-content-secondary"
              >
                <MapPin size={16} className="text-content-muted" />
                آدرس شعبه
                <span className="text-xs font-normal text-content-muted">
                  (اختیاری)
                </span>
              </label>

              <textarea
                id="address"
                name="address"
                value={form.address}
                onChange={handleChange}
                rows={4}
                maxLength={500}
                placeholder="آدرس کامل شعبه را وارد کنید..."
                className={inputClass(!!fieldErrors.address)}
              />

              <FieldError message={fieldErrors.address} />
            </div>
          </div>
        </section>

        {/* Branch Status */}
        <section className="rounded-2xl border border-border-default bg-white p-6 shadow-sm border-border-default dark:bg-surface-page">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-elf-100 p-2.5 text-elf-900 dark:bg-elf-900 dark:text-elf-100">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-content-primary dark:text-content-primary">
                  وضعیت شعبه
                </h2>

                <p className="mt-1 text-sm text-content-muted dark:text-content-muted">
                  وضعیت فعالیت این شعبه را مدیریت کنید.
                </p>

                <div className="mt-3">
                  <StatusBadge isActive={branch.isActive} />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStatusChange}
              disabled={changingStatus}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                branch.isActive
                  ? "border border-status-danger/30 bg-status-danger-bg text-status-danger hover:bg-status-danger-bg dark:border-status-danger/30 dark:bg-status-danger-bg dark:text-status-danger dark:hover:bg-status-danger-bg"
                  : "bg-elf-900 text-white hover:bg-elf-700 dark:bg-elf-700 dark:hover:bg-elf-900"
              }`}
            >
              {changingStatus ? (
                <Loader2 size={16} className="animate-spin" />
              ) : branch.isActive ? (
                <PowerOff size={16} />
              ) : (
                <Power size={16} />
              )}

              {branch.isActive ? "غیرفعال کردن شعبه" : "فعال کردن شعبه"}
            </button>
          </div>
        </section>

        {/* Information */}
        <div className="flex items-start gap-3 rounded-xl border border-elf-300 bg-elf-100/70 p-4 dark:border-elf-700 dark:bg-elf-900/40">
          <Info size={19} className="mt-0.5 shrink-0 text-elf-700 dark:text-elf-300" />

          <p className="text-sm leading-7 text-elf-900/80 dark:text-elf-100/80">
            غیرفعال کردن شعبه، وضعیت آن را تغییر می‌دهد؛ اما اطلاعات شعبه
            حذف نمی‌شود. برای استفاده مجدد، می‌توانید آن را فعال کنید.
          </p>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-default bg-white p-4 shadow-sm border-border-default dark:bg-surface-page">
          <Link
            href={BRANCHES_ROUTE}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-content-secondary transition hover:bg-surface-muted dark:text-content-secondary dark:hover:bg-surface-muted"
          >
            انصراف
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-white px-4 py-2.5 text-sm font-medium text-content-secondary transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50 border-border-default dark:bg-surface-page dark:text-content-primary dark:hover:bg-surface-muted"
            >
              <RotateCcw size={16} />
              بازگردانی تغییرات
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-elf-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-elf-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-elf-700 dark:hover:bg-elf-900"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}