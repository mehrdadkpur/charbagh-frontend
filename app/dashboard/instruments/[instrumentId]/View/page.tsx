"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowRight, BookOpen, GraduationCap, Music2, RefreshCw, Users, UserRound } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import Loading from "@/app/loading";

type Instrument = {
  id: string; instrumentCategoryId: string; name: string; englishName: string | null;
  description: string | null; displayOrder: number; imageUrl: string | null; isActive: boolean;
};
type Row = Record<string, unknown>;
type Person = { id: string; name: string; code?: string; subtitle?: string };

function record(value: unknown): Row {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const row = value as Row;
  return row.data && typeof row.data === "object" && !Array.isArray(row.data) ? row.data as Row : row;
}
function rows(value: unknown): Row[] {
  if (Array.isArray(value)) return value.filter(x => x && typeof x === "object") as Row[];
  const row = record(value);
  for (const candidate of [row.items, row.data, row.$values]) {
    if (Array.isArray(candidate)) return candidate.filter(x => x && typeof x === "object") as Row[];
    if (candidate && typeof candidate === "object" && "$values" in candidate) {
      const values = (candidate as { $values?: unknown }).$values;
      if (Array.isArray(values)) return values.filter(x => x && typeof x === "object") as Row[];
    }
  }
  return [];
}
function person(value: unknown, id: string, type: "student" | "teacher"): Person {
  const row = record(value);
  const firstName = String(row.firstName ?? "");
  const lastName = String(row.lastName ?? "");
  return {
    id,
    name: [firstName, lastName].filter(Boolean).join(" ") || String(row.fullName ?? row.name ?? (type === "student" ? "هنرآموز" : "مدرس")),
    code: String(row.studentCode ?? row.personnelCode ?? ""),
    subtitle: type === "student" ? "هنرآموز" : "مدرس",
  };
}
function distinctIds(data: Row[], key: string): string[] {
  return [...new Set(data.map(row => String(row[key] ?? "")).filter(Boolean))];
}

