"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, KeyRound, ShieldCheck, LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";

const fieldClass = "mt-2 h-12 w-full rounded-xl border border-border-default bg-surface-subtle px-3 text-sm text-content-primary outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/10 border-border-default dark:bg-surface-page dark:text-white";

function clearSession() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("currentBranchId");
}

export default function ProfileSecurityPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    if (newPassword.length < 12 || newPassword.length > 128) {
      toast.error("رمز جدید باید حداقل ۱۲ و حداکثر ۱۲۸ کاراکتر باشد.");
      return;
    }
    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) ||
        !/[0-9]/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) {
      toast.error("رمز جدید باید شامل حروف بزرگ و کوچک انگلیسی، عدد و نماد باشد.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("تکرار رمز جدید با رمز واردشده یکسان نیست.");
      return;
    }

    setSaving(true);
    try {
      await apiFetch<void>("/api/Profile/change-password", {
        method: "POST",
        includeBranch: false,
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      clearSession();
      toast.success("رمز عبور تغییر کرد. برای ادامه دوباره وارد شوید.");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تغییر رمز عبور ناموفق بود.");
      setSaving(false);
    }
  }

  return (
    <main dir="rtl" className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header>
          <div className="mb-2 flex items-center gap-2 text-sm text-content-muted">
            <Link href="/dashboard/profile" className="hover:text-elf">پروفایل من</Link>
            <span>/</span><span>امنیت حساب</span>
          </div>
          <h1 className="text-2xl font-bold text-content-primary dark:text-white sm:text-3xl">امنیت حساب</h1>
          <p className="mt-2 text-sm leading-6 text-content-muted dark:text-content-muted">مدیریت رمز عبور و محافظت از دسترسی به حساب کاربری</p>
        </header>

        <section className="rounded-2xl border border-border-default bg-white p-5 shadow-sm border-border-default dark:bg-surface-page sm:p-6">
          <div className="mb-5 flex items-start gap-3 border-b border-border-default pb-4 border-border-default">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf"><ShieldCheck size={21} /></span>
            <div>
              <h2 className="font-semibold text-content-primary dark:text-white">تغییر رمز عبور</h2>
              <p className="mt-1 text-sm leading-6 text-content-muted dark:text-content-muted">برای تغییر رمز، ابتدا رمز فعلی را وارد کنید. پس از تغییر رمز، تمام نشست‌های قبلی باطل می‌شوند و باید دوباره وارد شوید.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block text-sm font-medium text-content-secondary dark:text-content-primary">
              رمز عبور فعلی
              <div className="relative">
                <input required autoComplete="current-password" type={showCurrent ? "text" : "password"} value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className={fieldClass + " pl-12"} />
                <button type="button" onClick={() => setShowCurrent((value) => !value)} aria-label={showCurrent ? "پنهان کردن رمز فعلی" : "نمایش رمز فعلی"} className="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted">{showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </label>

            <label className="block text-sm font-medium text-content-secondary dark:text-content-primary">
              رمز عبور جدید
              <div className="relative">
                <input required minLength={12} maxLength={128} autoComplete="new-password" type={showNew ? "text" : "password"} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className={fieldClass + " pl-12"} />
                <button type="button" onClick={() => setShowNew((value) => !value)} aria-label={showNew ? "پنهان کردن رمز جدید" : "نمایش رمز جدید"} className="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted">{showNew ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              <span className="mt-2 block text-xs font-normal leading-6 text-content-muted">حداقل ۱۲ کاراکتر، شامل حروف بزرگ و کوچک انگلیسی، عدد و نماد.</span>
            </label>

            <label className="block text-sm font-medium text-content-secondary dark:text-content-primary">
              تکرار رمز عبور جدید
              <input required minLength={12} maxLength={128} autoComplete="new-password" type={showNew ? "text" : "password"} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className={fieldClass} />
            </label>

            <div className="rounded-xl border border-status-warning/30 bg-status-warning-bg p-4 text-sm leading-7 text-status-warning dark:border-status-warning/30 dark:bg-status-warning-bg dark:text-status-warning">
              <div className="flex items-center gap-2 font-semibold"><LogOut size={17} />خروج از تمام نشست‌ها</div>
              <p className="mt-1 text-xs">پس از تغییر موفق رمز، توکن‌های دسترسی و تمدید قبلی بی‌اعتبار می‌شوند و به صفحه ورود منتقل خواهید شد.</p>
            </div>

            <div className="flex flex-col-reverse justify-between gap-3 border-t border-border-default pt-5 border-border-default sm:flex-row">
              <Link href="/dashboard/profile" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm font-medium text-content-secondary hover:bg-surface-subtle border-border-default dark:text-content-primary dark:hover:bg-surface-muted"><ArrowRight size={16} />بازگشت به پروفایل</Link>
              <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-elf/90 disabled:cursor-not-allowed disabled:opacity-60"><KeyRound size={17} />{saving ? "در حال تغییر رمز..." : "تغییر رمز عبور"}</button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
