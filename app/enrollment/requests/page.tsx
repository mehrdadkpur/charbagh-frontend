"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, LoaderCircle, Music2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/config";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

function asUtc(value:string){return new Date(/(Z|[+-]\d{2}:\d{2})$/.test(value)?value:value+"Z");}
type Item = { id: string; instrumentId: string; instrumentName: string; teacherName?: string | null; status: number; lessonAssignmentId?: string | null; reviewNotes?: string | null; studentCode: string; createdAt: string; visitStartAtUtc?: string | null; visitClassroomName?: string | null; intakeCompletedAt?: string | null };
const labels: Record<number,string> = { 1:"در انتظار بررسی", 2:"در حال بررسی", 3:"تأیید شده", 4:"رد شده", 5:"نیازمند اصلاح اطلاعات", 6:"تبدیل‌شده به تخصیص" };

export default function MyEnrollmentRequestsPage() {
  const [items,setItems] = useState<Item[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const token = localStorage.getItem("accessToken");
        if (!token) { window.location.replace("/login?returnUrl=" + encodeURIComponent("/enrollment/requests")); return; }
        const response = await fetch(API_BASE_URL.replace(/\/+$/,"") + "/api/EnrollmentRequests/mine", { headers:{ Authorization:"Bearer " + token, Accept:"application/json" }, cache:"no-store" });
        if (!response.ok) throw new Error("دریافت وضعیت درخواست‌ها ناموفق بود.");
        const data = await response.json();
        if (active) setItems(data);
      } catch(e) { if(active) setError(e instanceof Error ? e.message : "خطای غیرمنتظره."); }
      finally { if(active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  },[]);
  return <main dir="rtl" className="container mx-auto max-w-4xl px-4 py-10 sm:py-14">
    <Link href="/instruments" className="mb-7 inline-flex items-center gap-2 text-sm text-content-muted hover:text-elf"><ArrowRight size={17}/> بازگشت به سازها</Link>
    <div className="mb-8"><p className="text-sm font-semibold text-elf">حساب هنرجویی</p><h1 className="mt-2 text-3xl font-extrabold">پیگیری درخواست‌های ثبت‌نام</h1><p className="mt-3 text-sm leading-8 text-content-secondary">وضعیت درخواست‌ها و توضیحات آموزشگاه را از این قسمت دنبال کنید.</p></div>
    {loading ? <div className="flex min-h-40 items-center justify-center"><LoaderCircle className="animate-spin text-elf" size={28}/></div> : error ? <p role="alert" className="rounded-2xl bg-status-danger-bg p-4 text-sm text-status-danger">{error}</p> : items.length === 0 ? <div className="rounded-3xl border border-dashed border-border-default p-10 text-center"><Music2 className="mx-auto text-content-muted" size={32}/><h2 className="mt-4 font-bold">هنوز درخواستی ثبت نکرده‌اید</h2><p className="mt-2 text-sm text-content-muted">برای شروع، ساز موردنظرتان را انتخاب کنید.</p><Link href="/instruments" className="mt-5 inline-flex rounded-xl bg-elf px-5 py-3 text-sm font-bold text-white">مشاهده سازها</Link></div> :
      <div className="space-y-4">{items.map(item => <article key={item.id} className="rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">{item.instrumentName}</h2><span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs font-semibold">{labels[item.status] || "نامشخص"}</span></div><div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-content-secondary"><p>شماره هنرجویی: <strong>{item.studentCode}</strong></p><p className="flex items-center gap-1"><Clock3 size={14}/> {ShamsiDateOnly(item.createdAt)}</p></div>{item.reviewNotes && <div className="mt-4 rounded-xl bg-surface-subtle p-4 text-sm leading-7">پیام آموزشگاه: {item.reviewNotes}</div>}{item.visitStartAtUtc && <div className="mt-4 rounded-xl border border-elf/20 bg-elf/5 p-4 text-sm"><p className="font-bold text-elf">وقت مراجعه حضوری</p><p className="mt-2">{new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",dateStyle:"full",timeStyle:"short"}).format(asUtc(item.visitStartAtUtc))}</p><p className="mt-1 text-xs text-content-muted">محل مراجعه: {item.visitClassroomName || "شعبه آموزشگاه"}</p>{item.intakeCompletedAt && <p className="mt-2 text-xs font-semibold text-elf">پرونده حضوری تکمیل شده است.</p>}</div>}{item.status === 4 && <Link href={"/enrollment/" + item.instrumentId} className="mt-4 inline-flex rounded-xl bg-elf px-4 py-2.5 text-sm font-bold text-white">ثبت درخواست جدید برای این ساز</Link>}{item.status === 5 && <Link href={"/enrollment/" + item.instrumentId} className="mt-4 inline-flex rounded-xl bg-elf px-4 py-2.5 text-sm font-bold text-white">اصلاح و ارسال مجدد درخواست</Link>}{(item.status === 3 || item.status === 6) && <div className="mt-4 text-sm leading-7 text-content-secondary"><p>{item.lessonAssignmentId ? "تخصیص آموزشی شما ایجاد شده است. برای مشاهده مدرس، کتاب و زمان‌بندی جلسات وارد مسیر آموزشی خود شوید." : "درخواست شما تأیید شده است. آموزشگاه در حال تکمیل تخصیص آموزشی و تعیین جزئیات کلاس است و برای هماهنگی با شما تماس خواهد گرفت."}</p>{item.lessonAssignmentId && <Link href="/my-learning" className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-elf px-4 py-2 text-sm font-bold text-white">مشاهده مسیر آموزشی من</Link>}</div>}</article>)}</div>}
  </main>;
}
