"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Award, BookOpen, CalendarCheck, ClipboardCheck, GraduationCap, Search, Users } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import Loading from "@/app/loading";

type TeacherPerformance = {
  teacherId: string;
  teacherName: string;
  assignmentCount: number;
  activeAssignmentCount: number;
  completedAssignmentCount: number;
  totalSessions: number;
  completedSessions: number;
  studentAbsentSessions: number;
  teacherAbsentSessions: number;
  attendanceRecorded: number;
  presentSessions: number;
  lateSessions: number;
  attendanceRate: number | null;
  evaluationCount: number;
  scoredEvaluationCount: number;
  averageScore: number | null;
  practiceCount: number;
  submittedPractices: number;
  acceptedPractices: number;
  needsRevisionPractices: number;
  pendingPracticeReviews: number;
  reviewedPractices: number;
  instruments: string[];
};

type Report = {
  summary: {
    teacherCount: number;
    assignmentCount: number;
    activeAssignmentCount: number;
    totalSessions: number;
    completedSessions: number;
    averageScore: number | null;
    attendanceRate: number | null;
    pendingPracticeReviews: number;
    needsRevisionPractices: number;
  };
  teachers: TeacherPerformance[];
};

function percent(value: number, total: number) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

function Metric({ label, value, suffix = "" }: { label: string; value: string | number; suffix?: string }) {
  return (
    <div className="rounded-xl bg-surface-subtle p-3">
      <p className="text-xs text-content-muted">{label}</p>
      <p className="mt-1 text-lg font-extrabold tabular-nums text-content-primary">{value}{suffix}</p>
    </div>
  );
}

