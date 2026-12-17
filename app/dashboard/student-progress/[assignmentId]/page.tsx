"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, Award, BookOpen, CalendarCheck, ClipboardCheck, FileText, Music2 } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateOnly, ShamsiDateTime } from "@/lib/shamsiDate";
import Loading from "@/app/loading";
import StudentProgressCharts from "@/app/ui/components/Education/StudentProgressCharts";
import StudentProgressInsights from "@/app/ui/components/Education/StudentProgressInsights";

type ContentItem = {
  id: string;
  type: number;
  bookItemTitle: string;
  bookItemNumber: string | null;
  fromReference: string | null;
  toReference: string | null;
  teacherNote: string | null;
};

type PracticeItem = {
  id: string;
  bookItemTitle: string;
  bookItemNumber: string | null;
  fromReference: string | null;
  toReference: string | null;
  instruction: string | null;
  dueDate: string | null;
  priority: number;
  submissionStatus: number;
  submittedAt: string | null;
  submissionText: string | null;
  attachmentOriginalName: string | null;
  attachmentSizeBytes: number | null;
  teacherFeedback: string | null;
  reviewedAt: string | null;
};

type SessionItem = {
  id: string;
  sessionDate: string;
  startTime: string | null;
  endTime: string | null;
  durationMinutes: number | null;
  status: number;
  teacherNote: string | null;
  attendance: {
    status: number;
    checkInAt: string | null;
    checkOutAt: string | null;
    reason: string | null;
    note: string | null;
    recordedAt: string;
  } | null;
  evaluation: {
    score: number | null;
    practiceStatus: number;
    strengths: string | null;
    weaknesses: string | null;
    teacherComment: string | null;
    evaluatedAt: string;
  } | null;
  contents: ContentItem[];
  practices: PracticeItem[];
};

type ProgressDetail = {
  assignment: {
    id: string;
    studentId: string;
    studentName: string;
    teacherName: string;
    instrumentName: string;
    bookTitle: string;
    assignmentStatus: number;
    startDate: string;
    endDate: string | null;
    averageScore: number | null;
    evaluatedSessions: number;
  };
  sessions: SessionItem[];
};

const sessionStatuses: Record<number, string> = {
  1: "برنامه‌ریزی‌شده", 2: "برگزارشده", 3: "لغوشده", 4: "غیبت هنرجو", 5: "غیبت مدرس",
};
const attendanceStatuses: Record<number, string> = {
  1: "حاضر", 2: "غایب", 3: "با تأخیر", 4: "موجه",
};
const contentTypes: Record<number, string> = {
  1: "آموزش", 2: "مرور", 3: "تمرین", 4: "اجرا",
};
const practiceStatuses: Record<number, string> = {
  1: "ارسال نشده", 2: "در انتظار بررسی", 3: "نیازمند اصلاح", 4: "تأیید شده",
};
const priorityLabels: Record<number, string> = { 1: "کم", 2: "معمولی", 3: "زیاد" };

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">{label}</p><p className="mt-1 text-lg font-extrabold text-content-primary">{value}</p></div>;
}

function Reference({ from, to }: { from: string | null; to: string | null }) {
  if (!from && !to) return null;
  return <span className="text-xs text-content-muted">محدوده: {from || "—"} تا {to || "—"}</span>;
}

