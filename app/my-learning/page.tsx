"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, CalendarDays, Clock3, GraduationCap, ListChecks, Music2, RefreshCw, UserRound } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import Loading from "@/app/loading";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

type LearningSession = {
  id: string;
  sessionDate: string;
  startTime: string | null;
  endTime: string | null;
  durationMinutes: number | null;
  status: number;
  attendanceStatus: number | null;
  practiceAssignments?: { id: string; title: string; instruction: string | null; dueDate: string | null; priority: number; fromReference: string | null; toReference: string | null; submissionStatus?: number; submittedAt?: string | null; teacherFeedback?: string | null; reviewedAt?: string | null }[];
  lessonContents?: { id: string; title: string; type: number; fromReference: string | null; toReference: string | null; teacherNote: string | null }[];
  evaluation?: { practiceStatus: number; score: number | null; strengths: string | null; weaknesses: string | null; teacherComment: string | null; evaluatedAt: string } | null;
};

type TeachingPlan = {
  id: string;
  displayOrder: number;
  startDate: string;
  endDate: string | null;
  status: number;
  objective: string | null;
  bookTitle: string;
  startItemTitle: string;
  targetItemTitle: string | null;
};

type LearningInvoice = {
  id: string;
  invoiceDate: string;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: number;
  description: string | null;
  items: { id: string; description: string; unitPrice: number; quantity: number; totalAmount: number }[];
  payments: { id: string; amount: number; paymentDate: string; paymentMethod: string; referenceNumber: string | null; transactions?: { id: string; type: number; status: number; amount: number; transactionDate: string; referenceNumber: string | null }[] }[];
};

type LearningAssignment = {
  id: string;
  studentId: string;
  studentName: string;
  bookId: string;
  bookTitle: string;
  teacherId: string;
  teacherName: string;
  instrumentId: string;
  instrumentName: string;
  startDate: string;
  endDate: string | null;
  sessionFee: number;
  paymentPlan: number;
  status: number;
  sessions: LearningSession[];
  teachingPlans: TeachingPlan[];
};

const assignmentLabels: Record<number, string> = { 1: "فعال", 2: "معلق", 3: "تکمیل‌شده", 4: "لغوشده", 5: "در انتظار تأیید مدرس", 6: "در انتظار تعیین شهریه", 7: "در انتظار پرداخت جلسه اول", 8: "آماده رزرو جلسه اول", 9: "منقضی‌شده" };
const sessionLabels: Record<number, string> = { 1: "برنامه‌ریزی‌شده", 2: "برگزارشده", 3: "لغوشده", 4: "غیبت هنرجو", 5: "غیبت مدرس" };
const planLabels: Record<number, string> = { 1: "پیش‌نویس", 2: "فعال", 3: "تکمیل‌شده", 4: "لغوشده" };
const invoiceLabels: Record<number, string> = { 1: "پیش‌نویس", 2: "پرداخت‌نشده", 3: "پرداخت بخشی", 4: "تسویه‌شده", 5: "لغوشده" };
const paymentLabels: Record<number, string> = { 1: "پرداخت هر جلسه", 2: "پیش‌پرداخت", 3: "ماهانه", 4: "بسته‌ای" };

function dateLabel(value: string | null) {
  if (!value) return "تعیین نشده";
  const formatted = ShamsiDateOnly(value);
  return formatted === "—" ? value : formatted;
}

function timeLabel(value: string | null) {
  return value ? value.slice(0, 5) : "";
}

function sessionDateTime(session: LearningSession) {
  return [dateLabel(session.sessionDate), timeLabel(session.startTime)].filter(Boolean).join(" · ");
}

function sessionTone(status: number) {
  if (status === 2) return "bg-status-success-bg text-status-success";
  if (status === 3 || status === 4 || status === 5) return "bg-surface-muted text-content-secondary";
  return "bg-elf/10 text-elf";
}

