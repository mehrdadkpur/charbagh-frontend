"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, BookOpen, CalendarDays, CheckCircle2, ClipboardCheck, GraduationCap, LoaderCircle, Star, UserRound } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateOnly, ShamsiDateTime } from "@/lib/shamsiDate";

type LearningSession = {
  id: string;
  sessionDate: string;
  startTime?: string | null;
  endTime?: string | null;
  durationMinutes?: number | null;
  status: number;
  teacherNote?: string | null;
  attendance?: { status: number; reason?: string | null; note?: string | null } | null;
  contents: { id: string; title: string; type: number; fromReference?: string | null; toReference?: string | null; teacherNote?: string | null }[];
  practiceAssignments: { id: string; title: string; instruction?: string | null; dueDate?: string | null; priority: number; fromReference?: string | null; toReference?: string | null }[];
  evaluation?: { practiceStatus: number; score?: number | null; strengths?: string | null; weaknesses?: string | null; teacherComment?: string | null; evaluatedAt: string } | null;
};

type LearningAssignment = {
  id: string;
  startDate: string;
  endDate?: string | null;
  status: number;
  paymentPlan: number;
  sessionFee: number;
  bookTitle: string;
  instrumentName: string;
  teacherName: string;
  sessions: LearningSession[];
};

type LearningHistory = {
  student: { id: string; studentCode: string; firstName: string; lastName: string };
  summary: {
    assignmentCount: number;
    totalSessions: number;
    completedSessions: number;
    presentSessions: number;
    absentSessions: number;
    lateSessions: number;
    totalPractices: number;
    completedPractices: number;
    averageScore: number | null;
  };
  assignments: LearningAssignment[];
};

function sessionStatus(status: number) {
  return ({ 1: "برنامه‌ریزی‌شده", 2: "برگزارشده", 3: "لغوشده", 4: "غیبت هنرجو", 5: "غیبت مدرس" } as Record<number, string>)[status] ?? "نامشخص";
}
function attendanceStatus(status?: number) {
  if (!status) return "ثبت نشده";
  return ({ 1: "حاضر", 2: "غایب", 3: "با تأخیر", 4: "غیبت موجه" } as Record<number, string>)[status] ?? "نامشخص";
}
function practiceStatus(status?: number) {
  if (!status) return "ارزیابی نشده";
  return ({ 1: "تعیین نشده", 2: "انجام نشده", 3: "نسبی", 4: "کامل" } as Record<number, string>)[status] ?? "نامشخص";
}
function contentType(type: number) {
  return ({ 1: "تدریس", 2: "مرور", 3: "تمرین", 4: "اجرا" } as Record<number, string>)[type] ?? "محتوا";
}
function formatTime(value?: string | null) {
  if (!value) return "";
  return value.slice(0, 5);
}

