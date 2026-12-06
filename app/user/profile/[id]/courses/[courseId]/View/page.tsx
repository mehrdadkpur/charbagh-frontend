"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

type Assignment = {
  id: string;
  studentId: string;
  teacherId: string;
  bookId: string;
  instrumentId: string;
  startDate: string;
  endDate: string | null;
  sessionFee: number;
  paymentPlan: number;
  notes: string | null;
  status: number;
};
type Row = Record<string, unknown>;
type LearningDetails = { assignment: Assignment; plans: Row[]; sessions: Row[] };
const record = (value: unknown): Row => value && typeof value === "object" ? value as Row : {};
const array = (value: unknown): Row[] => {
  if (Array.isArray(value)) return value.map(record);
  const root = record(value);
  if (Array.isArray(root.$values)) return root.$values.map(record);
  if (Array.isArray(root.items)) return root.items.map(record);
  return [];
};
const value = (row: Row | null, key: string) => row?.[key] === null || row?.[key] === undefined || row[key] === "" ? "—" : String(row[key]);
const statusLabels: Record<number, string> = { 1: "فعال", 2: "معلق", 3: "تکمیل‌شده", 4: "لغوشده" };
const planLabels: Record<number, string> = { 1: "پرداخت هر جلسه", 2: "پیش‌پرداخت", 3: "ماهانه", 4: "بسته‌ای" };
const sessionLabels: Record<number, string> = { 1: "برنامه‌ریزی‌شده", 2: "تکمیل‌شده", 3: "لغوشده", 4: "غیبت هنرجو", 5: "غیبت مدرس" };

export default function MyLearningDetailsPage() {
  const { id, courseId } = useParams<{ id: string; courseId: string }>();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [book, setBook] = useState<Row | null>(null);
  const [instrument, setInstrument] = useState<Row | null>(null);
  const [teacher, setTeacher] = useState<Row | null>(null);
  const [plans, setPlans] = useState<Row[]>([]);
  const [sessions, setSessions] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const details = await apiFetch<LearningDetails>(`/api/Profile/learning/${courseId}`);
      const current = details.assignment;
      setAssignment(current);
      const [bookResult, instrumentResult, teacherResult] = await Promise.all([
        apiFetch<unknown>(`/api/Books/${current.bookId}`).catch(() => null),
        apiFetch<unknown>(`/api/Instruments/${current.instrumentId}`).catch(() => null),
        apiFetch<unknown>(`/api/Teachers/${current.teacherId}`).catch(() => null),
      ]);
      setBook(bookResult ? record(bookResult) : null);
      setInstrument(instrumentResult ? record(instrumentResult) : null);
      setTeacher(teacherResult ? record(teacherResult) : null);
      setPlans(array(details.plans));
      setSessions(array(details.sessions));
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت جزئیات تخصیص آموزشی ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => { void load(); }, [load]);

  if (loading) return <p className="p-10 text-center">در حال بارگذاری...</p>;
  if (!assignment) return <main dir="rtl" className="mx-auto max-w-3xl p-6"><p role="alert" className="text-status-danger">{error ?? "تخصیص آموزشی پیدا نشد."}</p><button onClick={() => void load()} className="mt-3 rounded-xl border border-border-default px-4 py-2">تلاش دوباره</button></main>;

  return (
    <main dir="rtl" className="mx-auto w-full max-w-5xl space-y-5 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-sm text-content-muted">پروفایل / آموزش من</p><h1 className="mt-1 text-2xl font-bold">جزئیات تخصیص آموزشی</h1></div>
        <Link href={`/user/profile/${id}/courses`} className="rounded-xl border border-border-default px-4 py-2 text-sm">بازگشت به آموزش من</Link>
      </header>
      {error && <p role="alert" className="rounded-xl bg-status-danger-bg p-3 text-sm text-status-danger">{error}</p>}
      <section className="rounded-2xl border border-border-default bg-surface-raised p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">{value(book, "title")}</h2><span className="rounded-full bg-surface-muted px-3 py-1 text-xs">{statusLabels[assignment.status] ?? "نامشخص"}</span></div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="ساز" value={value(instrument, "name")} />
          <Info label="مدرس" value={teacher ? [teacher.firstName, teacher.lastName].filter(Boolean).join(" ") : "—"} />
          <Info label="تاریخ شروع" value={ShamsiDateOnly(assignment.startDate)} />
          <Info label="تاریخ پایان" value={ShamsiDateOnly(assignment.endDate)} />
          <Info label="هزینه هر جلسه" value={assignment.sessionFee.toLocaleString("fa-IR")} />
          <Info label="روش پرداخت" value={planLabels[assignment.paymentPlan] ?? "—"} />
          <Info label="یادداشت" value={assignment.notes ?? "—"} />
        </dl>
      </section>
      <section className="rounded-2xl border border-border-default bg-surface-raised p-5">
        <h2 className="font-bold">برنامه‌های آموزشی</h2>
        {plans.length ? <div className="mt-3 space-y-3">{plans.map(plan => <article key={String(plan.id)} className="rounded-xl bg-surface-subtle p-4"><p className="font-semibold">برنامه {value(plan, "displayOrder")}</p><p className="mt-1 text-sm text-content-muted">شروع: {ShamsiDateOnly(plan.startDate == null ? null : String(plan.startDate))} · پایان: {ShamsiDateOnly(plan.endDate == null ? null : String(plan.endDate))}</p><p className="mt-2 text-sm">{value(plan, "objective")}</p></article>)}</div> : <p className="mt-3 text-sm text-content-muted">هنوز برنامه‌ای برای این تخصیص ثبت نشده است.</p>}
      </section>
      <section className="rounded-2xl border border-border-default bg-surface-raised p-5">
        <h2 className="font-bold">جلسات آموزشی</h2>
        {sessions.length ? <div className="mt-3 divide-y divide-border-default">{sessions.map(session => <div key={String(session.id)} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span>{ShamsiDateOnly(session.sessionDate == null ? null : String(session.sessionDate))}</span><span>{sessionLabels[Number(session.status)] ?? value(session, "status")}</span><span>{value(session, "durationMinutes")} دقیقه</span></div>)}</div> : <p className="mt-3 text-sm text-content-muted">هنوز جلسه‌ای ثبت نشده است.</p>}
      </section>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-surface-subtle p-3"><dt className="text-xs text-content-muted">{label}</dt><dd className="mt-1 break-words text-sm font-medium">{value}</dd></div>;
}
