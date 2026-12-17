"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, GraduationCap, Receipt, Search, Users, Wallet } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import Loading from "@/app/loading";

type Assignment = {
  assignmentId: string;
  studentId: string;
  studentName: string;
  teacherId: string;
  teacherName: string;
  instrumentName: string;
  assignmentStatus: number;
  paymentPlan: number;
  sessionFee: number;
  totalSessions: number;
  completedSessions: number;
  studentAbsentSessions: number;
  teacherAbsentSessions: number;
  attendanceRecorded: number;
  presentOrLate: number;
  averageScore: number | null;
  evaluationCount: number;
  practiceCount: number;
  acceptedPractices: number;
  pendingPracticeReviews: number;
  invoicedAmount: number | null;
  paidAmount: number | null;
  outstandingAmount: number | null;
};

type StudentRow = {
  studentId: string;
  studentName: string;
  assignmentCount: number;
  totalSessions: number;
  completedSessions: number;
  attendanceRecorded: number;
  presentOrLate: number;
  averageScore: number | null;
  evaluationCount: number;
  practiceCount: number;
  acceptedPractices: number;
  invoicedAmount: number | null;
  paidAmount: number | null;
  outstandingAmount: number | null;
  pendingReceiptAmount: number | null;
  teachers: string[];
  assignments: Assignment[];
};

type TeacherRow = {
  teacherId: string;
  teacherName: string;
  studentCount: number;
  assignmentCount: number;
  totalSessions: number;
  completedSessions: number;
  averageScore: number | null;
  evaluationCount: number;
  invoicedAmount: number | null;
  paidAmount: number | null;
  outstandingAmount: number | null;
  assignments: Assignment[];
};

type Report = {
  canViewFinance: boolean;
  summary: {
    studentCount: number;
    teacherCount: number;
    assignmentCount: number;
    totalSessions: number;
    completedSessions: number;
    invoicedAmount: number | null;
    paidAmount: number | null;
    outstandingAmount: number | null;
    pendingReceiptAmount: number | null;
  };
  students: StudentRow[];
  teachers: TeacherRow[];
};

const money = (value: number | null | undefined) =>
  value == null ? "—" : Math.round(value).toLocaleString("fa-IR");

const percent = (value: number, total: number) =>
  total > 0 ? Math.round((value / total) * 100) : null;

const assignmentStatus: Record<number, string> = {
  1: "فعال", 2: "معلق", 3: "تکمیل‌شده", 4: "لغوشده",
};

function Metric({ label, value, suffix = "" }: { label: string; value: string | number; suffix?: string }) {
  return (
    <div className="rounded-xl bg-surface-subtle p-3">
      <p className="text-xs text-content-muted">{label}</p>
      <p className="mt-1 text-lg font-extrabold tabular-nums text-content-primary">{value}{suffix}</p>
    </div>
  );
}

function FinanceMetrics({ invoiced, paid, outstanding, pending }: {
  invoiced: number | null; paid: number | null; outstanding: number | null; pending?: number | null;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <Metric label="مبلغ فاکتورهای قطعی" value={money(invoiced)} />
      <Metric label="وجه وصول‌شده" value={money(paid)} />
      <Metric label="مانده قابل‌وصول" value={money(outstanding)} />
      {pending != null && pending > 0 && <Metric label="دریافت‌های در انتظار تأیید" value={money(pending)} />}
    </div>
  );
}

