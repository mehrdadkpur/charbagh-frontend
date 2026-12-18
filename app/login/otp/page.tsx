"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { API_BASE_URL } from "@/lib/config";

function digits(value: string) { return value.replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\D/g, ""); }

export default function OtpLoginPage() {
  const router = useRouter();
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function sendCode() {
    const normalized = digits(mobile);
    if (busy || !/^09\d{9}$/.test(normalized)) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(API_BASE_URL.replace(/\/+$/, "") + "/api/auth/request-login-otp", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ mobile: normalized }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok && !(response.status === 429 && data.code === "OTP_COOLDOWN")) throw new Error(data.message || "ارسال کد ورود ناموفق بود.");
      setMobile(normalized); setSent(true);
      toast.success(response.status === 429 ? "کد قبلی هنوز معتبر است؛ همان کد را وارد کنید." : "در صورت فعال بودن حساب، کد ورود ارسال شده است.");
    } catch (e) { const message = e instanceof Error ? e.message : "خطا در ارسال کد."; setError(message); toast.error(message); }
    finally { setBusy(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !sent || code.length !== 6) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(API_BASE_URL.replace(/\/+$/, "") + "/api/auth/verify-login-otp", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ mobile: digits(mobile), code }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "کد ورود معتبر نیست.");
      if (!data.accessToken || !data.refreshToken || !data.userId || !data.branchId || !data.activeRoleId) throw new Error("پاسخ ورود از سرور معتبر نیست.");
      const previous = localStorage.getItem("activeContextUserId");
      if (previous !== data.userId) { localStorage.removeItem("preferredBranchId"); localStorage.removeItem("preferredUserBranchRoleId"); localStorage.removeItem("activeContextChosen"); }
      localStorage.setItem("activeContextUserId", data.userId);
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("currentBranchId", data.branchId);
      localStorage.setItem("activeRoleId", data.activeRoleId);
      localStorage.setItem("user", JSON.stringify({ userId: data.userId, firstName: data.firstName, lastName: data.lastName, mobile: data.mobile, fullName: data.fullName }));
      const requested = new URLSearchParams(window.location.search).get("returnUrl");
      const target = requested && requested.startsWith("/") && !requested.startsWith("//") ? requested : "/user/profile";
      toast.success("ورود با کد پیامکی انجام شد."); router.replace(target); router.refresh();
    } catch (e) { const message = e instanceof Error ? e.message : "ورود ناموفق بود."; setError(message); toast.error(message); }
    finally { setBusy(false); }
  }

  return <main dir="rtl" className="flex min-h-screen items-center justify-center bg-surface-page px-4 py-10"><section className="w-full max-w-md rounded-3xl border border-border-default bg-surface-raised p-7 shadow-xl"><p className="text-sm font-semibold text-elf">آموزشگاه موسیقی چهارباغ</p><h1 className="mt-3 text-2xl font-extrabold">ورود با کد پیامکی</h1><p className="mt-3 text-sm leading-7 text-content-secondary">برای ورود، کد یک‌بارمصرف به شماره موبایل حساب شما ارسال می‌شود.</p><form onSubmit={submit} className="mt-7 space-y-5"><div><label className="mb-2 block text-sm font-semibold">شماره موبایل</label><input value={mobile} onChange={e=>{setMobile(digits(e.target.value));setSent(false);setCode("");}} dir="ltr" inputMode="numeric" autoComplete="tel" placeholder="09123456789" required className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-left text-sm dark:bg-surface-page"/></div><button type="button" onClick={()=>void sendCode()} disabled={busy || !/^09\d{9}$/.test(digits(mobile))} className="w-full rounded-xl border border-elf/30 px-4 py-3 text-sm font-bold text-elf disabled:opacity-50">{busy ? "در حال ارسال..." : sent ? "ارسال مجدد کد" : "ارسال کد ورود"}</button>{sent && <div><label className="mb-2 block text-sm font-semibold">کد پیامکی</label><input value={code} onChange={e=>setCode(digits(e.target.value).slice(0,6))} dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required placeholder="------" className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-center text-lg tracking-[0.5em] dark:bg-surface-page"/></div>}{error && <p role="alert" className="rounded-xl bg-status-danger-bg p-3 text-sm text-status-danger">{error}</p>}{sent && <button type="submit" disabled={busy || code.length!==6} className="w-full rounded-xl bg-elf px-4 py-3 font-bold text-white disabled:opacity-50">{busy ? "در حال ورود..." : "تأیید و ورود"}</button>}</form><div className="mt-6 flex justify-between text-sm"><Link href="/login" className="text-elf">ورود با رمز عبور</Link><Link href="/register" className="text-elf">ساخت حساب جدید</Link></div></section></main>;
}