export default function MyLearningPage() {
  const [assignments, setAssignments] = useState<LearningAssignment[]>([]);
  const [invoices, setInvoices] = useState<LearningInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [assignmentResult, invoiceResult] = await Promise.all([
        apiFetch<LearningAssignment[]>("/api/LessonAssignments/mine", { includeBranch: false }),
        apiFetch<LearningInvoice[]>("/api/Invoices/mine", { includeBranch: false }).catch(() => [] as LearningInvoice[]),
      ]);
      setAssignments(Array.isArray(assignmentResult) ? assignmentResult : []);
      setInvoices(Array.isArray(invoiceResult) ? invoiceResult : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت مسیر آموزشی ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load, refresh]);

  const financialSummary = useMemo(() => {
    const active = invoices.filter(invoice => invoice.status !== 1 && invoice.status !== 5);
    return {
      total: active.reduce((sum, invoice) => sum + invoice.totalAmount, 0),
      paid: active.reduce((sum, invoice) => sum + invoice.paidAmount, 0),
      remaining: active.reduce((sum, invoice) => sum + invoice.remainingAmount, 0),
    };
  }, [invoices]);

  const learningInsights = useMemo(() => {
    const sessions = assignments.flatMap(assignment => (assignment.sessions ?? []).map(session => ({
      ...session,
      assignmentTitle: assignment.instrumentName + " · " + assignment.bookTitle,
    })));
    const practices = sessions.flatMap(session => (session.practiceAssignments ?? []).map(practice => ({
      ...practice,
      sessionDate: session.sessionDate,
      assignmentTitle: session.assignmentTitle,
      sessionId: session.id,
    }))).sort((a, b) => (a.dueDate ?? "9999-12-31").localeCompare(b.dueDate ?? "9999-12-31"));
    const evaluations = sessions.filter(session => session.evaluation).map(session => ({
      id: session.id,
      sessionDate: session.sessionDate,
      assignmentTitle: session.assignmentTitle,
      ...session.evaluation!,
    })).sort((a, b) => new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime());
    const nextSessions = sessions.filter(session => session.status === 1).sort((a, b) =>
      new Date(a.sessionDate).getTime() - new Date(b.sessionDate).getTime());
    return { sessions, practices, evaluations, nextSessions };
  }, [assignments]);

  const nextSessionByAssignment = useMemo(() => {
    const now = Date.now();
    const result = new Map<string, LearningSession | null>();
    for (const assignment of assignments) {
      const next = [...(assignment.sessions ?? [])]
        .filter(session => session.status === 1 && new Date(session.sessionDate).getTime() >= now)
        .sort((a, b) => new Date(a.sessionDate).getTime() - new Date(b.sessionDate).getTime())[0] ?? null;
      result.set(assignment.id, next);
    }
    return result;
  }, [assignments]);

  if (loading) return <Loading />;

  return (
    <main dir="rtl" className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/dashboard/profile" className="inline-flex items-center gap-2 text-sm text-content-muted hover:text-elf"><ArrowRight size={16}/> بازگشت به پروفایل</Link>
          <p className="mt-5 text-sm font-semibold text-elf">حساب هنرجویی</p>
          <h1 className="mt-2 text-3xl font-extrabold text-content-primary">مسیر آموزشی من</h1>
          <p className="mt-2 text-sm leading-7 text-content-secondary">اطلاعات تخصیص، مدرس، برنامه آموزشی و جلسات کلاس خود را از این قسمت دنبال کنید.</p>
        </div>
        <button type="button" onClick={() => setRefresh(value => value + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm font-semibold text-content-secondary hover:bg-surface-subtle"><RefreshCw size={16}/> تازه‌سازی</button>
      </header>

      {error && <div role="alert" className="rounded-2xl border border-status-danger/30 bg-status-danger-bg p-4 text-sm text-status-danger">{error}</div>}

      {!error && assignments.length === 0 && (
        <section className="rounded-3xl border border-dashed border-border-default bg-surface-raised p-8 text-center sm:p-12">
          <GraduationCap size={38} className="mx-auto text-elf"/>
          <h2 className="mt-4 text-lg font-bold text-content-primary">هنوز تخصیص آموزشی برای شما ثبت نشده است</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-content-muted">پس از تأیید درخواست و تکمیل تخصیص توسط آموزشگاه، اطلاعات مدرس و کلاس در این صفحه نمایش داده می‌شود.</p>
          <Link href="/enrollment/requests" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-elf px-5 py-2.5 text-sm font-bold text-white">پیگیری درخواست‌های ثبت‌نام</Link>
        </section>
      )}

      {assignments.length > 0 && (
        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><div className="flex items-center gap-2 text-xs text-content-muted"><CalendarDays size={16}/>جلسات برنامه‌ریزی‌شده</div><p className="mt-2 text-2xl font-extrabold text-content-primary">{learningInsights.nextSessions.length.toLocaleString("fa-IR")}</p></div>
          <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><div className="flex items-center gap-2 text-xs text-content-muted"><ListChecks size={16}/>تمرین‌های تعیین‌شده</div><p className="mt-2 text-2xl font-extrabold text-content-primary">{learningInsights.practices.length.toLocaleString("fa-IR")}</p></div>
          <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><div className="flex items-center gap-2 text-xs text-content-muted"><Award size={16}/>ارزیابی‌های ثبت‌شده</div><p className="mt-2 text-2xl font-extrabold text-content-primary">{learningInsights.evaluations.length.toLocaleString("fa-IR")}</p></div>
        </section>
      )}

      {learningInsights.practices.length > 0 && (
        <section className="rounded-3xl border border-border-default bg-surface-raised p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2"><ListChecks size={19} className="text-elf"/><h2 className="text-lg font-extrabold text-content-primary">تمرین‌های من</h2></div>
          <p className="mt-1 text-sm text-content-muted">تمرین‌های ثبت‌شده توسط مدرس و مهلت انجام آن‌ها</p>
          <div className="mt-4 space-y-3">
            {learningInsights.practices.map(practice => {
              const overdue = practice.dueDate && practice.dueDate < new Date().toISOString().slice(0, 10);
              return <article key={practice.id} className="rounded-xl border border-border-default p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><p className="font-bold text-content-primary">{practice.title}</p><p className="mt-1 text-xs text-content-muted">{practice.assignmentTitle}</p></div>
                  <div className="flex flex-wrap gap-2"><span className={"rounded-full px-3 py-1 text-xs font-semibold " + (overdue ? "bg-status-danger-bg text-status-danger" : "bg-elf/10 text-elf")}>{overdue ? "مهلت گذشته" : practice.priority === 3 ? "اولویت زیاد" : practice.priority === 1 ? "اولویت کم" : "اولویت عادی"}</span><span className="rounded-full bg-surface-subtle px-3 py-1 text-xs text-content-secondary">{({1:"ارسال نشده",2:"در انتظار بررسی",3:"نیازمند اصلاح",4:"تأیید شده"} as Record<number,string>)[practice.submissionStatus ?? 1]}</span></div>
                </div>
                {practice.instruction && <p className="mt-3 text-sm leading-6 text-content-secondary">{practice.instruction}</p>}{practice.teacherFeedback && <p className="mt-2 rounded-lg bg-surface-subtle p-3 text-sm leading-6 text-content-secondary">بازخورد مدرس: {practice.teacherFeedback}</p>}
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-content-muted">
                  {practice.dueDate && <span>مهلت انجام: {dateLabel(practice.dueDate)}</span>}
                  {(practice.fromReference || practice.toReference) && <span>بخش تمرین: {practice.fromReference ?? "—"} تا {practice.toReference ?? "—"}</span>}
                  <Link href={"/dashboard/lesson-sessions/" + practice.sessionId} className="font-semibold text-elf hover:underline">مشاهده جلسه مرتبط</Link>
                </div>
              </article>;
            })}
          </div>
        </section>
      )}

      {learningInsights.evaluations.length > 0 && (
        <section className="rounded-3xl border border-border-default bg-surface-raised p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2"><Award size={19} className="text-elf"/><h2 className="text-lg font-extrabold text-content-primary">آخرین بازخوردهای مدرس</h2></div>
          <div className="mt-4 space-y-3">
            {learningInsights.evaluations.slice(0, 5).map(evaluation => <article key={evaluation.id} className="rounded-xl bg-surface-subtle p-4">
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold text-content-primary">{evaluation.assignmentTitle}</p>{evaluation.score !== null && <span className="rounded-lg bg-status-success-bg px-2.5 py-1 text-xs font-bold text-status-success">امتیاز {evaluation.score.toLocaleString("fa-IR")} از ۱۰۰</span>}</div>
              <p className="mt-1 text-xs text-content-muted">{dateLabel(evaluation.sessionDate)} · وضعیت تمرین: {({1:"تعیین نشده",2:"انجام نشده",3:"نسبی",4:"کامل"} as Record<number,string>)[evaluation.practiceStatus] ?? "نامشخص"}</p>
              {evaluation.strengths && <p className="mt-3 text-sm text-status-success">نقاط قوت: {evaluation.strengths}</p>}
              {evaluation.weaknesses && <p className="mt-1 text-sm text-status-warning">نیازمند تمرین بیشتر: {evaluation.weaknesses}</p>}
              {evaluation.teacherComment && <p className="mt-2 text-sm leading-6 text-content-secondary">{evaluation.teacherComment}</p>}
            </article>)}
          </div>
        </section>
      )}

      {invoices.length > 0 && (
        <section className="rounded-3xl border border-border-default bg-surface-raised p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="text-lg font-extrabold text-content-primary">وضعیت مالی و فاکتورها</h2><p className="mt-1 text-sm text-content-muted">فاکتورها و پرداخت‌های ثبت‌شده برای حساب هنرجویی شما</p></div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <FinancialTotal label="مجموع فاکتورهای قطعی" value={financialSummary.total} />
            <FinancialTotal label="مجموع پرداخت موفق" value={financialSummary.paid} tone="success" />
            <FinancialTotal label="مانده قابل پرداخت" value={financialSummary.remaining} tone={financialSummary.remaining > 0 ? "warning" : "success"} />
          </div>
          <div className="mt-4 space-y-3">
            {invoices.map(invoice => (
              <article key={invoice.id} className="rounded-2xl border border-border-default p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div><p className="font-bold text-content-primary">فاکتور {dateLabel(invoice.invoiceDate)}</p><p className="mt-1 text-xs text-content-muted">{invoice.description?.split(" | CB-SESSIONS:")[0]?.split(" | CB-SESSION:")[0] || "شهریه و خدمات آموزشی"}</p></div>
                  <span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-content-secondary">{invoiceLabels[invoice.status] ?? "نامشخص"}</span>
                </div>
                {invoice.items?.length > 0 && <div className="mt-3 space-y-2 border-t border-border-default pt-3">{invoice.items.map(item => <div key={item.id} className="flex flex-wrap justify-between gap-2 text-sm"><span className="text-content-secondary">{item.description} × {item.quantity.toLocaleString("fa-IR")}</span><strong className="text-content-primary">{item.totalAmount.toLocaleString("fa-IR")}</strong></div>)}</div>}
                <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-surface-subtle p-3 text-sm sm:grid-cols-3">
                  <div><p className="text-xs text-content-muted">مبلغ کل</p><p className="mt-1 font-bold text-content-primary">{invoice.totalAmount.toLocaleString("fa-IR")}</p></div>
                  <div><p className="text-xs text-content-muted">پرداخت‌شده</p><p className="mt-1 font-bold text-status-success">{invoice.paidAmount.toLocaleString("fa-IR")}</p></div>
                  <div><p className="text-xs text-content-muted">مانده</p><p className="mt-1 font-bold text-content-primary">{invoice.remainingAmount.toLocaleString("fa-IR")}</p></div>
                </div>
                {invoice.payments?.length > 0 && <div className="mt-3 space-y-2 border-t border-border-default pt-3"><p className="text-xs font-bold text-content-secondary">گردش پرداخت</p>{invoice.payments.map(payment => {
                  const latest = payment.transactions?.[0];
                  const receiptStatus = latest ? `${({ 1: "دریافت وجه", 2: "بازپرداخت", 3: "اصلاح حساب" } as Record<number, string>)[latest.type] ?? "تراکنش"} · ${({ 1: "در انتظار تأیید", 2: "موفق", 3: "ناموفق", 4: "لغوشده" } as Record<number, string>)[latest.status] ?? "نامشخص"}` : "ثبت پرداخت؛ بدون تراکنش وصول";
                  const successful = latest?.type === 1 && latest.status === 2;
                  return <div key={payment.id} className="flex flex-wrap items-center justify-between gap-2 text-xs"><span className="text-content-secondary">{dateLabel(payment.paymentDate)} · {payment.paymentMethod}{payment.referenceNumber ? ` · پیگیری ${payment.referenceNumber}` : ""}</span><span className="font-semibold text-content-primary">{payment.amount.toLocaleString("fa-IR")} · <span className={successful ? "text-status-success" : "text-content-muted"}>{receiptStatus}</span></span></div>;
                })}</div>}
              </article>
            ))}
          </div>
        </section>
      )}

      {assignments.map(assignment => {
        const sessions = [...(assignment.sessions ?? [])].sort((a, b) => new Date(a.sessionDate).getTime() - new Date(b.sessionDate).getTime());
        const nextSession = nextSessionByAssignment.get(assignment.id);
        const completedSessions = sessions.filter(session => session.status === 2).length;
        return (
          <article key={assignment.id} className="overflow-hidden rounded-3xl border border-border-default bg-surface-raised shadow-sm">
            <div className="border-b border-border-default bg-surface-subtle/70 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-elf"><Music2 size={16}/>{assignment.instrumentName}</span>
                  <h2 className="mt-2 text-xl font-extrabold text-content-primary">{assignment.bookTitle}</h2>
                  <p className="mt-1 text-sm text-content-muted">مدرس: {assignment.teacherName || "در انتظار تعیین مدرس"}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-elf/10 px-3 py-1.5 text-xs font-bold text-elf">{assignmentLabels[assignment.status] ?? "وضعیت نامشخص"}</span>{assignment.status === 8 && <Link href={"/enrollment/first-session/"+assignment.id} className="rounded-xl bg-elf px-4 py-2 text-xs font-bold text-white">انتخاب زمان جلسه اول</Link>}{assignment.status === 7 && <Link href="/my-invoices" className="rounded-xl border border-elf/30 px-4 py-2 text-xs font-bold text-elf">پرداخت شهریه جلسه اول</Link>}</div>
              </div>
            </div>

            <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4 sm:p-6">
              <Info icon={<CalendarDays size={16}/>} label="تاریخ شروع" value={dateLabel(assignment.startDate)}/>
              <Info icon={<BookOpen size={16}/>} label="کتاب آموزشی" value={assignment.bookTitle}/>
              <Info icon={<UserRound size={16}/>} label="مدرس" value={assignment.teacherName || "تعیین نشده"}/>
              <Info icon={<Clock3 size={16}/>} label="روش پرداخت" value={assignment.status >= 5 && assignment.status <= 8 ? "در حال تکمیل مراحل پذیرش" : paymentLabels[assignment.paymentPlan] ?? "ثبت نشده"}/>
            </div>

            <div className="mx-5 mb-5 rounded-2xl border border-elf/20 bg-elf/5 p-4 sm:mx-6 sm:mb-6 sm:p-5">
              {nextSession ? (
                <>
                  <p className="text-xs font-bold text-elf">جلسه بعدی شما</p>
                  <p className="mt-2 text-lg font-extrabold text-content-primary">{sessionDateTime(nextSession)}</p>
                  <p className="mt-1 text-sm text-content-secondary">{nextSession.durationMinutes ? nextSession.durationMinutes + " دقیقه" : "مدت جلسه هنوز مشخص نشده است"}</p>
                </>
              ) : sessions.some(session => session.status === 1) ? (
                <>
                  <p className="text-sm font-bold text-content-primary">جلسه برنامه‌ریزی‌شده دارید</p>
                  <p className="mt-1 text-sm text-content-secondary">برای مشاهده زمان جلسات، فهرست پایین را بررسی کنید.</p>
                </>
              ) : sessions.length === 0 ? (
                <>
                  <p className="text-sm font-bold text-content-primary">در انتظار برنامه‌ریزی اولین جلسه</p>
                  <p className="mt-1 text-sm text-content-secondary">تخصیص آموزشی ایجاد شده است؛ پس از ثبت زمان اولین جلسه توسط آموزشگاه، جزئیات آن در همین قسمت نمایش داده می‌شود.</p>
                </>
              ) : (
                <>
                  <p className="text-sm font-bold text-content-primary">جلسه آینده‌ای ثبت نشده است</p>
                  <p className="mt-1 text-sm text-content-secondary">برای هماهنگی برنامه جلسات بعدی با آموزشگاه در ارتباط باشید.</p>
                </>
              )}
            </div>

            <section className="border-t border-border-default p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-content-primary">جلسات آموزشی</h3>
                <span className="text-xs text-content-muted">{completedSessions.toLocaleString("fa-IR")} جلسه برگزارشده از {sessions.length.toLocaleString("fa-IR")} جلسه ثبت‌شده</span>
              </div>
              {sessions.length === 0 ? <p className="mt-4 rounded-xl bg-surface-subtle p-4 text-sm text-content-muted">هنوز جلسه‌ای برای این تخصیص ثبت نشده است.</p> : (
                <div className="mt-4 space-y-3">
                  {sessions.map(session => (
                    <div key={session.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-default p-4">
                      <div><p className="font-semibold text-content-primary">{sessionDateTime(session)}</p><p className="mt-1 text-xs text-content-muted">{session.durationMinutes ? session.durationMinutes + " دقیقه" : "مدت نامشخص"}</p></div>
                      <span className={"rounded-full px-3 py-1.5 text-xs font-semibold " + sessionTone(session.status)}>{sessionLabels[session.status] ?? "نامشخص"}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="border-t border-border-default p-5 sm:p-6">
              <h3 className="font-bold text-content-primary">برنامه آموزشی</h3>
              {(assignment.teachingPlans ?? []).length === 0 ? <p className="mt-3 text-sm text-content-muted">برنامه آموزشی هنوز توسط مدرس یا آموزشگاه ثبت نشده است.</p> : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {assignment.teachingPlans.map(plan => (
                    <div key={plan.id} className="rounded-xl bg-surface-subtle p-4">
                      <div className="flex items-center justify-between gap-2"><p className="font-semibold text-content-primary">مرحله {plan.displayOrder.toLocaleString("fa-IR")}</p><span className="text-xs text-content-muted">{planLabels[plan.status] ?? "نامشخص"}</span></div>
                      <p className="mt-2 text-sm text-content-secondary">{plan.objective || plan.startItemTitle}</p>
                      <p className="mt-2 text-xs text-content-muted">{plan.bookTitle} · شروع: {dateLabel(plan.startDate)}</p>
                      {plan.targetItemTitle && <p className="mt-1 text-xs text-content-muted">هدف: {plan.targetItemTitle}</p>}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </article>
        );
      })}
    </main>
  );
}

function FinancialTotal({ label, value, tone = "default" }: { label: string; value: number; tone?: "default" | "success" | "warning" }) {
  const color = tone === "success" ? "text-status-success" : tone === "warning" ? "text-status-warning" : "text-content-primary";
  return <div className="rounded-xl bg-surface-subtle p-4"><p className="text-xs text-content-muted">{label}</p><p className={`mt-2 text-lg font-extrabold ${color}`}>{value.toLocaleString("fa-IR")}</p></div>;
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="rounded-xl bg-surface-subtle p-3"><div className="flex items-center gap-2 text-xs text-content-muted">{icon}{label}</div><p className="mt-2 break-words text-sm font-semibold text-content-primary">{value}</p></div>;
}