export default function StudentProgressDetailPage() {
  const params = useParams<{ assignmentId: string }>();
  const [data, setData] = useState<ProgressDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch<ProgressDetail>(`/api/Dashboard/student-progress/${params.assignmentId}`);
      setData(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت پرونده آموزشی ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [params.assignmentId]);

  useEffect(() => { void load(); }, [load]);

  if (loading) return <Loading />;

  if (error || !data) {
    return <main dir="rtl" className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/dashboard/student-progress" className="inline-flex items-center gap-2 text-sm font-semibold text-elf"><ArrowRight size={17} /> بازگشت به گزارش‌ها</Link>
      <div role="alert" className="mt-5 rounded-2xl border border-status-danger/30 bg-status-danger-bg p-5 text-sm text-status-danger">{error || "پرونده آموزشی پیدا نشد یا دسترسی به آن مجاز نیست."}</div>
    </main>;
  }

  const assignment = data.assignment;
  const completed = data.sessions.filter(x => x.status === 2).length;
  const attendanceRecorded = data.sessions.filter(x => x.attendance !== null).length;
  const acceptedPractices = data.sessions.flatMap(x => x.practices).filter(x => x.submissionStatus === 4).length;
  const practices = data.sessions.reduce((sum, x) => sum + x.practices.length, 0);

  return (
    <main dir="rtl" className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <Link href="/dashboard/student-progress" className="inline-flex items-center gap-2 text-sm font-semibold text-elf hover:underline"><ArrowRight size={17} /> بازگشت به فهرست گزارش‌ها</Link>

      <header className="rounded-3xl border border-border-default bg-surface-raised p-5 sm:p-7">
        <p className="text-sm font-semibold text-elf">پرونده آموزشی هنرجو</p>
        <h1 className="mt-2 text-2xl font-extrabold text-content-primary">{assignment.studentName}</h1>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-content-secondary">
          <span className="inline-flex items-center gap-1"><Music2 size={15} /> {assignment.instrumentName}</span>
          <span className="inline-flex items-center gap-1"><BookOpen size={15} /> {assignment.bookTitle}</span>
          <span>مدرس: {assignment.teacherName}</span>
          <span>شروع: {ShamsiDateOnly(assignment.startDate)}</span>
          {assignment.endDate && <span>پایان: {ShamsiDateOnly(assignment.endDate)}</span>}
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="کل جلسات ثبت‌شده" value={data.sessions.length.toLocaleString("fa-IR")} />
        <Metric label="جلسات برگزارشده" value={completed.toLocaleString("fa-IR")} />
        <Metric label="میانگین نمره" value={assignment.averageScore === null ? "—" : assignment.averageScore.toLocaleString("fa-IR")} />
        <Metric label="تمرین‌های تأییدشده" value={`${acceptedPractices.toLocaleString("fa-IR")} از ${practices.toLocaleString("fa-IR")}`} />
      </section>

      <StudentProgressCharts sessions={data.sessions} />
      <StudentProgressInsights sessions={data.sessions} />

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-extrabold text-content-primary">تاریخچه جلسات و فعالیت‌ها</h2>
          <p className="mt-1 text-sm text-content-muted">محتوای تدریس‌شده، حضور و غیاب، تمرین‌ها و ارزیابی هر جلسه به ترتیب زمانی.</p>
        </div>

        {data.sessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-default p-8 text-center text-sm text-content-muted">هنوز جلسه‌ای برای این تخصیص ثبت نشده است.</div>
        ) : data.sessions.map((session, index) => (
          <article key={session.id} className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default p-4 sm:px-5">
              <div>
                <p className="font-bold text-content-primary">جلسه { (index + 1).toLocaleString("fa-IR") } · {ShamsiDateOnly(session.sessionDate)}</p>
                <p className="mt-1 text-xs text-content-muted">
                  {session.startTime ? session.startTime.slice(0, 5) : "—"} تا {session.endTime ? session.endTime.slice(0, 5) : "—"}
                  {session.durationMinutes ? ` · ${session.durationMinutes.toLocaleString("fa-IR")} دقیقه` : ""}
                </p>
              </div>
              <span className="rounded-full bg-elf/10 px-3 py-1 text-xs font-semibold text-elf">{sessionStatuses[session.status] ?? "نامشخص"}</span>
            </div>

            <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-2">
              <section>
                <h3 className="flex items-center gap-2 text-sm font-bold text-content-primary"><CalendarCheck size={16} className="text-elf" /> حضور و غیاب</h3>
                {session.attendance ? (
                  <div className="mt-2 rounded-xl bg-surface-subtle p-3 text-sm">
                    <p className="font-semibold text-content-primary">{attendanceStatuses[session.attendance.status] ?? "نامشخص"}</p>
                    {session.attendance.reason && <p className="mt-1 text-xs text-content-secondary">علت: {session.attendance.reason}</p>}
                    {session.attendance.note && <p className="mt-1 text-xs text-content-secondary">یادداشت: {session.attendance.note}</p>}
                    <p className="mt-2 text-[11px] text-content-muted">ثبت در {ShamsiDateTime(session.attendance.recordedAt)}</p>
                  </div>
                ) : <p className="mt-2 rounded-xl bg-surface-subtle p-3 text-xs text-content-muted">حضور و غیاب ثبت نشده است.</p>}
              </section>

              <section>
                <h3 className="flex items-center gap-2 text-sm font-bold text-content-primary"><Award size={16} className="text-elf" /> ارزیابی مدرس</h3>
                {session.evaluation ? (
                  <div className="mt-2 rounded-xl bg-surface-subtle p-3 text-sm">
                    <p className="font-extrabold text-elf">{session.evaluation.score === null ? "بدون نمره" : `${session.evaluation.score.toLocaleString("fa-IR")} از ۱۰۰`}</p>
                    {session.evaluation.teacherComment && <p className="mt-2 leading-6 text-content-primary">{session.evaluation.teacherComment}</p>}
                    {session.evaluation.strengths && <p className="mt-1 text-xs leading-6 text-content-secondary">نقاط قوت: {session.evaluation.strengths}</p>}
                    {session.evaluation.weaknesses && <p className="mt-1 text-xs leading-6 text-content-secondary">نیازمند تمرین: {session.evaluation.weaknesses}</p>}
                    <p className="mt-2 text-[11px] text-content-muted">ارزیابی در {ShamsiDateTime(session.evaluation.evaluatedAt)}</p>
                  </div>
                ) : <p className="mt-2 rounded-xl bg-surface-subtle p-3 text-xs text-content-muted">ارزیابی‌ای ثبت نشده است.</p>}
              </section>
            </div>

            <div className="grid gap-4 border-t border-border-default p-4 sm:p-5 lg:grid-cols-2">
              <section>
                <h3 className="flex items-center gap-2 text-sm font-bold text-content-primary"><FileText size={16} className="text-elf" /> محتوای تدریس‌شده</h3>
                {session.contents.length === 0 ? <p className="mt-2 text-xs text-content-muted">محتوایی برای این جلسه ثبت نشده است.</p> : (
                  <div className="mt-2 space-y-2">
                    {session.contents.map(content => (
                      <div key={content.id} className="rounded-xl bg-surface-subtle p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-content-primary">{content.bookItemNumber ? `${content.bookItemNumber} · ` : ""}{content.bookItemTitle}</p>
                          <span className="text-[11px] font-semibold text-elf">{contentTypes[content.type] ?? "محتوا"}</span>
                        </div>
                        <Reference from={content.fromReference} to={content.toReference} />
                        {content.teacherNote && <p className="mt-1 text-xs leading-6 text-content-secondary">{content.teacherNote}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section>
                <h3 className="flex items-center gap-2 text-sm font-bold text-content-primary"><ClipboardCheck size={16} className="text-elf" /> تمرین‌های واگذارشده</h3>
                {session.practices.length === 0 ? <p className="mt-2 text-xs text-content-muted">تمرینی برای این جلسه ثبت نشده است.</p> : (
                  <div className="mt-2 space-y-2">
                    {session.practices.map(practice => (
                      <div key={practice.id} className="rounded-xl bg-surface-subtle p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-content-primary">{practice.bookItemNumber ? `${practice.bookItemNumber} · ` : ""}{practice.bookItemTitle}</p>
                          <span className="text-[11px] font-semibold text-elf">{practiceStatuses[practice.submissionStatus] ?? "نامشخص"}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                          <Reference from={practice.fromReference} to={practice.toReference} />
                          <span className="text-xs text-content-muted">اولویت: {priorityLabels[practice.priority] ?? "—"}</span>
                          {practice.dueDate && <span className="text-xs text-content-muted">مهلت: {ShamsiDateOnly(practice.dueDate)}</span>}
                        </div>
                        {practice.instruction && <p className="mt-2 text-xs leading-6 text-content-secondary">{practice.instruction}</p>}
                        {practice.submittedAt && <p className="mt-2 text-[11px] text-content-muted">ارسال: {ShamsiDateTime(practice.submittedAt)}</p>}
                        {practice.submissionText && <p className="mt-2 whitespace-pre-wrap rounded-lg border border-border-default bg-surface-raised p-2 text-xs leading-6 text-content-primary">{practice.submissionText}</p>}
                        {practice.attachmentOriginalName && <p className="mt-2 text-xs text-content-secondary">فایل پیوست: {practice.attachmentOriginalName} {practice.attachmentSizeBytes ? `(${Math.ceil(practice.attachmentSizeBytes / 1024).toLocaleString("fa-IR")} کیلوبایت)` : ""}</p>}
                        {practice.teacherFeedback && <p className="mt-2 border-r-2 border-elf pr-2 text-xs leading-6 text-content-secondary">بازخورد مدرس: {practice.teacherFeedback}</p>}
                        {practice.reviewedAt && <p className="mt-1 text-[11px] text-content-muted">بازبینی: {ShamsiDateTime(practice.reviewedAt)}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {session.teacherNote && <div className="border-t border-border-default bg-surface-subtle px-4 py-3 text-xs leading-6 text-content-secondary"><span className="font-bold text-content-primary">یادداشت جلسه: </span>{session.teacherNote}</div>}
          </article>
        ))}
      </section>
    </main>
  );
}