export default function TeacherPerformancePage() {
  const [report, setReport] = useState<Report | null>(null);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = submittedSearch ? `?search=${encodeURIComponent(submittedSearch)}` : "";
      const result = await apiFetch<Report>(`/api/Dashboard/teacher-performance${query}`);
      setReport(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت گزارش عملکرد مدرسان ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [submittedSearch]);

  useEffect(() => { void load(); }, [load]);

  if (loading) return <Loading />;

  const teachers = report?.teachers ?? [];
  const summary = report?.summary;

  return (
    <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-elf">گزارش‌های آموزشی</p>
          <h1 className="mt-2 text-3xl font-extrabold text-content-primary">گزارش عملکرد مدرسان</h1>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-content-secondary">
            نمای تجمیعی از بار آموزشی، جلسات برگزارشده، حضور هنرجویان، ارزیابی‌ها و پیگیری تمرین‌ها در شعبه فعال.
          </p>
        </div>
        <Link href="/dashboard" className="rounded-xl border border-border-default px-4 py-2.5 text-sm font-semibold text-content-secondary hover:bg-surface-subtle">بازگشت به داشبورد</Link>
      </header>

      <form onSubmit={event => { event.preventDefault(); setSubmittedSearch(search.trim()); }} className="flex flex-col gap-2 rounded-2xl border border-border-default bg-surface-raised p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted" />
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="جست‌وجوی نام مدرس یا ساز" className="min-h-11 w-full rounded-xl border border-border-default bg-surface-page pr-10 pl-3 text-sm text-content-primary outline-none focus:border-elf" />
        </div>
        <button type="submit" className="min-h-11 rounded-xl bg-elf px-5 text-sm font-bold text-white hover:opacity-90">جست‌وجو</button>
      </form>

      {error && <div role="alert" className="rounded-2xl border border-status-danger/30 bg-status-danger-bg p-4 text-sm text-status-danger">{error}</div>}

      {summary && (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="مدرسان در گزارش" value={summary.teacherCount.toLocaleString("fa-IR")} />
          <Metric label="تخصیص‌های آموزشی" value={summary.assignmentCount.toLocaleString("fa-IR")} />
          <Metric label="جلسات برگزارشده" value={summary.completedSessions.toLocaleString("fa-IR")} suffix={` از ${summary.totalSessions.toLocaleString("fa-IR")}`} />
          <Metric label="میانگین نمره ارزیابی‌ها" value={summary.averageScore === null ? "—" : summary.averageScore.toLocaleString("fa-IR")} suffix={summary.averageScore === null ? "" : " از ۱۰۰"} />
        </section>
      )}

      {summary && (
        <section className="grid gap-3 sm:grid-cols-3">
          <Metric label="نرخ حضور یا تأخیر ثبت‌شده" value={summary.attendanceRate === null ? "—" : summary.attendanceRate.toLocaleString("fa-IR")} suffix={summary.attendanceRate === null ? "" : "٪"} />
          <Metric label="تمرین‌های در انتظار بررسی" value={summary.pendingPracticeReviews.toLocaleString("fa-IR")} />
          <Metric label="تمرین‌های نیازمند اصلاح" value={summary.needsRevisionPractices.toLocaleString("fa-IR")} />
        </section>
      )}

      {teachers.length === 0 && !error ? (
        <section className="rounded-3xl border border-dashed border-border-default bg-surface-raised p-10 text-center">
          <Users size={36} className="mx-auto text-elf" />
          <h2 className="mt-4 text-lg font-bold text-content-primary">موردی برای نمایش وجود ندارد</h2>
          <p className="mt-2 text-sm text-content-muted">با توجه به نقش و شعبه فعال، تخصیص آموزشی مرتبط با مدرسان پیدا نشد.</p>
        </section>
      ) : (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-content-primary">جزئیات هر مدرس</h2>
            <p className="mt-1 text-sm text-content-muted">مدرسان بر اساس تعداد تخصیص‌های آموزشی مرتب شده‌اند؛ این ترتیب رتبه‌بندی کیفیت تدریس نیست.</p>
          </div>
          {teachers.map(teacher => {
            const sessionRate = percent(teacher.completedSessions, teacher.totalSessions);
            const practiceAcceptance = percent(teacher.acceptedPractices, teacher.practiceCount);
            return (
              <article key={teacher.teacherId} className="overflow-hidden rounded-3xl border border-border-default bg-surface-raised">
                <div className="flex flex-col gap-3 border-b border-border-default p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="flex items-center gap-2 text-lg font-extrabold text-content-primary"><GraduationCap size={20} className="text-elf" />{teacher.teacherName}</h3>
                    <p className="mt-1 text-xs leading-6 text-content-muted">{teacher.instruments.length ? teacher.instruments.join(" · ") : "ساز ثبت نشده"}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:min-w-64">
                    <Metric label="تخصیص فعال" value={teacher.activeAssignmentCount.toLocaleString("fa-IR")} />
                    <Metric label="تخصیص تکمیل‌شده" value={teacher.completedAssignmentCount.toLocaleString("fa-IR")} />
                  </div>
                </div>

                <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl border border-border-default p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-content-primary"><CalendarCheck size={17} className="text-elf" /> جلسات</div>
                    <p className="mt-3 text-xl font-extrabold text-content-primary">{teacher.completedSessions.toLocaleString("fa-IR")} <span className="text-xs font-medium text-content-muted">از {teacher.totalSessions.toLocaleString("fa-IR")}</span></p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-elf" style={{ width: `${sessionRate}%` }} /></div>
                    <p className="mt-2 text-xs text-content-muted">نرخ برگزاری {sessionRate.toLocaleString("fa-IR")}٪</p>
                    <p className="mt-1 text-xs text-content-muted">غیبت مدرس {teacher.teacherAbsentSessions.toLocaleString("fa-IR")} · غیبت هنرجو {teacher.studentAbsentSessions.toLocaleString("fa-IR")}</p>
                  </div>

                  <div className="rounded-2xl border border-border-default p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-content-primary"><ClipboardCheck size={17} className="text-elf" /> حضور هنرجویان</div>
                    <p className="mt-3 text-xl font-extrabold text-content-primary">{teacher.attendanceRate === null ? "—" : `${teacher.attendanceRate.toLocaleString("fa-IR")}٪`}</p>
                    <p className="mt-2 text-xs text-content-muted">حاضر یا با تأخیر: {(teacher.presentSessions + teacher.lateSessions).toLocaleString("fa-IR")} از {teacher.attendanceRecorded.toLocaleString("fa-IR")} ثبت</p>
                    <p className="mt-1 text-xs text-content-muted">بدون ثبت حضور: {Math.max(0, teacher.completedSessions - teacher.attendanceRecorded).toLocaleString("fa-IR")}</p>
                  </div>

                  <div className="rounded-2xl border border-border-default p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-content-primary"><Award size={17} className="text-elf" /> ارزیابی‌ها</div>
                    <p className="mt-3 text-xl font-extrabold text-content-primary">{teacher.averageScore === null ? "—" : teacher.averageScore.toLocaleString("fa-IR")}</p>
                    <p className="mt-2 text-xs text-content-muted">میانگین از ۱۰۰ · {teacher.scoredEvaluationCount.toLocaleString("fa-IR")} ارزیابی نمره‌دار</p>
                    <p className="mt-1 text-xs text-content-muted">کل ارزیابی‌ها: {teacher.evaluationCount.toLocaleString("fa-IR")}</p>
                  </div>

                  <div className="rounded-2xl border border-border-default p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-content-primary"><BookOpen size={17} className="text-elf" /> تمرین‌ها</div>
                    <p className="mt-3 text-xl font-extrabold text-content-primary">{teacher.practiceCount ? `${practiceAcceptance.toLocaleString("fa-IR")}٪` : "—"}</p>
                    <p className="mt-2 text-xs text-content-muted">تأییدشده {teacher.acceptedPractices.toLocaleString("fa-IR")} از {teacher.practiceCount.toLocaleString("fa-IR")}</p>
                    <p className="mt-1 text-xs text-content-muted">در انتظار بررسی {teacher.pendingPracticeReviews.toLocaleString("fa-IR")} · نیازمند اصلاح {teacher.needsRevisionPractices.toLocaleString("fa-IR")}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border-default bg-surface-subtle px-5 py-3 text-xs text-content-secondary">
                  <span className="inline-flex items-center gap-1"><Activity size={14} /> کل تخصیص‌ها: {teacher.assignmentCount.toLocaleString("fa-IR")}</span>
                  <span>تمرین‌های ارسال‌شده: {teacher.submittedPractices.toLocaleString("fa-IR")}</span>
                  <span>تمرین‌های بررسی‌شده: {teacher.reviewedPractices.toLocaleString("fa-IR")}</span>
                  <span>جلسات برنامه‌ریزی‌شده/لغوشده در کل: {Math.max(0, teacher.totalSessions - teacher.completedSessions - teacher.studentAbsentSessions - teacher.teacherAbsentSessions).toLocaleString("fa-IR")}</span>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <p className="text-xs leading-6 text-content-muted">
        شاخص‌ها تجمیعی‌اند و به حجم تخصیص‌ها، تعداد جلسات و میزان ثبت داده وابسته‌اند. میانگین نمره، نرخ حضور و وضعیت تمرین‌ها به‌تنهایی معیار قطعی کیفیت تدریس نیستند؛ برای مقایسه منصفانه باید نوع ساز، سطح هنرجو، حجم کلاس و کامل‌بودن ثبت اطلاعات نیز بررسی شود. این گزارش فقط اطلاعات شعبه فعال و محدوده مجاز نقش جاری را نمایش می‌دهد.
      </p>
    </main>
  );
}
