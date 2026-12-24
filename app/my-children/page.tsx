"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, CalendarDays, GraduationCap, ListChecks, LoaderCircle, RefreshCw, UserRound } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

type ChildSession = {
  id: string;
  sessionDate: string;
  startTime: string | null;
  durationMinutes: number | null;
  status: number;
  attendanceStatus: number | null;
  practiceAssignments: { id: string; title: string; instruction: string | null; dueDate: string | null; priority: number; submissionStatus?: number; submittedAt?: string | null; teacherFeedback?: string | null }[];
  evaluation?: { practiceStatus: number; score: number | null; strengths: string | null; weaknesses: string | null; teacherComment: string | null; evaluatedAt: string } | null;
};
type ChildAssignment = {
  id: string;
  startDate: string;
  endDate: string | null;
  status: number;
  instrumentName: string;
  bookTitle: string;
  teacherName: string;
  sessions: ChildSession[];
};
type Child = {
  studentId: string;
  studentCode: string | null;
  status: number;
  firstName: string;
  lastName: string;
  relationship: number;
  assignments: ChildAssignment[];
};
type ParentOverview = { parent: { id: string; firstName: string; lastName: string }; children: Child[] };

function relationshipLabel(value: number) {
  return ({1:"پدر",2:"مادر",3:"قیم",4:"پدربزرگ",5:"مادربزرگ",6:"برادر",7:"خواهر",99:"سایر"} as Record<number,string>)[value] ?? "والد";
}
function sessionLabel(value: number) {
  return ({1:"برنامه‌ریزی‌شده",2:"برگزارشده",3:"لغوشده",4:"غیبت هنرجو",5:"غیبت مدرس"} as Record<number,string>)[value] ?? "نامشخص";
}