export default function StudentLearningHistory({ studentId }: { studentId: string }) {
  const [data, setData] = useState<LearningHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFetch<LearningHistory>(`/api/Students/${studentId}/learning-history`);
      setData(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت تاریخچه آموزشی ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => { void load(); }, [load]);

  if (loading) return <section className="rounded-2xl border border-border-default bg-surface-raised p-6"><div className="flex items-center justify-center gap-2 py-8 text-sm text-content-muted"><LoaderCircle size={18} className="animate-spin" />در حال دریافت پرونده آموزشی...</div></section>;
  if (error) return <section className="rounded-2xl border border-border-default bg-surface-raised p-6"><p className="text-sm text-status-danger">{error}</p><button type="button" onClick={() => void load()} className="mt-3 rounded-xl border border-border-default px-4 py-2 text-sm">تلاش مجدد</button></section>;
  if (!data) return null;

  const cards = [
    { label: "تخصیص‌های آموزشی", value: data.summary.assignmentCount, icon: GraduationCap },
    { label: "کل جلسات", value: data.summary.totalSessions, icon: CalendarDays },
    { label: "جلسات برگزارشده", value: data.summary.completedSessions, icon: CheckCircle2 },
    { label: "حضور ثبت‌شده", value: data.summary.presentSessions, icon: UserRound },
    { label: "تکالیف تمرینی", value: data.summary.totalPractices, icon: BookOpen },
    { label: "میانگین امتیاز", value: data.summary.averageScore === null ? "—" : data.summary.averageScore.toLocaleString("fa-IR"), icon: Star },
  ];

  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="flex items-center gap-2 text-lg font-bold text-content-primary"><Activity size={20} className="text-elf" />پرونده آموزشی و روند پیشرفت</h2><p className="mt-1 text-xs text-content-muted">تاریخچه جلسات، حضور و غیاب، محتوای تدریس و ارزیابی‌ها</p></div>
      <button type="button" onClick={() => void load()} className="rounded-xl border border-border-default px-3 py-2 text-xs font-medium text-content-secondary">بروزرسانی</button>
    </div>

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {cards.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-xl border border-border-default bg-surface-raised p-3"><div className="flex items-center justify-between gap-2"><span className="text-xs text-content-muted">{label}</span><Icon size={16} className="shrink-0 text-elf" /></div><p className="mt-2 text-xl font-bold tabular-nums text-content-primary">{value}</p></div>)}
    </div>

    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-xl bg-status-success-bg p-3"><p className="text-xs text-status-success">حضور</p><p className="mt-1 font-bold text-status-success">{data.summary.presentSessions.toLocaleString("fa-IR")}</p></div>
      <div className="rounded-xl bg-status-warning-bg p-3"><p className="text-xs text-status-warning">تأخیر</p><p className="mt-1 font-bold text-status-warning">{data.summary.lateSessions.toLocaleString("fa-IR")}</p></div>
      <div className="rounded-xl bg-status-danger-bg p-3"><p className="text-xs text-status-danger">غیبت</p><p className="mt-1 font-bold text-status-danger">{data.summary.absentSessions.toLocaleString("fa-IR")}</p></div>
    </div>

    {data.assignments.length === 0 ? <div className="rounded-2xl border border-dashed border-border-default bg-surface-raised px-5 py-12 text-center"><GraduationCap size={30} className="mx-auto text-content-muted" /><p className="mt-3 font-semibold text-content-primary">هنوز تخصیص آموزشی ثبت نشده است</p><p className="mt-1 text-sm text-content-muted">پس از ایجاد تخصیص، تاریخچه آموزشی هنرجو در این بخش نمایش داده می‌شود.</p></div> : data.assignments.map(assignment => <article key={assignment.id} className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised">
      <header className="border-b border-border-default p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h3 className="font-bold text-content-primary">{assignment.instrumentName} · {assignment.bookTitle}</h3><p className="mt-1 text-xs text-content-muted">مدرس: {assignment.teacherName} · شروع: {ShamsiDateOnly(assignment.startDate)}{assignment.endDate ? ` · پایان: ${ShamsiDateOnly(assignment.endDate)}` : ""}</p></div>
          <div className="text-left"><span className="rounded-full bg-elf/10 px-3 py-1 text-xs font-semibold text-elf">{({ 1: "فعال", 2: "تعلیق", 3: "تکمیل", 4: "لغو" } as Record<number, string>)[assignment.status] ?? "نامشخص"}</span><p className="mt-2 text-xs text-content-muted">{assignment.sessions.length.toLocaleString("fa-IR")} جلسه</p></div>
        </div>
      </header>
      <div className="space-y-3 p-4">
        {assignment.sessions.length === 0 ? <p className="text-sm text-content-muted">جلسه‌ای برای این تخصیص ثبت نشده است.</p> : assignment.sessions.map(session => <div key={session.id} className="rounded-xl border border-border-default bg-surface-subtle p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><Link href={`/dashboard/lesson-sessions/${session.id}`} className="font-semibold text-content-primary hover:text-elf">{ShamsiDateTime(session.sessionDate)}{session.startTime ? ` · ${formatTime(session.startTime)}` : ""}</Link><p className="mt-1 text-xs text-content-muted">{session.durationMinutes ? `${session.durationMinutes.toLocaleString("fa-IR")} دقیقه · ` : ""}{sessionStatus(session.status)} · حضور: {attendanceStatus(session.attendance?.status)}</p></div>
            {session.evaluation?.score !== null && session.evaluation?.score !== undefined && <span className="rounded-lg bg-status-success-bg px-2.5 py-1 text-xs font-bold text-status-success">امتیاز {session.evaluation.score.toLocaleString("fa-IR")}</span>}
          </div>
          {session.contents.length > 0 && <div className="mt-3"><p className="mb-1 text-xs font-semibold text-content-secondary">محتوای تدریس‌شده</p><div className="flex flex-wrap gap-2">{session.contents.map(item => <span key={item.id} className="rounded-lg bg-surface-raised px-2.5 py-1 text-xs text-content-secondary">{item.title} · {contentType(item.type)}{item.fromReference || item.toReference ? ` · ${item.fromReference ?? ""} تا ${item.toReference ?? ""}` : ""}</span>)}</div></div>}
          {session.practiceAssignments.length > 0 && <div className="mt-3"><p className="mb-1 text-xs font-semibold text-content-secondary">تمرین‌های تعیین‌شده</p><div className="space-y-1">{session.practiceAssignments.map(item => <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-xs"><span className="text-content-primary">{item.title}{item.instruction ? ` — ${item.instruction}` : ""}</span><span className="text-content-muted">{item.dueDate ? `مهلت: ${ShamsiDateOnly(item.dueDate)} · ` : ""}اولویت {item.priority === 3 ? "زیاد" : item.priority === 1 ? "کم" : "عادی"}</span></div>)}</div></div>}
          {session.evaluation && <div className="mt-3 rounded-lg bg-surface-raised p-3"><p className="text-xs font-semibold text-content-secondary">ارزیابی تمرین: {practiceStatus(session.evaluation.practiceStatus)}</p>{session.evaluation.strengths && <p className="mt-1 text-xs text-content-muted">نقاط قوت: {session.evaluation.strengths}</p>}{session.evaluation.weaknesses && <p className="mt-1 text-xs text-content-muted">قابل بهبود: {session.evaluation.weaknesses}</p>}{session.evaluation.teacherComment && <p className="mt-1 text-xs text-content-secondary">{session.evaluation.teacherComment}</p>}</div>}
          {session.teacherNote && <p className="mt-2 text-xs leading-6 text-content-muted">یادداشت مدرس: {session.teacherNote}</p>}
        </div>)}
      </div>
    </article>)}
  </section>;
}