export default function InstrumentDetailsPage() {
  const { instrumentId } = useParams<{ instrumentId: string }>();
  const [item, setItem] = useState<Instrument | null>(null);
  const [teachers, setTeachers] = useState<Person[]>([]);
  const [students, setStudents] = useState<Person[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [peopleError, setPeopleError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError(null); setPeopleError(null);
      try {
        const instrument = await apiFetch<Instrument>(`/api/Instruments/${instrumentId}`);
        if (!active) return;
        setItem(instrument);
        const [teacherData, assignmentData] = await Promise.all([
          apiFetch<unknown>(`/api/TeacherInstruments/instrument/${instrumentId}`),
          apiFetch<unknown>("/api/LessonAssignments"),
        ]);
        if (!active) return;
        const teacherRows = rows(teacherData).filter(row => row.isActive !== false);
        const assignmentRows = rows(assignmentData).filter(row => String(row.instrumentId ?? "") === instrumentId);
        const teacherIds = distinctIds(teacherRows, "teacherId");
        const studentIds = distinctIds(assignmentRows, "studentId");
        const [teacherResults, studentResults] = await Promise.all([
          Promise.all(teacherIds.map(id => apiFetch<unknown>(`/api/Teachers/${id}`).then(value => ({ id, value })).catch(() => ({ id, value: null })))),
          Promise.all(studentIds.map(id => apiFetch<unknown>(`/api/Students/${id}`).then(value => ({ id, value })).catch(() => ({ id, value: null })))),
        ]);
        if (!active) return;
        setTeachers(teacherResults.map(({ id, value }) => value ? person(value, id, "teacher") : { id, name: "مدرس", subtitle: "اطلاعات در دسترس نیست" }));
        setStudents(studentResults.map(({ id, value }) => value ? person(value, id, "student") : { id, name: "هنرآموز", subtitle: "اطلاعات در دسترس نیست" }));
        if (teacherResults.some(x => !x.value) || studentResults.some(x => !x.value)) setPeopleError("برخی اطلاعات افراد دریافت نشد؛ پیوند جزئیات همچنان در دسترس است.");
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "دریافت اطلاعات ساز ناموفق بود.");
      } finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [instrumentId, retry]);

  if (loading) return <Loading/>;
  if (error || !item) return (
    <main dir="rtl" className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center gap-3 p-6">
      <AlertCircle className="text-status-danger"/><p className="text-center text-content-primary dark:text-content-primary">{error ?? "ساز پیدا نشد."}</p>
      <button type="button" onClick={() => setRetry(value => value + 1)} className="rounded-xl bg-elf px-4 py-2 text-white"><RefreshCw size={15} className="ml-2 inline"/>تلاش دوباره</button>
    </main>
  );

  return (
    <main dir="rtl" className="mx-auto max-w-5xl space-y-6 p-3 sm:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-sm text-content-muted">مدیریت آموزش / سازها</p><h1 className="mt-1 text-2xl font-bold text-content-primary dark:text-content-primary">{item.name}</h1>{item.englishName && <p className="mt-1 text-sm text-content-muted">{item.englishName}</p>}</div>
        <Link href="/dashboard/instruments" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default px-4 py-2 text-sm text-content-secondary dark:text-content-primary"><ArrowRight size={16}/>بازگشت به فهرست سازها</Link>
      </header>

      <section className="rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm dark:bg-surface-page sm:p-6">
        <div className="flex flex-wrap items-center gap-3"><span className="rounded-xl bg-elf/10 p-3 text-elf"><Music2 size={25}/></span><div className="min-w-0 flex-1"><h2 className="font-semibold text-content-primary dark:text-content-primary">{item.name}</h2><p className="text-sm text-content-muted">{item.englishName || "نام انگلیسی ثبت نشده"}</p></div><span className={`rounded-full px-3 py-1 text-xs ${item.isActive ? "bg-status-success-bg text-status-success" : "bg-surface-muted text-content-secondary"}`}>{item.isActive ? "فعال" : "غیرفعال"}</span></div>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-surface-subtle p-4 dark:bg-surface-page"><dt className="text-xs text-content-muted">شناسه دسته‌بندی</dt><dd className="mt-2 break-all text-sm text-content-primary dark:text-content-primary">{item.instrumentCategoryId}</dd></div>
          <div className="rounded-xl bg-surface-subtle p-4 dark:bg-surface-page"><dt className="text-xs text-content-muted">ترتیب نمایش</dt><dd className="mt-2 text-sm text-content-primary dark:text-content-primary">{item.displayOrder}</dd></div>
          <div className="rounded-xl bg-surface-subtle p-4 dark:bg-surface-page sm:col-span-2"><dt className="text-xs text-content-muted">توضیحات</dt><dd className="mt-2 whitespace-pre-wrap text-sm leading-7 text-content-secondary dark:text-content-primary">{item.description || "توضیحی ثبت نشده است."}</dd></div>
        </dl>
      </section>

      {peopleError && <p role="status" className="rounded-xl bg-status-warning-bg p-3 text-sm text-content-secondary dark:text-content-primary">{peopleError}</p>}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:bg-surface-page">
          <div className="flex items-center justify-between border-b border-border-default p-4"><div className="flex items-center gap-2"><GraduationCap size={19} className="text-elf"/><h2 className="font-bold text-content-primary dark:text-content-primary">مدرسان این ساز</h2></div><span className="rounded-full bg-elf/10 px-3 py-1 text-sm font-bold text-elf">{teachers.length.toLocaleString("fa-IR")}</span></div>
          {teachers.length === 0 ? <p className="px-4 py-10 text-center text-sm text-content-muted">مدرسی برای این ساز ثبت نشده است.</p> : <ul className="divide-y divide-border-default">{teachers.map(p => <li key={p.id}><Link href={`/dashboard/teachers/${p.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3 transition hover:bg-surface-subtle dark:hover:bg-surface-muted"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-content-secondary dark:bg-surface-muted"><UserRound size={18}/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-content-primary dark:text-content-primary">{p.name}</span><span className="mt-1 block text-xs text-content-muted">{p.code ? `کد پرسنلی: ${p.code}` : p.subtitle}</span></span><ArrowRight size={15} className="text-content-muted"/></Link></li>)}</ul>}
        </div>
        <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:bg-surface-page">
          <div className="flex items-center justify-between border-b border-border-default p-4"><div className="flex items-center gap-2"><Users size={19} className="text-elf"/><h2 className="font-bold text-content-primary dark:text-content-primary">هنرآموزان این ساز</h2></div><span className="rounded-full bg-elf/10 px-3 py-1 text-sm font-bold text-elf">{students.length.toLocaleString("fa-IR")}</span></div>
          {students.length === 0 ? <p className="px-4 py-10 text-center text-sm text-content-muted">هنرآموزی برای این ساز ثبت نشده است.</p> : <ul className="divide-y divide-border-default">{students.map(p => <li key={p.id}><Link href={`/dashboard/students/${p.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3 transition hover:bg-surface-subtle dark:hover:bg-surface-muted"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-content-secondary dark:bg-surface-muted"><UserRound size={18}/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-content-primary dark:text-content-primary">{p.name}</span><span className="mt-1 block text-xs text-content-muted">{p.code ? `کد هنرآموزی: ${p.code}` : p.subtitle}</span></span><ArrowRight size={15} className="text-content-muted"/></Link></li>)}</ul>}
        </div>
      </section>
      <Link href="/dashboard/books" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-elf px-4 py-3 text-sm font-semibold text-white"><BookOpen size={17}/>مشاهده کتاب‌های آموزشی<ArrowRight size={16}/></Link>
    </main>
  );
}