export default function EducationFinanceReportPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [view, setView] = useState<"students" | "teachers">("students");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = submittedSearch ? `?search=${encodeURIComponent(submittedSearch)}` : "";
      const result = await apiFetch<Report>(`/api/Dashboard/education-finance-report${query}`);
      setReport(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت گزارش یکپارچه ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [submittedSearch]);

  useEffect(() => { void load(); }, [load]);

  const summary = report?.summary;
  const rows = useMemo(() => view === "students" ? report?.students ?? [] : report?.teachers ?? [], [report, view]);

  if (loading) return <Loading />;

  return (
    <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-elf">گزارش‌های مدیریتی</p>
          <h1 className="mt-2 text-3xl font-extrabold text-content-primary">گزارش یکپارچه مالی و آموزشی</h1>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-content-secondary">
            ارتباط فاکتورها و دریافتی‌ها با تخصیص‌ها، جلسات، حضور و ارزیابی‌های آموزشی در شعبه فعال.
          </p>
        </div>
        <Link href="/dashboard" className="rounded-xl border border-border-default px-4 py-2.5 text-sm font-semibold text-content-secondary hover:bg-surface-subtle">بازگشت به داشبورد</Link>
      </header>

      <form onSubmit={event => { event.preventDefault(); setSubmittedSearch(search.trim()); }} className="flex flex-col gap-2 rounded-2xl border border-border-default bg-surface-raised p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted" />
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="جست‌وجوی نام هنرجو، مدرس یا ساز" className="min-h-11 w-full rounded-xl border border-border-default bg-surface-page pr-10 pl-3 text-sm text-content-primary outline-none focus:border-elf" />
        </div>
        <button type="submit" className="min-h-11 rounded-xl bg-elf px-5 text-sm font-bold text-white hover:opacity-90">جست‌وجو</button>
      </form>

      {error && <div role="alert" className="rounded-2xl border border-status-danger/30 bg-status-danger-bg p-4 text-sm text-status-danger">{error}</div>}

      {summary && (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="هنرجویان در گزارش" value={summary.studentCount.toLocaleString("fa-IR")} />
          <Metric label="مدرسان در گزارش" value={summary.teacherCount.toLocaleString("fa-IR")} />
          <Metric label="تخصیص‌های آموزشی" value={summary.assignmentCount.toLocaleString("fa-IR")} />
          <Metric label="جلسات برگزارشده" value={`${summary.completedSessions.toLocaleString("fa-IR")} از ${summary.totalSessions.toLocaleString("fa-IR")}`} />
        </section>
      )}

      {report?.canViewFinance && summary && (
        <section className="space-y-3 rounded-3xl border border-border-default bg-surface-raised p-4 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-content-primary"><Wallet size={18} className="text-elf" /> خلاصه مالی شعبه</div>
          <FinanceMetrics invoiced={summary.invoicedAmount} paid={summary.paidAmount} outstanding={summary.outstandingAmount} pending={summary.pendingReceiptAmount} />
          <p className="text-xs leading-6 text-content-muted">مبالغ فاکتورهای پیش‌نویس و لغوشده در جمع لحاظ نشده‌اند. وجه وصول‌شده بر اساس تراکنش‌های موفق و مانده بر اساس وضعیت قطعی فاکتور محاسبه می‌شود.</p>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-content-primary">جزئیات گزارش</h2>
            <p className="mt-1 text-sm text-content-muted">برای مشاهده شاخص‌ها، نمای هنرجویان یا مدرسان را انتخاب کنید.</p>
          </div>
          <div className="inline-flex rounded-xl border border-border-default bg-surface-raised p-1">
            <button type="button" onClick={() => setView("students")} className={`rounded-lg px-4 py-2 text-sm font-bold ${view === "students" ? "bg-elf text-white" : "text-content-secondary hover:bg-surface-subtle"}`}><Users size={15} className="ml-1 inline" />هنرجویان</button>
            <button type="button" onClick={() => setView("teachers")} className={`rounded-lg px-4 py-2 text-sm font-bold ${view === "teachers" ? "bg-elf text-white" : "text-content-secondary hover:bg-surface-subtle"}`}><GraduationCap size={15} className="ml-1 inline" />مدرسان</button>
          </div>
        </div>

        {rows.length === 0 && !error ? (
          <div className="rounded-3xl border border-dashed border-border-default bg-surface-raised p-10 text-center">
            <BookOpen size={36} className="mx-auto text-elf" />
            <h3 className="mt-4 font-bold text-content-primary">اطلاعاتی برای نمایش پیدا نشد</h3>
            <p className="mt-2 text-sm text-content-muted">با فیلتر فعلی، تخصیص آموزشی مرتبطی در شعبه فعال وجود ندارد.</p>
          </div>
        ) : view === "students" ? (
          <div className="space-y-4">
            {(report?.students ?? []).map(student => (
              <article key={student.studentId} className="overflow-hidden rounded-3xl border border-border-default bg-surface-raised">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default p-5">
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-extrabold text-content-primary"><Users size={19} className="text-elf" />{student.studentName}</h3>
                    <p className="mt-1 text-xs text-content-muted">{student.assignmentCount.toLocaleString("fa-IR")} تخصیص · مدرسان: {student.teachers.join("، ") || "—"}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-content-muted"><Receipt size={15} />{student.evaluationCount.toLocaleString("fa-IR")} ارزیابی</div>
                </div>
                {report?.canViewFinance && <div className="p-4"><FinanceMetrics invoiced={student.invoicedAmount} paid={student.paidAmount} outstanding={student.outstandingAmount} pending={student.pendingReceiptAmount} /></div>}
                <div className="grid gap-2 px-4 pb-4 sm:grid-cols-3">
                  <Metric label="جلسات برگزارشده" value={`${student.completedSessions.toLocaleString("fa-IR")} از ${student.totalSessions.toLocaleString("fa-IR")}`} />
                  <Metric label="نرخ حضور ثبت‌شده" value={percent(student.presentOrLate, student.attendanceRecorded) == null ? "—" : `${percent(student.presentOrLate, student.attendanceRecorded)}٪`} />
                  <Metric label="تمرین‌های تأییدشده" value={`${student.acceptedPractices.toLocaleString("fa-IR")} از ${student.practiceCount.toLocaleString("fa-IR")}`} />
                </div>
                <div className="border-t border-border-default">
                  {student.assignments.map(assignment => (
                    <div key={assignment.assignmentId} className="grid gap-3 border-b border-border-default p-4 last:border-b-0 md:grid-cols-[1.4fr_1fr_1fr] md:items-center">
                      <div>
                        <p className="font-bold text-content-primary">{assignment.instrumentName}</p>
                        <p className="mt-1 text-xs text-content-muted">مدرس: {assignment.teacherName} · وضعیت: {assignmentStatus[assignment.assignmentStatus] ?? "نامشخص"}</p>
                      </div>
                      <div className="text-xs leading-6 text-content-secondary">
                        <p>جلسات: {assignment.completedSessions.toLocaleString("fa-IR")} از {assignment.totalSessions.toLocaleString("fa-IR")}</p>
                        <p>میانگین ارزیابی: {assignment.averageScore == null ? "—" : assignment.averageScore.toLocaleString("fa-IR")}</p>
                      </div>
                      {report?.canViewFinance && (
                        <div className="text-xs leading-6 text-content-secondary">
                          <p>فاکتور آموزشی منتسب: {money(assignment.invoicedAmount)}</p>
                          <p>وصول‌شده: {money(assignment.paidAmount)} · مانده: {money(assignment.outstandingAmount)}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {(report?.teachers ?? []).map(teacher => (
              <article key={teacher.teacherId} className="overflow-hidden rounded-3xl border border-border-default bg-surface-raised">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default p-5">
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-extrabold text-content-primary"><GraduationCap size={19} className="text-elf" />{teacher.teacherName}</h3>
                    <p className="mt-1 text-xs text-content-muted">{teacher.studentCount.toLocaleString("fa-IR")} هنرجو · {teacher.assignmentCount.toLocaleString("fa-IR")} تخصیص</p>
                  </div>
                  <div className="text-xs text-content-muted">{teacher.evaluationCount.toLocaleString("fa-IR")} ارزیابی</div>
                </div>
                {report?.canViewFinance && <div className="p-4"><FinanceMetrics invoiced={teacher.invoicedAmount} paid={teacher.paidAmount} outstanding={teacher.outstandingAmount} /></div>}
                <div className="grid gap-2 px-4 pb-4 sm:grid-cols-3">
                  <Metric label="جلسات برگزارشده" value={`${teacher.completedSessions.toLocaleString("fa-IR")} از ${teacher.totalSessions.toLocaleString("fa-IR")}`} />
                  <Metric label="میانگین نمره ارزیابی" value={teacher.averageScore == null ? "—" : teacher.averageScore.toLocaleString("fa-IR")} />
                  <Metric label="تعداد ارزیابی‌ها" value={teacher.evaluationCount.toLocaleString("fa-IR")} />
                </div>
                <div className="border-t border-border-default">
                  {teacher.assignments.map(assignment => (
                    <div key={assignment.assignmentId} className="grid gap-2 border-b border-border-default p-4 last:border-b-0 sm:grid-cols-3">
                      <div><p className="font-bold text-content-primary">{assignment.studentName}</p><p className="mt-1 text-xs text-content-muted">{assignment.instrumentName}</p></div>
                      <div className="text-xs leading-6 text-content-secondary">جلسات: {assignment.completedSessions.toLocaleString("fa-IR")} از {assignment.totalSessions.toLocaleString("fa-IR")} · ارزیابی: {assignment.averageScore == null ? "—" : assignment.averageScore.toLocaleString("fa-IR")}</div>
                      {report?.canViewFinance && <div className="text-xs leading-6 text-content-secondary">فاکتور منتسب: {money(assignment.invoicedAmount)} · وصول: {money(assignment.paidAmount)} · مانده: {money(assignment.outstandingAmount)}</div>}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="rounded-2xl border border-border-default bg-surface-subtle p-4 text-xs leading-7 text-content-secondary">
        <p className="font-bold text-content-primary">روش محاسبه و محدودیت انتساب مالی</p>
        <p>جمع مالی هر هنرجو شامل همه فاکتورهای قطعی همان هنرجو در شعبه فعال است؛ بنابراین ممکن است خدمات غیرآموزشی یا فاکتورهای عمومی را هم دربر بگیرد. انتساب مبلغ به مدرس یا تخصیص فقط برای فاکتورهای جلسات آموزشی دارای شناسه اتصال معتبر انجام می‌شود. فاکتورهای عمومی به مدرس خاصی نسبت داده نمی‌شوند تا مبلغی به اشتباه دوباره‌شماری نشود.</p>
        <p>وصول‌شده بر اساس مبلغ ثبت‌شده در فاکتور پس از تأیید موفق تراکنش است؛ دریافت‌های در انتظار تأیید جدا نمایش داده می‌شوند. گزارش صرفاً اطلاعات مجاز نقش جاری و شعبه فعال را نمایش می‌دهد.</p>
      </div>
    </main>
  );
}
