"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, AlertTriangle, Award, BookOpen, CalendarCheck, Search, Users } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateOnly } from "@/lib/shamsiDate";
import Loading from "@/app/loading";

type ProgressEvaluation = {
  id: string;
  sessionDate: string;
  score: number | null;
  practiceStatus: number;
  strengths: string | null;
  weaknesses: string | null;
  teacherComment: string | null;
  evaluatedAt: string;
};

type StudentProgressItem = {
  assignmentId: string;
  studentId: string;
  studentName: string;
  teacherName: string;
  instrumentName: string;
  bookTitle: string;
  assignmentStatus: number;
  startDate: string;
  endDate: string | null;
  totalSessions: number;
  completedSessions: number;
  scheduledSessions: number;
  studentAbsentSessions: number;
  teacherAbsentSessions: number;
  attendanceRecorded: number;
  presentSessions: number;
  lateSessions: number;
  averageScore: number | null;
  evaluatedSessions: number;
  practiceCount: number;
  submittedPractices: number;
  acceptedPractices: number;
  pendingPracticeReviews: number;
  recentEvaluations: ProgressEvaluation[];
};

const assignmentStatus: Record<number, string> = {
  1: "فعال", 2: "معلق", 3: "تکمیل‌شده", 4: "لغوشده",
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

export default function StudentProgressPage() {
  const [items, setItems] = useState<StudentProgressItem[]>([]);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = submittedSearch ? `?search=${encodeURIComponent(submittedSearch)}` : "";
      const result = await apiFetch<StudentProgressItem[]>(`/api/Dashboard/student-progress${query}`);
      setItems(Array.isArray(result) ? result : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت گزارش پیشرفت ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [submittedSearch]);

  useEffect(() => { void load(); }, [load]);

  const studentCount = new Set(items.map(x => x.studentId)).size;
  const totalCompleted = items.reduce((sum, x) => sum + x.completedSessions, 0);
  const totalPractices = items.reduce((sum, x) => sum + x.practiceCount, 0);
  const totalAccepted = items.reduce((sum, x) => sum + x.acceptedPractices, 0);

  const attentionItems = items.map(item => {
    const flags: string[] = [];
    const attendanceRate = percent(item.presentSessions + item.lateSessions, item.attendanceRecorded);
    const practiceRate = percent(item.acceptedPractices, item.practiceCount);

    if (item.evaluatedSessions >= 3 && item.averageScore !== null && item.averageScore < 60)
      flags.push("میانگین نمره کمتر از ۶۰ در حداقل سه ارزیابی");
    if (item.attendanceRecorded >= 4 && attendanceRate < 75)
      flags.push("نرخ حضور کمتر از ۷۵٪ در حداقل چهار رکورد");
    if (item.studentAbsentSessions >= 2)
      flags.push("حداقل دو غیبت هنرجو");
    if (item.practiceCount >= 4 && practiceRate < 50)
      flags.push("کمتر از نیمی از تمرین‌ها تأیید شده‌اند");

    return { ...item, flags, attentionLevel: flags.length };
  }).filter(item => item.attentionLevel > 0)
    .sort((a, b) => b.attentionLevel - a.attentionLevel ||
      (a.averageScore ?? 101) - (b.averageScore ?? 101));

  const attendanceRecordsTotal = items.reduce((sum, x) => sum + x.attendanceRecorded, 0);
  const attendanceSuccessTotal = items.reduce((sum, x) => sum + x.presentSessions + x.lateSessions, 0);
  const practiceAcceptanceRate = percent(totalAccepted, totalPractices);
  const scoredAssignments = items.filter(x => x.averageScore !== null);
  const meanAssignmentScore = scoredAssignments.length
    ? scoredAssignments.reduce((sum, x) => sum + (x.averageScore ?? 0), 0) / scoredAssignments.length
    : null;

  if (loading) return <Loading />;

  return (
    <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-elf">گزارش‌های آموزشی</p>
          <h1 className="mt-2 text-3xl font-extrabold text-content-primary">گزارش پیشرفت هنرجویان</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-content-secondary">
            نمایی از جلسات برگزارشده، حضور و غیاب، تمرین‌ها و روند ارزیابی هنرجویان در شعبه فعال.
          </p>
        </div>
        <Link href="/dashboard" className="rounded-xl border border-border-default px-4 py-2.5 text-sm font-semibold text-content-secondary hover:bg-surface-subtle">بازگشت به داشبورد</Link>
      </header>

      <form onSubmit={event => { event.preventDefault(); setSubmittedSearch(search.trim()); }} className="flex flex-col gap-2 rounded-2xl border border-border-default bg-surface-raised p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted" />
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="جست‌وجوی نام هنرجو، ساز یا مدرس" className="min-h-11 w-full rounded-xl border border-border-default bg-surface-page pr-10 pl-3 text-sm text-content-primary outline-none focus:border-elf" />
        </div>
        <button type="submit" className="min-h-11 rounded-xl bg-elf px-5 text-sm font-bold text-white hover:opacity-90">جست‌وجو</button>
      </form>

      {error && <div role="alert" className="rounded-2xl border border-status-danger/30 bg-status-danger-bg p-4 text-sm text-status-danger">{error}</div>}

      {!error && items.length > 0 && (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="هنرجویان در این فهرست" value={studentCount.toLocaleString("fa-IR")} />
          <Metric label="تخصیص‌های آموزشی" value={items.length.toLocaleString("fa-IR")} />
          <Metric label="جلسات برگزارشده" value={totalCompleted.toLocaleString("fa-IR")} />
          <Metric label="تمرین‌های تأییدشده" value={`${totalAccepted.toLocaleString("fa-IR")} / ${totalPractices.toLocaleString("fa-IR")}`} />
        </section>
      )}

      {items.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-content-primary">مقایسه شاخص‌های آموزشی</h2>
            <p className="mt-1 text-sm text-content-muted">خلاصه شاخص‌ها بر اساس تخصیص‌های قابل‌مشاهده با توجه به نقش و شعبه فعال است؛ تخصیص‌های یک هنرجو ممکن است در چند ساز جداگانه باشند.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric label="میانگین میانگین نمره تخصیص‌ها" value={meanAssignmentScore === null ? "—" : meanAssignmentScore.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} suffix={meanAssignmentScore === null ? "" : " از ۱۰۰"} />
            <Metric label="نرخ حضور و تأخیر ثبت‌شده" value={attendanceRecordsTotal ? percent(attendanceSuccessTotal, attendanceRecordsTotal).toLocaleString("fa-IR") : "—"} suffix={attendanceRecordsTotal ? "٪" : ""} />
            <Metric label="نرخ تأیید تمرین‌ها" value={totalPractices ? practiceAcceptanceRate.toLocaleString("fa-IR") : "—"} suffix={totalPractices ? "٪" : ""} />
          </div>

          <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-default p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle size={18} className="text-status-warning" />
                <h3 className="font-bold text-content-primary">موارد نیازمند پیگیری</h3>
              </div>
              <span className="rounded-full bg-status-warning-bg px-3 py-1 text-xs font-bold text-status-warning">{attentionItems.length.toLocaleString("fa-IR")} تخصیص</span>
            </div>
            {attentionItems.length === 0 ? (
              <p className="p-5 text-sm text-content-secondary">با داده‌های فعلی، هیچ‌یک از آستانه‌های هشدار تعریف‌شده فعال نشده است. نبود هشدار به‌معنای ارزیابی قطعی وضعیت هنرجو نیست.</p>
            ) : (
              <div className="divide-y divide-border-default">
                {attentionItems.map(item => (
                  <div key={item.assignmentId} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <Link href={`/dashboard/student-progress/${item.assignmentId}`} className="font-bold text-elf hover:underline">{item.studentName}</Link>
                      <p className="mt-1 text-xs text-content-muted">{item.instrumentName} · مدرس: {item.teacherName}</p>
                      <ul className="mt-2 space-y-1">
                        {item.flags.map(flag => <li key={flag} className="text-xs leading-5 text-status-warning">• {flag}</li>)}
                      </ul>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-xs text-content-muted">{item.averageScore === null ? "بدون نمره" : `میانگین ${item.averageScore.toLocaleString("fa-IR")}`}</span>
                      <Link href={`/dashboard/student-progress/${item.assignmentId}`} className="rounded-lg border border-border-default px-3 py-2 text-xs font-semibold text-content-secondary hover:bg-surface-subtle">پرونده آموزشی</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <p className="text-xs leading-6 text-content-muted">آستانه‌های هشدار: میانگین کمتر از ۶۰ با حداقل ۳ ارزیابی؛ حضور کمتر از ۷۵٪ با حداقل ۴ رکورد؛ حداقل ۲ غیبت هنرجو؛ یا تأیید کمتر از ۵۰٪ تمرین‌ها با حداقل ۴ تمرین. این موارد ابزار غربالگری اولیه‌اند و تصمیم آموزشی باید با بررسی مدرس یا مسئول آموزش انجام شود.</p>
        </section>
      )}

      {items.length === 0 && !error ? (
        <section className="rounded-3xl border border-dashed border-border-default bg-surface-raised p-10 text-center">
          <Users size={36} className="mx-auto text-elf" />
          <h2 className="mt-4 text-lg font-bold text-content-primary">موردی برای نمایش وجود ندارد</h2>
          <p className="mt-2 text-sm text-content-muted">با توجه به نقش و شعبه فعال، تخصیص آموزشی قابل گزارشی پیدا نشد.</p>
        </section>
      ) : (
        <section className="space-y-4">
          {items.map(item => {
            const attendanceRate = percent(item.presentSessions + item.lateSessions, item.attendanceRecorded);
            const practiceRate = percent(item.acceptedPractices, item.practiceCount);
            const sessionRate = percent(item.completedSessions, item.totalSessions);
            return (
              <article key={item.assignmentId} className="overflow-hidden rounded-3xl border border-border-default bg-surface-raised shadow-sm">
                <div className="flex flex-col gap-3 border-b border-border-default p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/dashboard/student-progress/${item.assignmentId}`} className="text-lg font-extrabold text-elf hover:underline">{item.studentName}</Link>
                      <span className="rounded-full bg-elf/10 px-3 py-1 text-xs font-semibold text-elf">{assignmentStatus[item.assignmentStatus] ?? "نامشخص"}</span>
                    </div>
                    <p className="mt-1 text-sm text-content-secondary">{item.instrumentName} · {item.bookTitle}</p>
                    <p className="mt-1 text-xs text-content-muted">مدرس: {item.teacherName} · شروع: {ShamsiDateOnly(item.startDate)}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:min-w-64">
                    <Metric label="میانگین نمره" value={item.averageScore === null ? "—" : item.averageScore.toLocaleString("fa-IR")} suffix={item.averageScore === null ? "" : " از ۱۰۰"} />
                    <Metric label="تعداد ارزیابی" value={item.evaluatedSessions.toLocaleString("fa-IR")} />
                  </div>
                </div>

                <div className="grid gap-3 p-5 sm:grid-cols-3">
                  <div className="rounded-2xl border border-border-default p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-content-primary"><CalendarCheck size={17} className="text-elf" /> جلسات آموزشی</div>
                    <p className="mt-3 text-xl font-extrabold text-content-primary">{item.completedSessions.toLocaleString("fa-IR")} <span className="text-xs font-medium text-content-muted">از {item.totalSessions.toLocaleString("fa-IR")}</span></p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-elf" style={{ width: `${sessionRate}%` }} /></div>
                    <p className="mt-2 text-xs text-content-muted">برگزاری {sessionRate.toLocaleString("fa-IR")}٪ · برنامه‌ریزی‌شده {item.scheduledSessions.toLocaleString("fa-IR")}</p>
                    <p className="mt-1 text-xs text-content-muted">غیبت هنرجو {item.studentAbsentSessions.toLocaleString("fa-IR")} · غیبت مدرس {item.teacherAbsentSessions.toLocaleString("fa-IR")}</p>
                  </div>

                  <div className="rounded-2xl border border-border-default p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-content-primary"><Activity size={17} className="text-elf" /> حضور و غیاب</div>
                    <p className="mt-3 text-xl font-extrabold text-content-primary">{attendanceRate.toLocaleString("fa-IR")}٪</p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-elf" style={{ width: `${attendanceRate}%` }} /></div>
                    <p className="mt-2 text-xs text-content-muted">حاضر یا با تأخیر: {item.presentSessions + item.lateSessions} از {item.attendanceRecorded} ثبت حضور</p>
                    <p className="mt-1 text-xs text-content-muted">ثبت‌نشده: {Math.max(0, item.completedSessions - item.attendanceRecorded).toLocaleString("fa-IR")}</p>
                  </div>

                  <div className="rounded-2xl border border-border-default p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-content-primary"><BookOpen size={17} className="text-elf" /> تمرین‌ها</div>
                    <p className="mt-3 text-xl font-extrabold text-content-primary">{practiceRate.toLocaleString("fa-IR")}٪</p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-elf" style={{ width: `${practiceRate}%` }} /></div>
                    <p className="mt-2 text-xs text-content-muted">تأییدشده {item.acceptedPractices} از {item.practiceCount}</p>
                    <p className="mt-1 text-xs text-content-muted">ارسال‌شده {item.submittedPractices} · در انتظار بررسی {item.pendingPracticeReviews}</p>
                  </div>
                </div>

                <div className="border-t border-border-default px-5 py-4">
                  <div className="flex items-center gap-2"><Award size={17} className="text-elf" /><h3 className="text-sm font-bold text-content-primary">روند ارزیابی‌های اخیر</h3></div>
                  {item.recentEvaluations.length === 0 ? (
                    <p className="mt-3 text-sm text-content-muted">هنوز ارزیابی‌ای برای این تخصیص ثبت نشده است.</p>
                  ) : (
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      {item.recentEvaluations.map(evaluation => (
                        <div key={evaluation.id} className="rounded-xl bg-surface-subtle p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-content-secondary">{ShamsiDateOnly(evaluation.sessionDate)}</span>
                            <span className="text-sm font-extrabold text-elf">{evaluation.score === null ? "بدون نمره" : `${evaluation.score.toLocaleString("fa-IR")} از ۱۰۰`}</span>
                          </div>
                          {evaluation.teacherComment && <p className="mt-2 text-sm leading-6 text-content-primary">{evaluation.teacherComment}</p>}
                          {evaluation.strengths && <p className="mt-1 text-xs leading-6 text-content-secondary">نقاط قوت: {evaluation.strengths}</p>}
                          {evaluation.weaknesses && <p className="mt-1 text-xs leading-6 text-content-secondary">نیازمند تمرین: {evaluation.weaknesses}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
