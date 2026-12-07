"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/apiFetch";

type Row = Record<string, unknown>;
type Person = { id: string; name: string };

function rows(value: unknown): Row[] {
  if (Array.isArray(value)) return value as Row[];
  if (!value || typeof value !== "object") return [];
  const root = value as Row;
  for (const key of ["$values", "items", "data"]) {
    if (Array.isArray(root[key])) return root[key] as Row[];
    if (root[key] && typeof root[key] === "object") {
      const nested = root[key] as Row;
      if (Array.isArray(nested.$values)) return nested.$values as Row[];
    }
  }
  return [];
}

function field(row: Row, ...keys: string[]) {
  for (const key of keys) {
    const found = row[key] ?? row[key[0].toUpperCase() + key.slice(1)];
    if (found !== undefined && found !== null) return found;
  }
  return undefined;
}

function personName(row: Row) {
  const full = field(row, "fullName", "name");
  if (full) return String(full);
  return [field(row, "firstName"), field(row, "lastName")].filter(Boolean).join(" ") || "بدون نام";
}

function uniqueIds(source: Row[], idKey: string, instrumentId: string) {
  return [...new Set(source
    .filter(row => String(field(row, "instrumentId")) === instrumentId)
    .map(row => field(row, idKey))
    .filter((id): id is string | number => typeof id === "string" || typeof id === "number")
    .map(String))];
}

async function loadPeople(ids: string[], endpoint: string): Promise<Person[]> {
  return Promise.all(ids.map(async id => {
    try {
      const response = await apiFetch<unknown>(`${endpoint}/${id}`);
      const person = rows(response)[0] ?? (response && typeof response === "object" ? response as Row : {});
      return { id, name: personName(person) };
    } catch {
      return { id, name: "مشاهده مشخصات ناموفق بود" };
    }
  }));
}

function PeopleSection({ title, people, href }: { title: string; people: Person[]; href: string }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:bg-surface-page">
      <div className="flex items-center justify-between border-b border-border-default p-5">
        <h2 className="text-lg font-bold text-content-primary dark:text-content-primary">{title}</h2>
        <span className="rounded-full bg-surface-subtle px-3 py-1 text-sm text-content-secondary dark:text-content-primary">{people.length.toLocaleString("fa-IR")} نفر</span>
      </div>
      {people.length ? (
        <ul className="grid gap-2 p-4 sm:grid-cols-2">
          {people.map(person => (
            <li key={person.id}>
              <Link href={`${href}/${person.id}`} className="flex min-h-12 items-center rounded-xl border border-border-default px-4 py-3 text-sm font-medium text-content-primary transition hover:border-elf hover:bg-surface-subtle dark:text-content-primary">
                {person.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="p-5 text-sm text-content-muted">موردی برای این ساز ثبت نشده است.</p>}
    </section>
  );
}

export default function InstrumentPeople({ instrumentId }: { instrumentId: string }) {
  const [teachers, setTeachers] = useState<Person[]>([]);
  const [students, setStudents] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(false);
      try {
        const [teacherResponse, assignmentResponse] = await Promise.all([
          apiFetch<unknown>(`/api/TeacherInstruments/instrument/${instrumentId}`),
          apiFetch<unknown>("/api/LessonAssignments"),
        ]);
        const teacherRows = rows(teacherResponse).filter(row => field(row, "isActive") !== false);
        const assignmentRows = rows(assignmentResponse);
        const teacherIds = [...new Set(teacherRows.map(row => field(row, "teacherId")).filter(Boolean).map(String))];
        const studentIds = uniqueIds(assignmentRows, "studentId", instrumentId);
        const [teacherPeople, studentPeople] = await Promise.all([
          loadPeople(teacherIds, "/api/Teachers"),
          loadPeople(studentIds, "/api/Students"),
        ]);
        if (active) {
          setTeachers(teacherPeople);
          setStudents(studentPeople);
        }
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [instrumentId]);

  if (loading) return <div className="rounded-2xl border border-border-default p-5 text-sm text-content-muted">در حال دریافت فهرست مدرسان و هنرجویان...</div>;
  if (error) return <div role="alert" className="rounded-2xl border border-status-danger/30 bg-status-danger/5 p-5 text-sm text-status-danger">دریافت فهرست مدرسان و هنرجویان با خطا روبرو شد. لطفاً صفحه را تازه‌سازی کنید.</div>;

  return (
    <div className="space-y-5">
      <PeopleSection title="مدرسان این ساز" people={teachers} href="/dashboard/teachers" />
      <PeopleSection title="هنرجویان این ساز" people={students} href="/dashboard/students" />
    </div>
  );
}