export default function MyChildrenPage() {
  const [data,setData] = useState<ParentOverview | null>(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setData(await apiFetch<ParentOverview>("/api/Parents/mine/children", { includeBranch:false })); }
    catch(e) { setError(e instanceof Error ? e.message : "دریافت اطلاعات فرزندان ناموفق بود."); }
    finally { setLoading(false); }
  },[]);

  useEffect(()=>{void load();},[load]);

  return <main dir="rtl" className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><Link href="/profile" className="inline-flex items-center gap-2 text-sm text-content-muted hover:text-elf"><ArrowRight size={16}/>بازگشت به پروفایل</Link><p className="mt-5 text-sm font-semibold text-elf">حساب والدین</p><h1 className="mt-2 text-3xl font-extrabold text-content-primary">گزارش آموزشی فرزندان</h1><p className="mt-2 text-sm leading-7 text-content-secondary">جلسات، تمرین‌ها و بازخوردهای آموزشی فرزندانی که به پرونده والد شما متصل هستند.</p></div>
      <button type="button" onClick={()=>void load()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm font-semibold text-content-secondary"><RefreshCw size={16}/>تازه‌سازی</button>
    </header>
    {loading && <div className="flex items-center justify-center gap-2 rounded-2xl border border-border-default bg-surface-raised py-14 text-sm text-content-muted"><LoaderCircle size={18} className="animate-spin"/>در حال دریافت گزارش...</div>}
    {!loading && error && <div role="alert" className="rounded-2xl border border-status-warning/30 bg-status-warning-bg p-5 text-sm text-status-warning"><p>{error}</p><p className="mt-2 text-xs">این بخش فقط برای حساب‌هایی در دسترس است که پرونده والد فعال و ارتباط معتبر با هنرجو در سامانه دارند.</p><button type="button" onClick={()=>void load()} className="mt-3 rounded-xl border border-current px-4 py-2">تلاش مجدد</button></div>}
    {!loading && !error && data?.children.length === 0 && <div className="rounded-2xl border border-dashed border-border-default bg-surface-raised px-5 py-12 text-center"><UserRound size={32} className="mx-auto text-content-muted"/><h2 className="mt-3 font-bold text-content-primary">هنرجویی به پرونده والد متصل نیست</h2><p className="mt-2 text-sm text-content-muted">برای اتصال پرونده فرزند، با پذیرش آموزشگاه هماهنگ کنید.</p></div>}
    {!loading && !error && data?.children.map(child=>{
      const assignments=child.assignments ?? [];
      const sessions=assignments.flatMap(a=>a.sessions ?? []);
      const upcoming=sessions.filter(s=>s.status===1).sort((a,b)=>new Date(a.sessionDate).getTime()-new Date(b.sessionDate).getTime()).slice(0,3);
      const practices=sessions.flatMap(s=>s.practiceAssignments.map(p=>({...p,sessionId:s.id}))).sort((a,b)=>(a.dueDate??"9999-12-31").localeCompare(b.dueDate??"9999-12-31"));
      const evaluations=sessions.filter(s=>s.evaluation).sort((a,b)=>new Date(b.evaluation!.evaluatedAt).getTime()-new Date(a.evaluation!.evaluatedAt).getTime()).slice(0,3);
      return <article key={child.studentId} className="overflow-hidden rounded-3xl border border-border-default bg-surface-raised shadow-sm">
        <header className="border-b border-border-default bg-surface-subtle/70 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-xl bg-elf/10 text-elf"><GraduationCap size={22}/></span><div><h2 className="text-lg font-extrabold text-content-primary">{child.firstName} {child.lastName}</h2><p className="mt-1 text-xs text-content-muted">کد هنرجویی: {child.studentCode || "پس از تکمیل پذیرش صادر می‌شود"} · {relationshipLabel(child.relationship)}</p></div></div><span className="rounded-full bg-elf/10 px-3 py-1.5 text-xs font-semibold text-elf">{assignments.length.toLocaleString("fa-IR")} تخصیص آموزشی</span></div></header>
        {assignments.some(a=>a.status===7||a.status===8)&&<div className="flex flex-wrap gap-2 px-5 pt-5">{assignments.filter(a=>a.status===7).map(a=><Link key={a.id} href="/profile/invoices" className="rounded-xl border border-elf/30 px-4 py-2.5 text-sm font-bold text-elf">پرداخت جلسه اول {a.instrumentName}</Link>)}{assignments.filter(a=>a.status===8).map(a=><span key={a.id} className="rounded-xl border border-border-default px-4 py-2.5 text-sm font-semibold text-content-muted">در انتظار زمان‌بندی جلسه {a.instrumentName} توسط مسئول آموزش</span>)}</div>}
        <div className="grid gap-3 p-5 sm:grid-cols-3"><div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">جلسات ثبت‌شده</p><p className="mt-1 text-xl font-bold text-content-primary">{sessions.length.toLocaleString("fa-IR")}</p></div><div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">تمرین‌های تعیین‌شده</p><p className="mt-1 text-xl font-bold text-content-primary">{practices.length.toLocaleString("fa-IR")}</p></div><div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">جلسات برگزارشده</p><p className="mt-1 text-xl font-bold text-content-primary">{sessions.filter(s=>s.status===2).length.toLocaleString("fa-IR")}</p></div></div>
        <div className="grid gap-5 p-5 pt-0 lg:grid-cols-2">
          <section><h3 className="flex items-center gap-2 font-bold text-content-primary"><CalendarDays size={17} className="text-elf"/>جلسات پیش‌رو</h3>{upcoming.length===0?<p className="mt-3 text-sm text-content-muted">جلسه برنامه‌ریزی‌شده‌ای وجود ندارد.</p>:<div className="mt-3 space-y-2">{upcoming.map(s=><div key={s.id} className="rounded-xl border border-border-default p-3"><p className="text-sm font-semibold text-content-primary">{ShamsiDateOnly(s.sessionDate)}{s.startTime?" · "+s.startTime.slice(0,5):""}</p><p className="mt-1 text-xs text-content-muted">{sessionLabel(s.status)}{s.durationMinutes?" · "+s.durationMinutes+" دقیقه":""}</p></div>)}</div>}</section>
          <section><h3 className="flex items-center gap-2 font-bold text-content-primary"><ListChecks size={17} className="text-elf"/>تمرین‌های فرزند</h3>{practices.length===0?<p className="mt-3 text-sm text-content-muted">تمرینی ثبت نشده است.</p>:<div className="mt-3 space-y-2">{practices.slice(0,5).map(p=><div key={p.id} className="rounded-xl border border-border-default p-3"><p className="text-sm font-semibold text-content-primary">{p.title}</p>{p.instruction&&<p className="mt-1 text-xs text-content-secondary">{p.instruction}</p>}<p className="mt-2 text-xs font-semibold text-content-muted">وضعیت ارسال: {({1:"ارسال نشده",2:"در انتظار بررسی",3:"نیازمند اصلاح",4:"تأیید شده"} as Record<number,string>)[p.submissionStatus??1]}</p>{p.teacherFeedback&&<p className="mt-1 text-xs text-content-secondary">بازخورد مدرس: {p.teacherFeedback}</p>}{p.dueDate&&<p className="mt-2 text-xs text-content-muted">مهلت: {ShamsiDateOnly(p.dueDate)}</p>}</div>)}</div>}</section>
        </div>
        {evaluations.length>0&&<section className="border-t border-border-default p-5"><h3 className="flex items-center gap-2 font-bold text-content-primary"><Award size={17} className="text-elf"/>آخرین ارزیابی‌های مدرس</h3><div className="mt-3 grid gap-3 sm:grid-cols-3">{evaluations.map(s=><div key={s.id} className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">{ShamsiDateOnly(s.sessionDate)}</p><p className="mt-1 font-bold text-content-primary">{s.evaluation!.score===null?"بدون امتیاز":s.evaluation!.score+" از ۱۰۰"}</p>{s.evaluation!.teacherComment&&<p className="mt-2 text-xs leading-5 text-content-secondary">{s.evaluation!.teacherComment}</p>}</div>)}</div></section>}
      </article>;
    })}
  </main>;
}
