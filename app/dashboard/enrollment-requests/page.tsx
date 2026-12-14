"use client";
import { ShamsiDateTime } from "@/lib/shamsiDate";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, LoaderCircle, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { API_BASE_URL } from "@/lib/config";
import { ShamsiDateTime } from "@/lib/shamsiDate";

type RequestItem = {
  id: string; studentId: string; studentName: string; studentCode: string; instrumentId: string; instrumentName: string; teacherId?: string | null;
  teacherName?: string | null; experienceLevel?: string | null; preferredSchedule?: string | null;
  notes?: string | null; status: number; lessonAssignmentId?: string | null; reviewNotes?: string | null; createdAt: string;
};
const labels: Record<number, string> = { 1: "در انتظار بررسی", 2: "در حال بررسی", 3: "تأیید شده", 4: "رد شده", 5: "نیازمند اصلاح" };

function assignmentHref(item: RequestItem) {
  const params = new URLSearchParams({
    enrollmentRequestId: item.id,
    studentId: item.studentId,
    instrumentId: item.instrumentId,
  });
  if (item.teacherId) params.set("teacherId", item.teacherId);
  if (item.preferredSchedule) params.set("preferredSchedule", item.preferredSchedule);
  if (item.experienceLevel) params.set("experienceLevel", item.experienceLevel);
  if (item.notes) params.set("requestNotes", item.notes);
  return `/dashboard/lesson-assignments?${params.toString()}`;
}

