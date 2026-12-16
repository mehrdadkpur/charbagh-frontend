"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ClipboardCheck, BookOpen, GraduationCap, RefreshCw, AlertCircle, CheckCircle2, UserRound } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import Loading from "@/app/loading";
import { ShamsiDateOnly, ShamsiDateTime } from "@/lib/shamsiDate";
import ShamsiDateTimePicker from "@/app/ui/components/ShamsiDateTimePicker";
import PracticeSubmissionPanel from "@/app/ui/components/Education/PracticeSubmissionPanel";

type Row = Record<string, unknown>;
type Session = {
  id: string;
  lessonAssignmentId: string;
  sessionDate: string;
  startTime: string | null;
  endTime: string | null;
  durationMinutes: number | null;
  teacherNote: string | null;
  status: number;
};
const record = (value: unknown): Row => value && typeof value === "object" ? value as Row : {};
const array = (value: unknown): Row[] => {
  if (Array.isArray(value)) return value.map(record);
  const root = record(value);
  if (Array.isArray(root.$values)) return root.$values.map(record);
  if (Array.isArray(root.items)) return root.items.map(record);
  if (Array.isArray(root.data)) return root.data.map(record);
  return [];
};
const value = (row: Row | null, key: string) => row?.[key] === null || row?.[key] === undefined || row[key] === "" ? "—" : String(row[key]);
const dateTime = (input: unknown) => ShamsiDateTime(input == null ? null : String(input));
const sessionStatusLabels: Record<number, string> = {1:"برنامه‌ریزی‌شده",2:"تکمیل‌شده",3:"لغوشده",4:"غیبت هنرجو",5:"غیبت مدرس"};
const sessionStatus = (status: number) => sessionStatusLabels[status] ?? String(status);
const attendanceStatusLabels: Record<number, string> = {1:"حاضر",2:"غایب",3:"با تأخیر",4:"موجه"};
const attendanceStatus = (status: unknown) => attendanceStatusLabels[Number(status)] ?? String(status ?? "—");
const practiceStatusLabels: Record<number, string> = {1:"تعیین نشده",2:"انجام نشده",3:"نسبی",4:"کامل"};
const practiceStatus = (status: unknown) => practiceStatusLabels[Number(status)] ?? String(status ?? "—");
const practicePriorityLabels: Record<number, string> = {1:"کم",2:"عادی",3:"زیاد"};
const practicePriority = (priority: unknown) => practicePriorityLabels[Number(priority)] ?? String(priority ?? "—");
const lessonContentTypeLabels: Record<number, string> = {1:"تدریس",2:"مرور",3:"تمرین",4:"اجرا"};
const personName = (row: Row | null) => row ? [row.firstName, row.lastName].filter(Boolean).join(" ") || "—" : "—";

