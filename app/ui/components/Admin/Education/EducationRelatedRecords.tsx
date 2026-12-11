"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Link2, LoaderCircle } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";

type Row = Record<string, unknown>;
type RelatedItem = { id: string; label: string; href: string; meta?: string };
type RelatedGroup = { title: string; items: RelatedItem[] };

function row(value: unknown): Row {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const root = value as Row;
  const nested = root.data ?? root.item;
  return nested && typeof nested === "object" && !Array.isArray(nested) ? nested as Row : root;
}

function rows(value: unknown): Row[] {
  if (Array.isArray(value)) return value.filter(item => item && typeof item === "object" && !Array.isArray(item)) as Row[];
  const root = row(value);
  for (const candidate of [root.items, root.data, root.$values]) {
    if (Array.isArray(candidate)) return candidate.filter(item => item && typeof item === "object" && !Array.isArray(item)) as Row[];
    if (candidate && typeof candidate === "object" && "$values" in candidate) {
      const values = (candidate as Row).$values;
      if (Array.isArray(values)) return values.filter(item => item && typeof item === "object" && !Array.isArray(item)) as Row[];
    }
  }
  return [];
}

function idOf(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

function same(left: unknown, right: unknown): boolean {
  return idOf(left).toLowerCase() === idOf(right).toLowerCase();
}

function personName(value: Row): string {
  return [value.firstName, value.lastName].filter(Boolean).join(" ") || String(value.fullName ?? value.name ?? "بدون نام");
}

function labelOf(type: string, value: Row): string {
  switch (type) {
    case "Teachers":
    case "Students":
    case "Users": return personName(value);
    case "Instruments": return String(value.name ?? "ساز");
    case "Books": return String(value.title ?? "کتاب");
    case "BookItems": return String(value.title ?? "سرفصل");
    case "Classrooms": return String(value.name ?? value.code ?? "کلاس");
    case "LessonAssignments": return `تخصیص ${String(value.startDate ?? "").slice(0, 10) || ""}`.trim();
    case "LessonSessions": return String(value.sessionDate ?? "جلسه آموزشی");
    case "LessonContents": return String(value.title ?? value.teacherNote ?? "محتوای جلسه");
    case "TeachingPlans": return String(value.objective ?? value.startDate ?? "برنامه آموزشی");
    case "TeacherInstruments": return "تخصص و ساز مدرس";
    case "Attendances": return "رکورد حضور و غیاب";
    case "PracticeAssignments": return String(value.instruction ?? "تکلیف تمرینی");
    case "Evaluations": return "ارزیابی آموزشی";
    case "Branches": return String(value.branchName ?? value.name ?? "شعبه");
    case "InstrumentCategories": return String(value.name ?? "دسته‌بندی ساز");
    default: return String(value.title ?? value.name ?? "مشاهده جزئیات");
  }
}

function hrefOf(type: string, id: string): string {
  switch (type) {
    case "InstrumentCategories": return `/dashboard/instrument-categories/${id}`;
    case "Instruments": return `/dashboard/instruments/${id}/View`;
    case "Teachers": return `/dashboard/teachers/${id}`;
    case "Students": return `/dashboard/students/${id}`;
    case "Users": return `/dashboard/users/${id}`;
    case "LessonAssignments": return `/dashboard/lesson-assignments/${id}`;
    case "LessonSessions": return `/dashboard/lesson-sessions/${id}`;
    case "Branches": return `/dashboard/branches/${id}`;
    default: return `/dashboard/education/${type}/${id}`;
  }
}

async function getOne(type: string, id: string): Promise<RelatedItem | null> {
  if (!id) return null;
  const value = row(await apiFetch<unknown>(`/api/${type}/${id}`));
  if (!value.id) return { id, label: "مشاهده مورد مرتبط", href: hrefOf(type, id) };
  const actualId = idOf(value.id) || id;
  return { id: actualId, label: labelOf(type, value), href: hrefOf(type, actualId) };
}

async function getMany(
  title: string,
  type: string,
  endpoint: string,
  predicate: (value: Row) => boolean,
  meta?: (value: Row) => string,
): Promise<RelatedGroup> {
  const values = rows(await apiFetch<unknown>(endpoint));
  return {
    title,
    items: values.filter(predicate).map(value => {
      const id = idOf(value.id);
      return {
        id,
        label: labelOf(type, value),
        href: hrefOf(type, id),
        ...(meta ? { meta: meta(value) } : {}),
      };
    }).filter(value => Boolean(value.id)),
  };
}



async function idsGroup(title: string, type: string, ids: string[]): Promise<RelatedGroup> {
  const unique = [...new Set(ids.filter(Boolean))];
  const items = (await Promise.all(unique.map(id => getOne(type, id).catch(() => null))))
    .filter((value): value is RelatedItem => value !== null);
  return { title, items };
}

async function getSingle(title: string, type: string, endpoint: string): Promise<RelatedGroup> {
  const value = row(await apiFetch<unknown>(endpoint));
  const id = idOf(value.id);
  return { title, items: id ? [{ id, label: labelOf(type, value), href: hrefOf(type, id) }] : [] };
}

async function directGroup(title: string, refs: Array<{ type: string; id: string }>): Promise<RelatedGroup> {
  const items = (await Promise.all(refs.filter(ref => ref.id).map(ref => getOne(ref.type, ref.id).catch(() => null))))
    .filter((value): value is RelatedItem => value !== null);
  return { title, items };
}

async function buildGroups(resource: string, item: Row): Promise<RelatedGroup[]> {
  const id = idOf(item.id);
  const groups: RelatedGroup[] = [];
  const add = async (promise: Promise<RelatedGroup>) => {
    try {
      const result = await promise;
      if (result.items.length) groups.push(result);
    } catch { /* An unavailable related endpoint should not hide the main record. */ }
  };
  const refs = (...pairs: Array<[string, unknown]>) => pairs.map(([type, value]) => ({ type, id: idOf(value) }));

  switch (resource) {
    case "Books":
      await Promise.all([
        add(directGroup("ساز مرتبط", refs(["Instruments", item.instrumentId]))),
        add(getMany("سرفصل‌های این کتاب", "BookItems", "/api/BookItems", value => same(value.bookId, id))),
        add(getMany("تخصیص‌های آموزشی این کتاب", "LessonAssignments", "/api/LessonAssignments", value => same(value.bookId, id))),
        add(getMany("برنامه‌های آموزشی این کتاب", "TeachingPlans", "/api/TeachingPlans", value => same(value.bookId, id))),
      ]);
      break;
    case "BookItems":
      await Promise.all([
        add(directGroup("کتاب مادر", refs(["Books", item.bookId]))),
        add(getMany("محتوای جلسات مرتبط", "LessonContents", "/api/LessonContents", value => same(value.bookItemId, id))),
        add(getMany("تکالیف تمرینی مرتبط", "PracticeAssignments", "/api/PracticeAssignments", value => same(value.bookItemId, id))),
        add(getMany("برنامه‌های آموزشی مرتبط", "TeachingPlans", "/api/TeachingPlans", value => same(value.startBookItemId, id) || same(value.targetBookItemId, id))),
      ]);
      break;
    case "TeacherInstruments":
      await add(directGroup("مدرس، ساز و کتاب پیش‌فرض", refs(["Teachers", item.teacherId], ["Instruments", item.instrumentId], ["Books", item.defaultBookId])));
      break;
    case "Classrooms":
      await add(directGroup("شعبه محل استقرار", refs(["Branches", item.branchId])));
      break;
    case "TeachingPlans":
      await add(directGroup("تخصیص و منابع برنامه", refs(["LessonAssignments", item.lessonAssignmentId], ["Books", item.bookId], ["BookItems", item.startBookItemId], ["BookItems", item.targetBookItemId])));
      break;
    case "LessonAssignments":
      await Promise.all([
        add(directGroup("هنرآموز، مدرس، ساز و کتاب", refs(["Students", item.studentId], ["Teachers", item.teacherId], ["Instruments", item.instrumentId], ["Books", item.bookId]))),
        add(getMany("جلسات این تخصیص", "LessonSessions", `/api/LessonSessions/assignment/${id}`, () => true)),
        add(getMany("برنامه‌های آموزشی این تخصیص", "TeachingPlans", "/api/TeachingPlans", value => same(value.lessonAssignmentId, id))),
      ]);
      break;
    case "LessonSessions":
      await Promise.all([
        add(directGroup("تخصیص آموزشی", refs(["LessonAssignments", item.lessonAssignmentId]))),
        add(getMany("محتوای این جلسه", "LessonContents", `/api/LessonContents/session/${id}`, () => true)),
        add(getSingle("حضور و غیاب", "Attendances", `/api/Attendances/session/${id}`)),
        add(getMany("تکالیف تمرینی این جلسه", "PracticeAssignments", "/api/PracticeAssignments", value => same(value.lessonSessionId, id))),
        add(getMany("ارزیابی‌های این جلسه", "Evaluations", "/api/Evaluations", value => same(value.lessonSessionId, id))),
      ]);
      break;
    case "LessonContents":
      await add(directGroup("جلسه و سرفصل کتاب", refs(["LessonSessions", item.lessonSessionId], ["BookItems", item.bookItemId])));
      break;
    case "Attendances":
      await add(directGroup("جلسه و ثبت‌کننده", refs(["LessonSessions", item.lessonSessionId], ["Users", item.recordedByUserId])));
      break;
    case "PracticeAssignments":
      await add(directGroup("جلسه و سرفصل تمرین", refs(["LessonSessions", item.lessonSessionId], ["BookItems", item.bookItemId])));
      break;
    case "Evaluations":
      await add(directGroup("جلسه و ارزیاب", refs(["LessonSessions", item.lessonSessionId], ["Users", item.evaluatedByUserId])));
      break;
    case "Teachers": {
      const [teacherLinks, assignments] = await Promise.all([
        apiFetch<unknown>(`/api/TeacherInstruments/teacher/${id}`).then(rows).catch(() => []),
        apiFetch<unknown>("/api/LessonAssignments").then(rows).catch(() => []),
      ]);
      await Promise.all([
        add(idsGroup("سازهای تحت تدریس", "Instruments", teacherLinks.filter(value => value.isActive !== false).map(value => idOf(value.instrumentId)))),
        add(getMany("رکوردهای تخصص این مدرس", "TeacherInstruments", `/api/TeacherInstruments/teacher/${id}`, () => true)),
        add(Promise.resolve({ title: "تخصیص‌های آموزشی این مدرس", items: assignments.filter(value => same(value.teacherId, id)).map(value => ({ id: idOf(value.id), label: labelOf("LessonAssignments", value), href: hrefOf("LessonAssignments", idOf(value.id)) })).filter(value => Boolean(value.id)) })),
      ]);
      break;
    }
    case "Students": {
      const assignments = await apiFetch<unknown>("/api/LessonAssignments").then(rows).catch(() => []);
      const studentAssignments = assignments.filter(value => same(value.studentId, id));
      await Promise.all([
        add(idsGroup("سازهای در حال آموزش", "Instruments", studentAssignments.map(value => idOf(value.instrumentId)))),
        add(idsGroup("مدرسان این هنرآموز", "Teachers", studentAssignments.map(value => idOf(value.teacherId)))),
        add(idsGroup("کتاب‌های آموزشی این هنرآموز", "Books", studentAssignments.map(value => idOf(value.bookId)))),
        add(Promise.resolve({ title: "تخصیص‌های آموزشی این هنرآموز", items: studentAssignments.map(value => ({ id: idOf(value.id), label: labelOf("LessonAssignments", value), href: hrefOf("LessonAssignments", idOf(value.id)) })).filter(value => Boolean(value.id)) })),
      ]);
      break;
    }
    case "Instruments":
      await Promise.all([
        add(directGroup("دسته‌بندی ساز", refs(["InstrumentCategories", item.instrumentCategoryId]))),
        add(getMany("کتاب‌های آموزشی این ساز", "Books", "/api/Books", value => same(value.instrumentId, id))),
        add(getMany("مدرسان و تخصص‌های ثبت‌شده برای این ساز", "TeacherInstruments", `/api/TeacherInstruments/instrument/${id}`, () => true)),
        add(getMany("تخصیص‌های آموزشی این ساز", "LessonAssignments", "/api/LessonAssignments", value => same(value.instrumentId, id))),
      ]);
      break;
  }
  return groups;
}

export default function EducationRelatedRecords({ resource, item }: { resource: string; item: Row }) {
  const [groups, setGroups] = useState<RelatedGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    buildGroups(resource, item)
      .then(result => { if (active) setGroups(result); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [resource, item]);

  if (loading) return <div className="flex items-center gap-2 rounded-2xl border border-border-default bg-surface-raised p-5 text-sm text-content-muted dark:bg-surface-page"><LoaderCircle size={16} className="animate-spin"/>در حال دریافت ارتباط‌های این مورد...</div>;
  if (!groups.length) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2"><Link2 size={19} className="text-elf"/><h2 className="text-lg font-bold text-content-primary dark:text-content-primary">موارد مرتبط</h2></div>
      <div className="grid gap-4 md:grid-cols-2">
        {groups.map(group => (
          <section key={group.title} className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:bg-surface-page">
            <div className="flex items-center justify-between border-b border-border-default p-4"><h3 className="font-semibold text-content-primary dark:text-content-primary">{group.title}</h3><span className="rounded-full bg-elf/10 px-3 py-1 text-xs font-bold text-elf">{group.items.length.toLocaleString("fa-IR")}</span></div>
            <ul className="divide-y divide-border-default">
              {group.items.map(related => <li key={related.id}><Link href={related.href} className="flex min-h-14 items-center gap-3 px-4 py-3 transition hover:bg-surface-subtle dark:hover:bg-surface-muted"><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-content-primary dark:text-content-primary">{related.label}</span>{related.meta && <span className="mt-1 block text-xs text-content-muted">{related.meta}</span>}</span><ArrowLeft size={15} className="shrink-0 text-content-muted"/></Link></li>)}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
