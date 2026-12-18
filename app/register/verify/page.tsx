
"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  LoaderCircle,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { API_BASE_URL } from "@/lib/config";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";

interface VerifyResponse {
  userId: string;
  branchId: string;
  activeRoleId: string;
  firstName: string;
  lastName: string;
  mobile: string;
  fullName: string;
  accessToken: string;
  refreshToken: string;
}

export default function VerifyRegistrationPage() {
  const router = useRouter();

  const [mobile, setMobile] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [address, setAddress] = useState("");
  const [guardianFirstName, setGuardianFirstName] = useState("");
  const [guardianLastName, setGuardianLastName] = useState("");
  const [guardianMobile, setGuardianMobile] = useState("");
  const [guardianGender, setGuardianGender] = useState("");
  const [guardianRelationship, setGuardianRelationship] = useState("");
  const [guardianCode, setGuardianCode] = useState("");
  const [guardianOtpSent, setGuardianOtpSent] = useState(false);
  const [sendingGuardianOtp, setSendingGuardianOtp] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(60);

  useEffect(() => {
    document.title = "تأیید شماره موبایل | آموزشگاه موسیقی چهارباغ";

    const savedMobile = sessionStorage.getItem("registrationMobile");

    if (!savedMobile) {
      router.replace("/register");
      return;
    }

    setMobile(savedMobile);
  }, [router]);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = window.setTimeout(() => {
      setSecondsLeft((previous) => previous - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  function normalizeDigits(value: string): string {
    return value
      .replace(/[۰-۹]/g, (digit) =>
        String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)),
      )
      .replace(/[٠-٩]/g, (digit) =>
        String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)),
      );
  }

  function handleCodeChange(event: ChangeEvent<HTMLInputElement>) {
    const digits = normalizeDigits(event.target.value)
      .replace(/\D/g, "")
      .slice(0, 6);

    setCode(digits);
    setError("");
  }

  const isMinor = (() => {
    if (!birthDate) return false;
    const parsed = new Date(birthDate + "T00:00:00Z");
    if (Number.isNaN(parsed.getTime())) return false;
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    const year = Number(parts.find(part => part.type === "year")?.value);
    const month = Number(parts.find(part => part.type === "month")?.value);
    const day = Number(parts.find(part => part.type === "day")?.value);
    let age = year - parsed.getUTCFullYear();
    if (month - 1 < parsed.getUTCMonth() || (month - 1 === parsed.getUTCMonth() && day < parsed.getUTCDate())) age--;
    return age < 18;
  })();

  async function sendGuardianOtp() {
    const normalized = normalizeDigits(guardianMobile).trim();
    if (sendingGuardianOtp || !/^09\d{9}$/.test(normalized) || normalized === mobile) return;
    setSendingGuardianOtp(true); setError("");
    try {
      const response = await fetch(API_BASE_URL.replace(/\/+$/, "") + "/api/auth/register-guardian-otp", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ mobile: normalized }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok && !(response.status === 429 && result.code === "OTP_COOLDOWN")) throw new Error(result.message || "ارسال کد والد ناموفق بود.");
      setGuardianOtpSent(true);
      toast.success(response.status === 429 ? "کد قبلی والد هنوز معتبر است؛ همان کد را وارد کنید." : "کد تأیید به موبایل والد ارسال شد.");
    } catch (e) { const message = e instanceof Error ? e.message : "ارسال کد والد ناموفق بود."; setError(message); toast.error(message); }
    finally { setSendingGuardianOtp(false); }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const minor = isMinor;
    if (loading || code.length !== 6 || !mobile || !firstName.trim() || !lastName.trim() || !birthDate || gender === "" ||
      (minor && (!guardianFirstName.trim() || !guardianLastName.trim() || !/^09\d{9}$/.test(normalizeDigits(guardianMobile)) ||
        normalizeDigits(guardianMobile) === mobile || guardianGender === "" || guardianRelationship === "" || guardianCode.length !== 6 || !guardianOtpSent))) return;

    setLoading(true);
    setError("");

    try {
      const baseUrl = API_BASE_URL.replace(/\/+$/, "");

      // این مسیر و نام فیلدها باید با قرارداد واقعی بک‌اند هماهنگ باشند.
      const response = await fetch(`${baseUrl}/api/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          mobile,
          code,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          password: null, nationalityId: null, nationalIdentificationNumber: null,
          gender: Number(gender), email: email.trim() || null, birthDate, address: address.trim() || null,
          guardianFirstName: minor ? guardianFirstName.trim() : null,
          guardianLastName: minor ? guardianLastName.trim() : null,
          guardianMobile: minor ? normalizeDigits(guardianMobile).trim() : null,
          guardianGender: minor ? Number(guardianGender) : null,
          guardianRelationship: minor ? Number(guardianRelationship) : null,
          guardianCode: minor ? guardianCode : null,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(
          payload?.message || "تأیید شماره موبایل ناموفق بود. دوباره تلاش کنید.",
        );
      }

      const data: VerifyResponse = await response.json();

      if (!data.accessToken || !data.refreshToken || !data.userId || !data.branchId || !data.activeRoleId) {
        throw new Error("پاسخ دریافتی از سرور معتبر نیست.");
      }

      const previousContextUserId = localStorage.getItem("activeContextUserId");
      if (previousContextUserId !== data.userId) {
        localStorage.removeItem("preferredBranchId");
        localStorage.removeItem("preferredUserBranchRoleId");
        localStorage.removeItem("activeContextChosen");
      }

      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("activeContextUserId", data.userId);
      localStorage.setItem("activeRoleId", data.activeRoleId);

      if (data.branchId) {
        localStorage.setItem("currentBranchId", data.branchId);
      } else {
        localStorage.removeItem("currentBranchId");
      }

      localStorage.setItem(
        "user",
        JSON.stringify({
          userId: data.userId,
          firstName: data.firstName,
          lastName: data.lastName,
          mobile: data.mobile,
          fullName: data.fullName,
        }),
      );

      sessionStorage.removeItem("registrationMobile");

      const requestedReturnUrl = sessionStorage.getItem("registrationReturnUrl");
      const safeReturnUrl = requestedReturnUrl && requestedReturnUrl.startsWith("/") && !requestedReturnUrl.startsWith("//")
        ? requestedReturnUrl
        : "/profile";
      sessionStorage.removeItem("registrationReturnUrl");

      toast.success("حساب شما با موفقیت ساخته شد. خوش آمدید!");
      router.replace(safeReturnUrl);
      router.refresh();
    } catch (exception) {
      const message =
        exception instanceof TypeError
          ? "ارتباط با سرور برقرار نشد."
          : exception instanceof Error
            ? exception.message
            : "خطای غیرمنتظره‌ای رخ داد.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResendCode() {
    if (resending || secondsLeft > 0 || !mobile) return;

    setResending(true);
    setError("");

    try {
      const baseUrl = API_BASE_URL.replace(/\/+$/, "");

      // فرض شده درخواست مجدد با همان endpoint ثبت‌نام انجام می‌شود.
      const response = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ mobile }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        if (response.status === 429 && payload?.code === "OTP_COOLDOWN") {
          setSecondsLeft(
            Number.isFinite(payload.retryAfterSeconds)
              ? Math.max(1, Number(payload.retryAfterSeconds))
              : 60,
          );
        }
        throw new Error(
          payload?.message || "ارسال مجدد کد ناموفق بود.",
        );
      }

      setSecondsLeft(60);
      setCode("");
      toast.success("درخواست ارسال مجدد کد ثبت شد.");
    } catch (exception) {
      const message =
        exception instanceof TypeError
          ? "ارتباط با سرور برقرار نشد."
          : exception instanceof Error
            ? exception.message
            : "خطای غیرمنتظره‌ای رخ داد.";

      setError(message);
      toast.error(message);
    } finally {
      setResending(false);
    }
  }

  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-surface-page px-4 py-8 text-content-primary dark:bg-surface-page dark:text-content-primary"
    >
      <section className="w-full max-w-md rounded-3xl border border-border-default bg-surface-raised p-6 shadow-xl shadow-emerald-950/5 sm:p-8 border-border-default dark:bg-surface-page dark:shadow-black/20">
        <div className="mb-7 flex flex-col items-center text-center">
          <Image
            src="/images/logo.png"
            alt="لوگوی آموزشگاه موسیقی چهارباغ"
            width={64}
            height={64}
            priority
            className="mb-4 size-16 rounded-2xl object-contain"
          />

          <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-elf/10 text-elf dark:bg-elf/15">
            <MessageSquareText size={25} />
          </span>

          <h1 className="text-2xl font-extrabold text-content-primary dark:text-content-primary">
            تأیید شماره موبایل
          </h1>

          <p className="mt-2 text-sm leading-7 text-content-muted dark:text-content-muted">
            کد ارسال‌شده به شماره زیر را وارد کنید.
          </p>

          <p dir="ltr" className="mt-3 font-bold tracking-wide text-content-primary dark:text-content-primary">
            {mobile}
          </p>
        </div>

        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-elf/15 bg-elf/5 p-4 dark:bg-elf/10">
          <ShieldCheck
            size={21}
            className="mt-0.5 shrink-0 text-elf"
          />
          <p className="text-xs leading-6 text-content-secondary dark:text-content-secondary">
            کد تأیید را فقط در همین صفحه وارد کنید. آن را در اختیار دیگران قرار ندهید.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label htmlFor="firstName" className="mb-2 block text-sm font-semibold">نام</label><input id="firstName" value={firstName} onChange={e=>setFirstName(e.target.value)} required maxLength={100} autoComplete="given-name" className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm dark:bg-surface-raised"/></div>
            <div><label htmlFor="lastName" className="mb-2 block text-sm font-semibold">نام خانوادگی</label><input id="lastName" value={lastName} onChange={e=>setLastName(e.target.value)} required maxLength={100} autoComplete="family-name" className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm dark:bg-surface-raised"/></div>
            <div><label htmlFor="gender" className="mb-2 block text-sm font-semibold">جنسیت</label><select id="gender" value={gender} onChange={e=>setGender(e.target.value)} required className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm dark:bg-surface-raised"><option value="">انتخاب جنسیت</option><option value="0">زن</option><option value="1">مرد</option><option value="2">سایر</option><option value="3">تمایل ندارم اعلام کنم</option></select></div>
            <div><label htmlFor="birthDate" className="mb-2 block text-sm font-semibold">تاریخ تولد</label><ShamsiDatePicker initialDate={birthDate || null} onChange={setBirthDate}/></div>
            <div className="sm:col-span-2"><label htmlFor="email" className="mb-2 block text-sm font-semibold">ایمیل (اختیاری)</label><input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm dark:bg-surface-raised"/></div>
          </div>
          {isMinor && <section className="space-y-4 rounded-2xl border border-elf/20 bg-elf/5 p-4">
            <div><h2 className="font-bold">تأیید والد یا سرپرست قانونی</h2><p className="mt-1 text-xs leading-6 text-content-secondary">برای افراد زیر ۱۸ سال، تأیید پیامکی شماره والد الزامی است.</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="mb-2 block text-sm font-semibold">نام والد</label><input value={guardianFirstName} onChange={e=>setGuardianFirstName(e.target.value)} required maxLength={100} className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm dark:bg-surface-raised"/></div>
              <div><label className="mb-2 block text-sm font-semibold">نام خانوادگی والد</label><input value={guardianLastName} onChange={e=>setGuardianLastName(e.target.value)} required maxLength={100} className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm dark:bg-surface-raised"/></div>
              <div><label className="mb-2 block text-sm font-semibold">موبایل والد</label><input type="tel" inputMode="numeric" dir="ltr" value={guardianMobile} onChange={e=>{setGuardianMobile(normalizeDigits(e.target.value));setGuardianOtpSent(false);setGuardianCode("");}} required placeholder="09123456789" className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-left text-sm dark:bg-surface-raised"/></div>
              <div><label className="mb-2 block text-sm font-semibold">جنسیت والد</label><select value={guardianGender} onChange={e=>setGuardianGender(e.target.value)} required className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm dark:bg-surface-raised"><option value="">انتخاب کنید</option><option value="0">زن</option><option value="1">مرد</option><option value="2">سایر</option><option value="3">نامشخص</option></select></div>
              <div><label className="mb-2 block text-sm font-semibold">نسبت با هنرجو</label><select value={guardianRelationship} onChange={e=>setGuardianRelationship(e.target.value)} required className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm dark:bg-surface-raised"><option value="">انتخاب نسبت</option><option value="1">پدر</option><option value="2">مادر</option><option value="3">قیم</option><option value="4">پدربزرگ</option><option value="5">مادربزرگ</option><option value="99">سایر</option></select></div>
            </div>
            <button type="button" disabled={sendingGuardianOtp || !/^09\d{9}$/.test(normalizeDigits(guardianMobile)) || normalizeDigits(guardianMobile)===mobile} onClick={sendGuardianOtp} className="rounded-xl border border-elf/30 px-4 py-2.5 text-sm font-semibold text-elf disabled:opacity-50">{sendingGuardianOtp ? "در حال ارسال..." : guardianOtpSent ? "ارسال مجدد کد والد" : "ارسال کد تأیید به موبایل والد"}</button>
            {guardianOtpSent && <div><label className="mb-2 block text-sm font-semibold">کد پیامکی والد</label><input value={guardianCode} onChange={e=>setGuardianCode(normalizeDigits(e.target.value).replace(/\D/g,"").slice(0,6))} inputMode="numeric" dir="ltr" maxLength={6} required placeholder="------" className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-center text-lg tracking-[0.5em] dark:bg-surface-raised"/></div>}
          </section>}
          <div className="sm:col-span-2"><label htmlFor="address" className="mb-2 block text-sm font-semibold">نشانی (اختیاری)</label><input id="address" value={address} onChange={e=>setAddress(e.target.value)} maxLength={500} autoComplete="street-address" className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm dark:bg-surface-raised"/></div>

          <div>
            <label
              htmlFor="code"
              className="mb-2 block text-sm font-semibold"
            >
              کد پیامکی
            </label>

            <input
              id="code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
              value={code}
              onChange={handleCodeChange}
              placeholder="------"
              maxLength={6}
              required
              disabled={loading}
              className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-4 text-center text-xl font-bold tracking-[0.5em] outline-none transition focus:border-elf focus:bg-surface-raised focus:ring-4 focus:ring-elf/10 disabled:opacity-60 border-border-default dark:bg-surface-raised dark:focus:bg-surface-raised"
            />

            <p className="mt-2 text-xs text-content-muted dark:text-content-muted">
              کد باید شامل ۶ رقم باشد.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-status-danger/30 bg-status-danger-bg px-4 py-3 text-sm leading-6 text-status-danger dark:border-status-danger/30 dark:bg-status-danger-bg dark:text-status-danger"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || code.length !== 6 || !mobile || !firstName.trim() || !lastName.trim() || !birthDate || gender === "" || (isMinor && (!guardianOtpSent || guardianCode.length !== 6))}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-elf px-5 py-3.5 text-sm font-bold text-white transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/25 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-content-muted dark:disabled:bg-surface-muted dark:disabled:text-content-muted"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                <span>در حال بررسی...</span>
              </>
            ) : (
              <span>تأیید و ورود</span>
            )}
          </button>
        </form>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={handleResendCode}
            disabled={resending || secondsLeft > 0 || !mobile}
            className="text-sm font-semibold text-elf transition hover:underline disabled:cursor-not-allowed disabled:text-content-muted disabled:no-underline dark:disabled:text-content-muted"
          >
            {resending
              ? "در حال ارسال..."
              : secondsLeft > 0
                ? `ارسال مجدد کد پس از ${secondsLeft} ثانیه`
                : "ارسال مجدد کد"}
          </button>
        </div>

        <div className="mt-6 border-t border-border-default pt-5 text-center border-border-default">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 text-sm text-content-muted transition hover:text-elf dark:text-content-muted"
          >
            <ArrowRight size={16} />
            تغییر شماره موبایل
          </Link>
        </div>
      </section>
    </main>
  );
}