export default function EnrollmentRequestsPage() {
  const [items, setItems] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true); setError("");
    try {
      const token = localStorage.getItem("accessToken");
      const branchId = localStorage.getItem("currentBranchId");
      if (!token) throw new Error("ابتدا وارد حساب کاربری شوید.");
      const response = await fetch(API_BASE_URL.replace(/\/+$/, "") + "/api/EnrollmentRequests", {
        headers: { Authorization: "Bearer " + token, Accept: "application/json", ...(branchId ? { "X-Branch-Id": branchId } : {}) },
        cache: "no-store",
      });
      if (!response.ok) throw new Error(response.status === 403 ? "مجوز مشاهده درخواست‌ها برای حساب شما فعال نیست." : "دریافت درخواست‌ها ناموفق بود.");
      setItems(await response.json());
    } catch (e) { setError(e instanceof Error ? e.message : "خطای غیرمنتظره."); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  async function review(item: RequestItem, status: number) {
    setBusy(item.id);
    try {
      const token = localStorage.getItem("accessToken");
      const branchId = localStorage.getItem("currentBranchId");
      const response = await fetch(API_BASE_URL.replace(/\/+$/, "") + "/api/EnrollmentRequests/" + item.id + "/review", {
        method: "PATCH",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", ...(branchId ? { "X-Branch-Id": branchId } : {}) },
        body: JSON.stringify({ status, reviewNotes: notes[item.id] || null }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "ثبت نتیجه ناموفق بود.");
      toast.success("وضعیت درخواست به‌روزرسانی شد.");
      await load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "خطا در ثبت نتیجه."); }
    finally { setBusy(""); }
  }

  return <main dir="rtl" className="space-y-7 p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-sm font-semibold text-elf">مدیریت آموزش</p><h1 className="mt-2 text-2xl font-extrabold">درخواست‌های ثبت‌نام هنرجویان</h1><p className="mt-2 text-sm leading-7 text-content-muted">درخواست‌ها را بررسی کنید و نتیجه یا توضیح لازم را برای هنرجو ثبت کنید.</p></div>
      <button type="button" onClick={() => void load()} className="inline-flex items-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm font-semibold hover:bg-surface-subtle"><RefreshCw size={16}/> تازه‌سازی</button>
    </div>
    {error && <div role="alert" className="rounded-2xl border border-status-danger/30 bg-status-danger-bg p-4 text-sm text-status-danger">{error}</div>}
    {loading ? <div className="flex min-h-48 items-center justify-center"><LoaderCircle className="animate-spin text-elf" size={28}/></div> : items.length === 0 ? <div className="rounded-3xl border border-dashed border-border-default bg-surface-raised p-12 text-center"><p className="font-bold">درخواستی ثبت نشده است</p><p className="mt-2 text-sm text-content-muted">درخواست‌های جدید در این بخش نمایش داده می‌شوند.</p></div> :
      <div className="space-y-4">{items.map(item => <article key={item.id} className="rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">{item.studentName}</h2><p className="mt-1 text-xs text-content-muted">شماره هنرجویی: {item.studentCode} · {ShamsiDateTime(item.createdAt)}</p></div><span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs font-semibold">{labels[item.status] || "نامشخص"}</span></div>
        <div className="mt-5 grid gap-3 rounded-xl bg-surface-subtle p-4 text-sm sm:grid-cols-2"><p>ساز: <strong>{item.instrumentName}</strong></p><p>مدرس پیشنهادی: <strong>{item.teacherName || "بدون انتخاب"}</strong></p><p>سطح تجربه: <strong>{item.experienceLevel || "ثبت نشده"}</strong></p><p>زمان ترجیحی: <strong>{item.preferredSchedule || "ثبت نشده"}</strong></p>{item.notes && <p className="sm:col-span-2">توضیحات هنرجو: {item.notes}</p>}</div>
        {item.reviewNotes && <p className="mt-3 text-sm text-content-secondary">آخرین توضیح آموزشگاه: {item.reviewNotes}</p>}
        {item.status === 3 && <div className="mt-4 rounded-xl border border-elf/20 bg-elf/5 p-4">
          {item.lessonAssignmentId ? <>
            <p className="text-sm leading-7 text-content-secondary">برای این درخواست تخصیص آموزشی ایجاد شده است.</p>
            <Link href={`/dashboard/lesson-assignments/${item.lessonAssignmentId}`} className="mt-3 inline-flex rounded-xl border border-elf/30 px-4 py-2.5 text-sm font-bold text-elf">مشاهده تخصیص آموزشی</Link>
          </> : <>
            <p className="text-sm leading-7 text-content-secondary">درخواست تأیید شده است. اطلاعات هنرجو، ساز و مدرس پیشنهادی به فرم تخصیص منتقل می‌شود؛ کتاب، تاریخ شروع، هزینه و روش پرداخت را تکمیل کنید.</p>
            <Link href={assignmentHref(item)} className="mt-3 inline-flex rounded-xl bg-elf px-4 py-2.5 text-sm font-bold text-white">ایجاد تخصیص از این درخواست</Link>
          </>}
        </div>}
        {item.status !== 3 && item.status !== 4 && <div className="mt-4 space-y-3">
          <textarea rows={2} value={notes[item.id] || ""} onChange={e => setNotes(current => ({ ...current, [item.id]: e.target.value }))} maxLength={1000} placeholder="توضیح برای هنرجو (اختیاری)" className="w-full rounded-xl border border-border-default bg-surface-page px-4 py-3 text-sm outline-none focus:border-elf"/>
          <div className="flex flex-wrap gap-2">
            <button disabled={busy === item.id} onClick={() => void review(item, 2)} className="rounded-xl border border-border-default px-4 py-2.5 text-sm font-semibold disabled:opacity-50">شروع بررسی</button>
            <button disabled={busy === item.id} onClick={() => void review(item, 5)} className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-700 disabled:opacity-50 dark:text-amber-300">نیازمند اصلاح</button>
            <button disabled={busy === item.id} onClick={() => void review(item, 4)} className="rounded-xl border border-status-danger/30 bg-status-danger-bg px-4 py-2.5 text-sm font-semibold text-status-danger disabled:opacity-50">رد درخواست</button>
            <button disabled={busy === item.id} onClick={() => void review(item, 3)} className="inline-flex items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><CheckCircle2 size={16}/> تأیید درخواست</button>
          </div>{busy === item.id && <p className="text-xs text-content-muted">در حال ثبت نتیجه...</p>}
        </div>}
      </article>)}</div>}
    <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-content-muted hover:text-elf"><ArrowRight size={16}/> بازگشت به داشبورد</Link>
  </main>;
}