export default function LessonSessionDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [assignment, setAssignment] = useState<Row | null>(null);
  const [student, setStudent] = useState<Row | null>(null);
  const [teacher, setTeacher] = useState<Row | null>(null);
  const [contents, setContents] = useState<Row[]>([]);
  const [attendance, setAttendance] = useState<Row | null>(null);
  const [practices, setPractices] = useState<Row[]>([]);
  const [evaluation, setEvaluation] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [attendanceSaving, setAttendanceSaving] = useState(false);
  const [attendanceStatusInput, setAttendanceStatusInput] = useState("1");
  const [checkInAtInput, setCheckInAtInput] = useState<string | null>(null);
  const [checkOutAtInput, setCheckOutAtInput] = useState<string | null>(null);
  const [attendanceReasonInput, setAttendanceReasonInput] = useState("");
  const [attendanceNoteInput, setAttendanceNoteInput] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const current = await apiFetch<Session>(`/api/LessonSessions/${id}`);
      setSession(current);
      const [assignmentResult, contentResult, attendanceResult, practiceResult, evaluationResult] = await Promise.all([
        apiFetch<unknown>(`/api/LessonAssignments/${current.lessonAssignmentId}`).catch(() => null),
        apiFetch<unknown>(`/api/LessonContents/session/${id}`).catch(() => []),
        apiFetch<unknown>(`/api/Attendances/session/${id}`).catch(() => null),
        apiFetch<unknown>(`/api/PracticeAssignments/session/${id}`).catch(() => []),
        apiFetch<unknown>("/api/Evaluations").catch(() => [])
      ]);
      const assignmentRow = assignmentResult ? record(assignmentResult) : null;
      setAssignment(assignmentRow);
      setContents(array(contentResult));
      const attendanceRow = attendanceResult ? record(attendanceResult) : null;
      setAttendance(attendanceRow);
      setAttendanceStatusInput(String(attendanceRow?.status ?? 1));
      setCheckInAtInput(attendanceRow?.checkInAt ? String(attendanceRow.checkInAt) : null);
      setCheckOutAtInput(attendanceRow?.checkOutAt ? String(attendanceRow.checkOutAt) : null);
      setAttendanceReasonInput(String(attendanceRow?.reason ?? ""));
      setAttendanceNoteInput(String(attendanceRow?.note ?? ""));
      setPractices(array(practiceResult).filter(item => String(item.lessonSessionId) === id));
      setEvaluation(array(evaluationResult).find(item => String(item.lessonSessionId) === id) ?? null);
      if (assignmentRow) {
        const [studentResult, teacherResult] = await Promise.all([
          assignmentRow.studentId ? apiFetch<unknown>(`/api/Students/${String(assignmentRow.studentId)}`).catch(() => null) : Promise.resolve(null),
          assignmentRow.teacherId ? apiFetch<unknown>(`/api/Teachers/${String(assignmentRow.teacherId)}`).catch(() => null) : Promise.resolve(null)
        ]);
        setStudent(studentResult ? record(studentResult) : null);
        setTeacher(teacherResult ? record(teacherResult) : null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت جزئیات جلسه ناموفق بود.");
    } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { void load(); }, [load, refresh]);

  const saveAttendance = async () => {
    if (!session || attendanceSaving) return;
    setAttendanceSaving(true);
    setError(null);
    try {
      await apiFetch(`/api/Attendances/session/${session.id}/record`, {
        method: "PUT",
        body: JSON.stringify({
          status: Number(attendanceStatusInput),
          checkInAt: checkInAtInput,
          checkOutAt: checkOutAtInput,
          reason: attendanceReasonInput.trim() || null,
          note: attendanceNoteInput.trim() || null,
        }),
      });
      setRefresh(current => current + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "ثبت حضور و غیاب ناموفق بود.");
    } finally {
      setAttendanceSaving(false);
    }
  };

  const runAction = async (action: string) => {
    if (!session) return;
    setBusy(true); setError(null);
    try {
      await apiFetch(`/api/LessonSessions/${session.id}/${action}`, { method: "PATCH" });
      setRefresh(x => x + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "اجرای عملیات ناموفق بود.");
    } finally { setBusy(false); }
  };

  if (loading) return <Loading />;
  if (!session) return <main dir="rtl" className="mx-auto max-w-3xl p-6"><p className="text-status-danger">{error ?? "جلسه پیدا نشد."}</p><button onClick={() => setRefresh(x => x + 1)} className="mt-3 rounded-xl border px-4 py-2">تلاش دوباره</button></main>;

  return <main dir="rtl" className="mx-auto w-full max-w-[1400px] space-y-6 px-3 py-6 sm:px-5 lg:px-8">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-sm text-content-muted">مدیریت آموزش / جلسات آموزشی</p><h1 className="mt-1 text-2xl font-bold text-content-primary">جزئیات جلسه آموزشی</h1><p className="mt-1 text-xs text-content-muted">{dateTime(session.sessionDate)}</p></div>
      <Link href="/dashboard/lesson-sessions" className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm border-border-default"><ArrowRight size={16}/>بازگشت به جلسات</Link>
    </header>
    {error && <div role="alert" className="flex items-center gap-2 rounded-xl bg-status-danger-bg p-3 text-sm text-status-danger dark:bg-status-danger-bg dark:text-status-danger"><AlertCircle size={17}/>{error}</div>}
    <section className="rounded-2xl border bg-surface-raised p-5 shadow-sm border-border-default ">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold">وضعیت و عملیات جلسه</h2><div className="flex flex-wrap gap-2"><button disabled={busy} onClick={() => void runAction("complete")} className="rounded-lg bg-status-success px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">تکمیل جلسه</button><button disabled={busy} onClick={() => void runAction("cancel")} className="rounded-lg bg-surface-muted px-3 py-2 text-xs font-semibold text-content-primary disabled:opacity-50">لغو جلسه</button><button disabled={busy} onClick={() => void runAction("student-absent")} className="rounded-lg border px-3 py-2 text-xs disabled:opacity-50 border-border-default">غیبت هنرجو</button><button disabled={busy} onClick={() => void runAction("teacher-absent")} className="rounded-lg border px-3 py-2 text-xs disabled:opacity-50 border-border-default">غیبت مدرس</button><button onClick={() => setRefresh(x => x + 1)} className="rounded-lg border p-2 border-border-default" title="بروزرسانی"><RefreshCw size={15}/></button></div></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Info label="تاریخ جلسه" value={dateTime(session.sessionDate)}/><Info label="ساعت شروع" value={value(session as unknown as Row,"startTime")}/><Info label="ساعت پایان" value={value(session as unknown as Row,"endTime")}/><Info label="مدت (دقیقه)" value={value(session as unknown as Row,"durationMinutes")}/><Info label="وضعیت" value={sessionStatus(session.status)}/><Info label="یادداشت مدرس" value={session.teacherNote ?? "—"}/>
      </div>
    </section>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-2xl border bg-surface-raised p-5 border-border-default "><h2 className="mb-4 flex items-center gap-2 font-bold"><UserRound size={18}/>افراد و تخصیص آموزشی</h2><div className="grid gap-3 sm:grid-cols-2"><Info label="هنرجو" value={personName(student)}/><Info label="مدرس" value={personName(teacher)}/><Info label="شناسه تخصیص" value={session.lessonAssignmentId}/><Info label="هزینه جلسه" value={value(assignment,"sessionFee")}/></div><Link href={`/dashboard/lesson-assignments/${session.lessonAssignmentId}`} className="mt-4 inline-flex text-sm font-semibold text-elf">مشاهده جزئیات تخصیص آموزشی</Link></section>
      <section className="rounded-2xl border bg-surface-raised p-5 border-border-default">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-bold"><ClipboardCheck size={18}/>ثبت و مدیریت حضور و غیاب</h2>
          {attendance && <span className="rounded-full bg-status-success-bg px-3 py-1 text-xs font-semibold text-status-success">ثبت‌شده · {attendanceStatus(attendance.status)}</span>}
        </div>
        <div className="grid gap-4">
          <label className="block text-sm font-medium text-content-secondary">وضعیت حضور
            <select value={attendanceStatusInput} onChange={event => setAttendanceStatusInput(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border-default bg-surface-muted px-3 text-sm text-content-primary">
              <option value="1">حاضر</option><option value="2">غایب</option><option value="3">با تأخیر</option><option value="4">غیبت موجه</option>
            </select>
          </label>
          {Number(attendanceStatusInput) !== 2 && Number(attendanceStatusInput) !== 4 && <div className="grid gap-4 sm:grid-cols-2">
            <ShamsiDateTimePicker value={checkInAtInput} onChange={setCheckInAtInput} label="زمان ورود"/>
            <ShamsiDateTimePicker value={checkOutAtInput} onChange={setCheckOutAtInput} label="زمان خروج"/>
          </div>}
          <label className="block text-sm font-medium text-content-secondary">دلیل غیبت / تأخیر
            <input value={attendanceReasonInput} onChange={event => setAttendanceReasonInput(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border-default bg-surface-muted px-3 text-sm text-content-primary" placeholder="در صورت نیاز توضیح دهید"/>
          </label>
          <label className="block text-sm font-medium text-content-secondary">یادداشت
            <textarea value={attendanceNoteInput} onChange={event => setAttendanceNoteInput(event.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-border-default bg-surface-muted px-3 py-2 text-sm text-content-primary" placeholder="توضیحات تکمیلی..."/>
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-6 text-content-muted">ثبت‌کننده به‌صورت خودکار از کاربر واردشده ثبت می‌شود. در صورت وجود رکورد، اطلاعات قبلی به‌روزرسانی خواهد شد.</p>
            <button type="button" disabled={attendanceSaving} onClick={() => void saveAttendance()} className="rounded-xl bg-elf px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{attendanceSaving ? "در حال ذخیره..." : attendance ? "به‌روزرسانی حضور و غیاب" : "ثبت حضور و غیاب"}</button>
          </div>
          <Link href="/dashboard/attendance" className="text-sm font-semibold text-elf">مشاهده فهرست کامل حضور و غیاب</Link>
        </div>
      </section>
      <section className="rounded-2xl border bg-surface-raised p-5 border-border-default "><h2 className="mb-4 flex items-center gap-2 font-bold"><BookOpen size={18}/>محتوای تدریس‌شده</h2>{contents.length?<div className="space-y-3">{contents.map(item=><div key={String(item.id)} className="rounded-xl bg-surface-subtle p-3 "><p className="font-medium">سرفصل: {value(item,"bookItemId")} · نوع: {(lessonContentTypeLabels[Number(item.type)]??value(item,"type"))}</p><p className="mt-1 text-xs text-content-muted">{value(item,"fromReference")} تا {value(item,"toReference")}</p><p className="mt-1 text-sm">{value(item,"teacherNote")}</p></div>)}</div>:<p className="text-sm text-content-muted">محتوایی برای این جلسه ثبت نشده است.</p>}<Link href="/dashboard/lesson-contents" className="mt-4 inline-flex text-sm font-semibold text-elf">مدیریت محتوای جلسات</Link></section>
      <section className="rounded-2xl border bg-surface-raised p-5 border-border-default "><h2 className="mb-4 flex items-center gap-2 font-bold"><GraduationCap size={18}/>تکالیف تمرینی</h2>{practices.length?<div className="space-y-3">{practices.map(item=><div key={String(item.id)} className="rounded-xl bg-surface-subtle p-3 "><p className="font-medium">{value(item,"instruction")}</p><p className="mt-1 text-xs text-content-muted">سرفصل: {value(item,"bookItemId")} · مهلت: {item.dueDate ? ShamsiDateOnly(String(item.dueDate)) : "—"} · اولویت: {practicePriority(item.priority)}</p><PracticeSubmissionPanel practiceId={String(item.id)} /></div>)}</div>:<p className="text-sm text-content-muted">تکلیفی برای این جلسه ثبت نشده است.</p>}<Link href="/dashboard/practice-assignments" className="mt-4 inline-flex text-sm font-semibold text-elf">مدیریت تکالیف تمرینی</Link></section>
      <section className="rounded-2xl border bg-surface-raised p-5 border-border-default  lg:col-span-2"><h2 className="mb-4 flex items-center gap-2 font-bold"><CheckCircle2 size={18}/>ارزیابی جلسه</h2>{evaluation?<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Info label="وضعیت تمرین" value={practiceStatus(evaluation.practiceStatus)}/><Info label="امتیاز" value={value(evaluation,"score")}/><Info label="نقاط قوت" value={value(evaluation,"strengths")}/><Info label="موارد قابل بهبود" value={value(evaluation,"weaknesses")}/><div className="sm:col-span-2 lg:col-span-4"><Info label="نظر مدرس" value={value(evaluation,"teacherComment")}/></div></div>:<p className="text-sm text-content-muted">هنوز ارزیابی‌ای برای این جلسه ثبت نشده است.</p>}<Link href="/dashboard/evaluations" className="mt-4 inline-flex text-sm font-semibold text-elf">مدیریت ارزیابی‌ها</Link></section>
    </div>
  </main>;
}

function Info({label,value}:{label:string;value:string}) {
  return <div className="min-w-0 rounded-xl bg-surface-subtle p-3 "><p className="text-xs text-content-muted">{label}</p><p className="mt-1 break-words text-sm font-medium text-content-primary">{value}</p></div>;
}
