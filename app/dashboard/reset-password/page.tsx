"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { Copy, KeyRound, Search, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";

type UserLookup = {
  id: string;
  firstName: string;
  lastName: string;
  mobile: string;
  nationalIdentificationNumber: string;
  email: string | null;
  status: number;
};

type ResetPasswordResponse = {
  userId: string;
  temporaryPassword: string;
};

export default function AdminResetPasswordPage() {
  const [nationalCode, setNationalCode] = useState("");
  const [user, setUser] = useState<UserLookup | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [searching, setSearching] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSearch = async () => {
    const normalizedCode = nationalCode.trim();

    if (!normalizedCode) {
      toast.error("لطفاً کد ملی را وارد کنید.");
      return;
    }

    setSearching(true);
    setUser(null);
    setTemporaryPassword("");

    try {
      const result = await apiFetch<UserLookup>(
        `/api/Users/${encodeURIComponent(normalizedCode)}`
      );
      setUser(result);
      toast.success("حساب کاربری پیدا شد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "جست‌وجوی کاربر ناموفق بود.");
    } finally {
      setSearching(false);
    }
  };

  const handleReset = async () => {
    if (!user) return;

    const confirmation = await Swal.fire({
      title: "بازیابی رمز عبور",
      text: `رمز عبور حساب ${user.firstName} ${user.lastName} با یک رمز موقت تصادفی و قوی جایگزین می‌شود. نشست‌های تمدیدشونده قبلی نیز باطل خواهند شد.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "بازیابی رمز عبور",
      cancelButtonText: "انصراف",
      confirmButtonColor: getComputedStyle(document.documentElement).getPropertyValue("--status-warning").trim() || "var(--status-warning)",
    });

    if (!confirmation.isConfirmed) return;

    setResetting(true);
    setTemporaryPassword("");

    try {
      const result = await apiFetch<ResetPasswordResponse>(
        `/api/Users/${user.id}/reset-password`,
        { method: "POST" }
      );

      setTemporaryPassword(result.temporaryPassword);
      toast.success("رمز موقت با موفقیت تولید شد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "بازیابی رمز عبور ناموفق بود.");
    } finally {
      setResetting(false);
    }
  };

  const copyTemporaryPassword = async () => {
    if (!temporaryPassword) return;

    try {
      await navigator.clipboard.writeText(temporaryPassword);
      toast.success("رمز موقت کپی شد.");
    } catch {
      toast.error("کپی خودکار در دسترس نیست؛ رمز را دستی کپی کنید.");
    }
  };

  return (
    <main dir="rtl" className="mx-auto mt-8 w-full max-w-2xl space-y-6 px-4 pb-10">
      <header className="text-center">
        <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-elf/10 text-elf">
          <KeyRound size={26} />
        </div>
        <h1 className="text-2xl font-bold text-content-primary dark:text-content-primary">بازیابی رمز عبور کاربران</h1>
        <p className="mt-2 text-sm leading-7 text-content-muted dark:text-content-muted">
          کد ملی کاربر را جست‌وجو کنید و در صورت داشتن مجوز مدیریتی، برای حساب او رمز موقت جدید بسازید.
        </p>
      </header>

      <section className="space-y-4 rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm border-border-default dark:bg-surface-page">
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-content-secondary dark:text-content-primary">کد ملی کاربر</span>
          <input
            value={nationalCode}
            onChange={(event) => {
              setNationalCode(event.target.value);
              setUser(null);
              setTemporaryPassword("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") void handleSearch();
            }}
            inputMode="numeric"
            autoComplete="off"
            placeholder="کد ملی را وارد کنید"
            className="min-h-11 w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:ring-4 focus:ring-elf/10"
          />
        </label>

        <button
          type="button"
          onClick={() => void handleSearch()}
          disabled={searching}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-elf px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Search size={17} />
          {searching ? "در حال جست‌وجو..." : "جست‌وجوی کاربر"}
        </button>
      </section>

      {user && (
        <section className="space-y-4 rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm border-border-default dark:bg-surface-page">
          <div className="flex items-center gap-2 text-sm font-bold text-content-primary dark:text-content-primary">
            <ShieldCheck size={18} className="text-status-success" />
            حساب کاربری پیدا شد
          </div>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-surface-subtle p-3 dark:bg-surface-page">
              <dt className="text-xs text-content-muted">نام و نام خانوادگی</dt>
              <dd className="mt-1 text-sm font-semibold text-content-primary dark:text-content-primary">{user.firstName} {user.lastName}</dd>
            </div>
            <div className="rounded-xl bg-surface-subtle p-3 dark:bg-surface-page">
              <dt className="text-xs text-content-muted">کد ملی</dt>
              <dd className="mt-1 text-sm font-semibold text-content-primary dark:text-content-primary">{user.nationalIdentificationNumber}</dd>
            </div>
            <div className="rounded-xl bg-surface-subtle p-3 dark:bg-surface-page">
              <dt className="text-xs text-content-muted">شماره همراه</dt>
              <dd className="mt-1 text-sm text-content-primary dark:text-content-primary">{user.mobile}</dd>
            </div>
            <div className="rounded-xl bg-surface-subtle p-3 dark:bg-surface-page">
              <dt className="text-xs text-content-muted">ایمیل</dt>
              <dd className="mt-1 text-sm text-content-primary dark:text-content-primary">{user.email || "ثبت نشده"}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={resetting}
            className="min-h-11 w-full rounded-xl bg-elf px-4 py-3 text-sm font-semibold text-white transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resetting ? "در حال بازیابی..." : "تولید رمز عبور موقت"}
          </button>

          {temporaryPassword && (
            <div className="space-y-3 rounded-xl border border-status-warning/30 bg-status-warning-bg p-4">
              <p className="text-sm font-bold text-status-warning dark:text-status-warning">رمز موقت جدید — فقط همین یک‌بار نمایش داده می‌شود</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <code dir="ltr" className="min-w-0 flex-1 break-all rounded-lg bg-surface-raised px-3 py-3 text-center text-sm text-content-primary dark:bg-surface-page dark:text-content-primary">
                  {temporaryPassword}
                </code>
                <button
                  type="button"
                  onClick={() => void copyTemporaryPassword()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-elf px-4 py-3 text-sm font-semibold text-white hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20"
                >
                  <Copy size={16} />
                  کپی رمز
                </button>
              </div>
              <p className="text-xs leading-6 text-status-warning dark:text-status-warning">
                این رمز را از مسیر امن به صاحب حساب تحویل دهید. کد ملی کاربر به‌عنوان رمز عبور استفاده نمی‌شود.
              </p>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
