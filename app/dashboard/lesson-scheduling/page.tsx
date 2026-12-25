"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarClock, RefreshCw, UserRound, Music2, DoorOpen } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { JalaliCalendar, type JalaliCalendarEvent } from "@/app/ui/components/Calendar/JalaliCalendar";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";

type QueueItem = {
  id: string;
  studentId: string;
  studentName: string;
  studentCode: string | null;
  teacherId: string;
  teacherName: string;
  instrumentId: string;
  instrumentName: string;
  bookTitle: string;
  status: number;
  sessionFee: number;
  canSchedule: boolean;
  blockedReason: string | null;
  lastSession: { id: string; sessionDate: string; status: number; invoicePaid: boolean } | null;
};
type Slot = {
  id: string;
  teacherId: string;
  startAtUtc: string;
  endAtUtc: string;
  isBooked: boolean;
  hasIntakeVisitConflict?: boolean;
  hasPlacementConflict?: boolean;
  isActive: boolean;
  name: string;
  classroomId: string;
  teacherName: string;
};
type CalendarPayload = {
  lessons: Array<{ id:string; studentId:string; sessionDate:string; startTime:string|null; endTime:string|null; status:number; studentName:string; teacherId:string; teacherName:string; instrumentId:string; instrumentName:string; classroomId:string|null; classroomName:string|null; attendanceStatus:number|null; cardexStatus:number|null; auditHistory:Array<{action:string;reason:string|null;occurredAtUtc:string;performedBy:string}> }>;
  placements: Array<{ id:string; studentId:string; startAtUtc:string; endAtUtc:string; status:number; studentName:string; teacherId:string; teacherName:string; instrumentId:string; instrumentName:string; classroomId:string; classroomName:string }>;
  visits?: Array<{id:string;studentId:string;studentName:string;teacherId:string|null;teacherName:string|null;instrumentId:string;instrumentName:string;startAtUtc:string;endAtUtc:string;classroomId:string|null;classroomName:string|null}>;
  availability: Array<{ id:string; teacherId:string; teacherName:string; startAtUtc:string; endAtUtc:string; isBooked:boolean; hasIntakeVisitConflict?:boolean; hasPlacementConflict?:boolean; isActive:boolean; classroomId:string; classroomName:string; classroomCapacity:number }>;
  closures: Array<{ id:string; date:string; reason:string }>;
};
const money = (value: number) => new Intl.NumberFormat("fa-IR").format(value) + " تومان";
const dateTime = (value: string) => new Intl.DateTimeFormat("fa-IR", {
  timeZone: "Asia/Tehran", dateStyle: "full", timeStyle: "short"
}).format(new Date(value));

export default function LessonSchedulingPage() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<JalaliCalendarEvent[]>([]);
  const [assignmentId, setAssignmentId] = useState("");
  const [slotId, setSlotId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [closureDate, setClosureDate] = useState("");
  const [closureReason, setClosureReason] = useState("");
  const [closureSaving, setClosureSaving] = useState(false);
  const [calendarAnchorDate, setCalendarAnchorDate] = useState("");
  const [rescheduleSessionId, setRescheduleSessionId] = useState("");
  const [rescheduleSlotId, setRescheduleSlotId] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [rescheduleSaving, setRescheduleSaving] = useState(false);
  const [cancelSessionId, setCancelSessionId] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [cancelSaving, setCancelSaving] = useState(false);

  const load = useCallback(async (anchorDate?: string) => {
    setLoading(true);
    setError("");
    try {
      const center = anchorDate ? new Date(anchorDate + "T00:00:00+03:30") : new Date();
      const from = new Date(center.getTime() - 60 * 86400000).toISOString();
      const to = new Date(center.getTime() + 60 * 86400000).toISOString();
      const calendarUrl = "/api/LessonScheduling/calendar?fromUtc=" + encodeURIComponent(from) + "&toUtc=" + encodeURIComponent(to);
      const [items, available, calendar] = await Promise.all([
        apiFetch<QueueItem[]>("/api/LessonScheduling/queue"),
        apiFetch<Slot[]>("/api/TeacherAvailability/mine"),
        apiFetch<CalendarPayload>(calendarUrl)
      ]);
      setQueue(items);
      setSlots(available);
      const dateKey = (value: string) => {
        if (value.length <= 10) return value.slice(0, 10);
        const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(value));
        const get = (k: string) => parts.find(x => x.type === k)?.value ?? "";
        return get("year") + "-" + get("month") + "-" + get("day");
      };
      const time = (value: string | null) => value ? value.slice(0, 5) : "—";
      const utcTime = (value: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tehran", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
      const lessonStatus = (value: number) => ({ 1: "برنامه‌ریزی‌شده", 2: "برگزارشده", 3: "لغوشده", 4: "غیبت هنرجو", 5: "غیبت مدرس" } as Record<number, string>)[value] ?? "نامشخص";
      const placementStatus = (value: number) => ({ 1: "برنامه‌ریزی‌شده", 2: "در انتظار بررسی", 3: "تأییدشده", 4: "نیازمند اصلاح", 5: "لغوشده", 6: "عدم حضور" } as Record<number, string>)[value] ?? "نامشخص";
      const auditLabel = (action: string) => ({ Rescheduled: "تغییر زمان", Cancelled: "لغو جلسه", Completed: "تکمیل کارتکس", Reopened: "بازگشایی کارتکس", LessonEnded: "پایان جلسه" } as Record<string, string>)[action] ?? action;
      const attendanceLabel = (value: number | null) => value === null ? "ثبت نشده" : ({1:"حاضر",2:"غایب",3:"با تأخیر",4:"موجه"} as Record<number,string>)[value] ?? "نامشخص";
      const mapped: JalaliCalendarEvent[] = [
        ...calendar.lessons.map(x => ({
          id: "lesson-" + x.id, dateKey: dateKey(x.sessionDate), startLabel: time(x.startTime), endLabel: time(x.endTime),
          title: x.studentName, subtitle: x.teacherName + " · " + x.instrumentName, kind: "lesson" as const, status: lessonStatus(x.status), studentId:x.studentId,
          teacherId: x.teacherId, teacherName: x.teacherName, instrumentId: x.instrumentId, instrumentName: x.instrumentName, classroomId: x.classroomId, classroomName: x.classroomName,
          detail: [
            "حضور و غیاب: " + attendanceLabel(x.attendanceStatus),
            x.cardexStatus === null ? "کارتکس: ایجاد نشده" : "کارتکس: " + (x.cardexStatus === 2 ? "تکمیل‌شده" : "باز"),
            ...x.auditHistory.slice(0, 3).map(a => auditLabel(a.action) + " · " + new Date(a.occurredAtUtc).toLocaleString("fa-IR",{timeZone:"Asia/Tehran"}) + " · " + a.performedBy + (a.reason ? " · " + a.reason : ""))
          ].join(" | ")
        })),
        ...calendar.placements.map(x => ({ id: "placement-" + x.id, dateKey: dateKey(x.startAtUtc), startLabel: utcTime(x.startAtUtc), endLabel: utcTime(x.endAtUtc), title: x.studentName, subtitle: x.teacherName + " · " + x.instrumentName, kind: "placement" as const, status: placementStatus(x.status), studentId:x.studentId, teacherId: x.teacherId, teacherName: x.teacherName, instrumentId: x.instrumentId, instrumentName: x.instrumentName, classroomId: x.classroomId, classroomName: x.classroomName })),
        ...(calendar.visits ?? []).map(x => ({ id: "visit-" + x.id, dateKey: dateKey(x.startAtUtc), startLabel: utcTime(x.startAtUtc), endLabel: utcTime(x.endAtUtc), title: x.studentName, subtitle: "مراجعه حضوری پرونده پذیرش · " + x.instrumentName, detail: "این مراجعه برای تکمیل اطلاعات پذیرش برنامه‌ریزی شده است.", kind: "visit" as const, status: "تأییدشده", studentId:x.studentId, teacherId:x.teacherId ?? undefined, teacherName:x.teacherName ?? undefined, instrumentId:x.instrumentId, instrumentName:x.instrumentName, classroomId:x.classroomId ?? undefined, classroomName:x.classroomName ?? undefined })),
        ...calendar.availability.map(x => ({ id: "availability-" + x.id, dateKey: dateKey(x.startAtUtc), startLabel: utcTime(x.startAtUtc), endLabel: utcTime(x.endAtUtc), title: x.teacherName, subtitle: "ظرفیت اتاق: " + x.classroomCapacity, kind: "availability" as const, status: !x.isActive ? "مسدود" : new Date(x.startAtUtc).getTime() <= Date.now() ? "گذشته" : x.hasIntakeVisitConflict ? "تداخل مراجعه" : x.hasPlacementConflict ? "تداخل تعیین سطح" : x.isBooked ? "رزروشده" : "آزاد", detail:x.hasIntakeVisitConflict?"این بازه با مراجعه حضوری پرونده پذیرش تداخل دارد.":x.hasPlacementConflict?"این بازه با جلسه تعیین سطح تداخل دارد.":undefined, teacherId: x.teacherId, teacherName: x.teacherName, classroomId: x.classroomId, classroomName: x.classroomName })),
        ...calendar.closures.map(x => ({ id: "closure-" + x.id, dateKey: dateKey(x.date), startLabel: "تمام روز", title: "تعطیلی شعبه", subtitle: x.reason, detail: x.reason, kind: "closure" as const, status: "مسدود" }))
      ];
      setCalendarEvents(mapped);
      setAssignmentId(current => items.some(x => x.id === current && x.canSchedule)
        ? current : (items.find(x => x.canSchedule)?.id ?? ""));
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت صف زمان‌بندی ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const selected = queue.find(x => x.id === assignmentId) ?? null;
  const eligibleSlots = useMemo(() => selected
    ? slots.filter(x => x.teacherId === selected.teacherId && x.isActive && !x.isBooked && !x.hasIntakeVisitConflict && !x.hasPlacementConflict && new Date(x.startAtUtc).getTime() > Date.now())
    : [], [slots, selected]);
  useEffect(() => {
    setSlotId(current => eligibleSlots.some(x => x.id === current) ? current : "");
  }, [eligibleSlots]);

  async function createClosure() {
    if (!closureDate || !closureReason.trim() || closureSaving) return;
    setClosureSaving(true); setError(""); setSuccess("");
    try {
      await apiFetch("/api/LessonScheduling/closures", { method: "POST", body: JSON.stringify({ date: closureDate, reason: closureReason.trim() }) });
      setSuccess("تعطیلی روز در تقویم شعبه ثبت شد و بازه‌های آزاد آن روز مسدود شدند.");
      setCalendarAnchorDate(closureDate); setClosureReason(""); await load(closureDate);
    } catch (e) { setError(e instanceof Error ? e.message : "ثبت تعطیلی روز ناموفق بود."); }
    finally { setClosureSaving(false); }
  }

  async function cancelLesson() {
    if (!cancelSessionId || !cancelReason.trim() || cancelSaving) return;
    setCancelSaving(true); setError(""); setSuccess("");
    try {
      await apiFetch("/api/LessonSessions/" + cancelSessionId + "/cancel", {
        method: "PATCH",
        body: JSON.stringify({ reason: cancelReason.trim() })
      });
      setSuccess("کلاس لغو شد؛ دلیل در تاریخچه کارتکس ثبت و بازه زمانی آزاد شد. اعلان لغو برای هنرجو و مدرس ارسال شد.");
      setCancelSessionId(""); setCancelReason("");
      await load(calendarAnchorDate || undefined);
    } catch (e) { setError(e instanceof Error ? e.message : "لغو کلاس ناموفق بود."); }
    finally { setCancelSaving(false); }
  }

  const rescheduleEvent = calendarEvents.find(x => x.id === "lesson-" + rescheduleSessionId) ?? null;
  const rescheduleSlots = useMemo(() => rescheduleEvent?.teacherId
    ? slots.filter(x => x.teacherId === rescheduleEvent.teacherId && x.isActive && !x.isBooked && !x.hasIntakeVisitConflict && !x.hasPlacementConflict &&
        new Date(x.startAtUtc).getTime() > Date.now())
    : [], [slots, rescheduleEvent]);

  async function rescheduleLesson() {
    if (!rescheduleSessionId || !rescheduleSlotId || !rescheduleReason.trim() || rescheduleSaving) return;
    setRescheduleSaving(true); setError(""); setSuccess("");
    try {
      const target = slots.find(x => x.id === rescheduleSlotId);
      await apiFetch("/api/LessonScheduling/" + rescheduleSessionId + "/reschedule", {
        method: "POST",
        body: JSON.stringify({ availabilitySlotId: rescheduleSlotId, reason: rescheduleReason.trim() })
      });
      setSuccess("زمان کلاس تغییر کرد؛ بازه قبلی آزاد شد، برنامه جدید رزرو و اعلان آن برای هنرجو و مدرس ارسال شد.");
      const anchor = target ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(target.startAtUtc)) : calendarAnchorDate;
      setCalendarAnchorDate(anchor);
      setRescheduleSessionId(""); setRescheduleSlotId(""); setRescheduleReason("");
      await load(anchor || undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : "تغییر زمان کلاس ناموفق بود.");
    } finally { setRescheduleSaving(false); }
  }

  async function removeClosure(id: string) {
    try {
      await apiFetch("/api/LessonScheduling/closures/" + id, { method: "DELETE" });
      setSuccess("تعطیلی روز لغو شد."); await load(calendarAnchorDate || closureDate || undefined);
    } catch (e) { setError(e instanceof Error ? e.message : "لغو تعطیلی ناموفق بود."); }
  }

  async function schedule() {
    if (!assignmentId || !slotId || saving) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await apiFetch("/api/LessonScheduling", {
        method: "POST",
        body: JSON.stringify({ assignmentId, availabilitySlotId: slotId })
      });
      setSuccess("جلسه با موفقیت برنامه‌ریزی شد و اعلان آن برای هنرجو و مدرس ارسال شد.");
      const scheduledSlot = slots.find(x => x.id === slotId);
      const anchor = scheduledSlot ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(scheduledSlot.startAtUtc)) : calendarAnchorDate;
      setCalendarAnchorDate(anchor);
      setSlotId("");
      await load(anchor || undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : "ثبت زمان جلسه ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  return <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-7 sm:px-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-elf">مدیریت آموزش</p>
        <h1 className="mt-2 text-2xl font-extrabold">زمان‌بندی جلسات آموزشی</h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-content-muted">زمان دقیق کلاس را مسئول آموزش از میان بازه‌های آزاد ثبت‌شده توسط مدرس تعیین می‌کند. هنرجو و مدرس پس از ثبت برنامه اعلان دریافت می‌کنند.</p>
      </div>
      <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm font-semibold disabled:opacity-50"><RefreshCw size={16}/> بروزرسانی</button>
    </header>

    {error && <div role="alert" className="rounded-xl border border-status-danger/30 bg-status-danger-bg p-4 text-sm text-status-danger">{error}</div>}
    {success && <div role="status" className="rounded-xl border border-status-success/30 bg-status-success-bg p-4 text-sm text-status-success">{success}</div>}

    <section className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><p className="text-xs text-content-muted">تخصیص‌های قابل زمان‌بندی</p><p className="mt-2 text-2xl font-extrabold">{queue.filter(x=>x.canSchedule).length.toLocaleString("fa-IR")}</p></div>
      <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><p className="text-xs text-content-muted">در انتظار پرداخت یا تکمیل پیش‌نیاز</p><p className="mt-2 text-2xl font-extrabold">{queue.filter(x=>!x.canSchedule).length.toLocaleString("fa-IR")}</p></div>
      <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><p className="text-xs text-content-muted">بازه‌های آزاد ثبت‌شده</p><p className="mt-2 text-2xl font-extrabold">{slots.filter(x=>x.isActive&&!x.isBooked&&!x.hasIntakeVisitConflict&&!x.hasPlacementConflict&&new Date(x.startAtUtc).getTime()>Date.now()).length.toLocaleString("fa-IR")}</p></div>
    </section>

    <section className="rounded-2xl border border-status-danger/20 bg-surface-raised p-4 sm:p-5">
      <div className="flex items-start gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-status-danger-bg text-status-danger"><CalendarClock size={19}/></span><div><h2 className="font-bold">تعطیلی یا مسدودسازی یک روز کامل</h2><p className="mt-1 text-xs leading-6 text-content-muted">برای تعطیلی شعبه، ابتدا تاریخ و علت را ثبت کنید. روزی که کلاس، تعیین سطح یا مراجعه حضوری قطعی دارد قابل مسدودسازی نیست.</p></div></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
        <label className="text-sm font-semibold">تاریخ شمسی<div className="mt-2"><ShamsiDatePicker initialDate={closureDate || null} onChange={setClosureDate}/></div></label>
        <label className="text-sm font-semibold">علت تعطیلی<input value={closureReason} onChange={e=>setClosureReason(e.target.value)} maxLength={300} placeholder="مثلاً تعطیلی رسمی یا تعمیرات آموزشگاه" className="mt-2 min-h-11 w-full rounded-xl border border-border-default bg-surface-page px-3 text-sm font-normal"/></label>
        <button type="button" onClick={()=>void createClosure()} disabled={closureSaving||!closureDate||!closureReason.trim()} className="min-h-11 rounded-xl bg-status-danger px-4 py-2 text-sm font-bold text-white disabled:opacity-40">{closureSaving?"در حال ثبت...":"ثبت تعطیلی روز"}</button>
      </div>
    </section>

    <JalaliCalendar events={calendarEvents} loading={loading} title="تقویم یکپارچه آموزشگاه" emptyText="در این روز برنامه‌ای ثبت نشده است." onNavigate={(dateKey) => { setCalendarAnchorDate(dateKey); void load(dateKey); }} onRemoveClosure={(id) => void removeClosure(id)} onCancelLesson={(id) => { setCancelSessionId(id); setCancelReason(""); }} onRescheduleLesson={(id) => { setRescheduleSessionId(id); setRescheduleSlotId(""); setRescheduleReason(""); }} />

    {cancelSessionId && <section role="dialog" aria-modal="true" aria-labelledby="cancel-lesson-title" className="rounded-2xl border border-status-danger/30 bg-surface-raised p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 id="cancel-lesson-title" className="font-extrabold text-status-danger">لغو کلاس برنامه‌ریزی‌شده</h2><p className="mt-1 text-xs leading-6 text-content-muted">با لغو کلاس، بازه مدرس آزاد می‌شود و هنرجو، والدین فعال و مدرس اعلان دریافت می‌کنند. دلیل لغو در تاریخچه کارتکس باقی می‌ماند.</p></div><button type="button" onClick={()=>{setCancelSessionId("");setCancelReason("");}} className="rounded-lg border border-border-default px-3 py-2 text-xs" disabled={cancelSaving}>انصراف</button></div>
      <label className="mt-4 block text-sm font-semibold">دلیل لغو
        <textarea value={cancelReason} onChange={e=>setCancelReason(e.target.value)} rows={3} maxLength={500} placeholder="علت لغو را برای ثبت در سوابق وارد کنید..." className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 text-sm font-normal"/>
      </label>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-content-muted">{cancelReason.length}/500</span><button type="button" onClick={()=>void cancelLesson()} disabled={cancelSaving||!cancelReason.trim()} className="rounded-xl bg-status-danger px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40">{cancelSaving?"در حال لغو...":"تأیید لغو کلاس"}</button></div>
    </section>}

    {rescheduleSessionId && <section className="rounded-2xl border border-elf/30 bg-surface-raised p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-extrabold">تغییر زمان کلاس برنامه‌ریزی‌شده</h2><p className="mt-1 text-xs leading-6 text-content-muted">فقط زمان‌های آزاد همان مدرس نمایش داده می‌شوند. پس از ثبت، بازه قبلی آزاد و تاریخچه تغییر در سوابق کارتکس ثبت خواهد شد.</p></div><button type="button" onClick={() => { setRescheduleSessionId(""); setRescheduleSlotId(""); setRescheduleReason(""); }} className="rounded-lg border border-border-default px-3 py-2 text-xs">انصراف</button></div>
      {!rescheduleEvent ? <p className="mt-4 text-sm text-content-muted">اطلاعات کلاس در تقویم پیدا نشد؛ تقویم را بروزرسانی کنید.</p> : <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <label className="text-sm font-semibold">زمان جایگزین
          <select value={rescheduleSlotId} onChange={e=>setRescheduleSlotId(e.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-border-default bg-surface-page px-3 font-normal">
            <option value="">انتخاب تاریخ، ساعت و اتاق</option>
            {rescheduleSlots.map(slot=><option key={slot.id} value={slot.id}>{dateTime(slot.startAtUtc)} تا {new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",timeStyle:"short"}).format(new Date(slot.endAtUtc))} · {slot.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">دلیل تغییر زمان
          <input value={rescheduleReason} onChange={e=>setRescheduleReason(e.target.value)} maxLength={500} placeholder="مثلاً درخواست تغییر از سوی مدرس یا هنرجو" className="mt-2 min-h-12 w-full rounded-xl border border-border-default bg-surface-page px-3 text-sm font-normal"/>
        </label>
      </div>}
      {rescheduleEvent && rescheduleSlots.length===0 && <p className="mt-3 text-xs text-content-muted">برای این مدرس در حال حاضر بازه آزاد آینده‌ای وجود ندارد.</p>}
      <button type="button" onClick={()=>void rescheduleLesson()} disabled={rescheduleSaving||!rescheduleEvent||!rescheduleSlotId||!rescheduleReason.trim()} className="mt-4 rounded-xl bg-elf px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{rescheduleSaving?"در حال تغییر برنامه...":"ثبت زمان جایگزین و اطلاع‌رسانی"}</button>
    </section>}

    <section className="rounded-2xl border border-border-default bg-surface-raised p-5 sm:p-6">
      <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-elf/10 text-elf"><CalendarClock size={20}/></span><div><h2 className="font-extrabold">ایجاد برنامه کلاس</h2><p className="mt-1 text-xs text-content-muted">ابتدا تخصیص آموزشی و سپس یکی از زمان‌های آزاد همان مدرس را انتخاب کنید.</p></div></div>
      {loading ? <p className="py-10 text-center text-sm text-content-muted">در حال دریافت اطلاعات...</p> : <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <label className="text-sm font-semibold">هنرجو و تخصیص آموزشی
          <select value={assignmentId} onChange={e=>setAssignmentId(e.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-border-default bg-surface-page px-3 font-normal" >
            <option value="">انتخاب تخصیص</option>
            {queue.map(item=><option key={item.id} value={item.id} disabled={!item.canSchedule}>{item.studentName} · {item.instrumentName} · {item.teacherName}{item.canSchedule?"":" — "+(item.blockedReason??"غیرقابل زمان‌بندی")}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">زمان آزاد مدرس
          <select value={slotId} onChange={e=>setSlotId(e.target.value)} disabled={!selected} className="mt-2 min-h-12 w-full rounded-xl border border-border-default bg-surface-page px-3 font-normal disabled:opacity-50">
            <option value="">انتخاب تاریخ، ساعت و اتاق</option>
            {eligibleSlots.map(slot=><option key={slot.id} value={slot.id}>{dateTime(slot.startAtUtc)} تا {new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",timeStyle:"short"}).format(new Date(slot.endAtUtc))} · {slot.name}</option>)}
          </select>
        </label>
      </div>}
      {selected && <div className="mt-4 grid gap-3 rounded-xl bg-surface-subtle p-4 text-sm sm:grid-cols-3">
        <p className="flex items-center gap-2"><UserRound size={16} className="text-content-muted"/> {selected.studentName} <span className="text-xs text-content-muted">{selected.studentCode??""}</span></p>
        <p className="flex items-center gap-2"><Music2 size={16} className="text-content-muted"/> {selected.instrumentName} · {selected.bookTitle}</p>
        <p className="flex items-center gap-2"><DoorOpen size={16} className="text-content-muted"/> هزینه هر جلسه: {money(selected.sessionFee)}</p>
      </div>}
      {selected && eligibleSlots.length===0 && <p className="mt-4 rounded-xl border border-dashed border-border-default p-4 text-sm text-content-muted">برای مدرس این تخصیص در بازه زمانی فعلی، زمان آزادی ثبت نشده است.</p>}
      <button type="button" onClick={()=>void schedule()} disabled={saving||loading||!selected||!selected.canSchedule||!slotId} className="mt-5 rounded-xl bg-elf px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{saving?"در حال ثبت برنامه...":"ثبت و اعلام برنامه کلاس"}</button>
    </section>

    <section className="space-y-3">
      <div className="flex items-center justify-between"><h2 className="font-extrabold">صف تخصیص‌ها</h2><span className="text-xs text-content-muted">{queue.length.toLocaleString("fa-IR")} تخصیص</span></div>
      {loading ? <p className="py-8 text-center text-sm text-content-muted">در حال بارگذاری...</p> : queue.length===0 ? <p className="rounded-xl border border-dashed border-border-default p-8 text-center text-sm text-content-muted">تخصیصی در انتظار زمان‌بندی وجود ندارد.</p> : <div className="grid gap-3 lg:grid-cols-2">{queue.map(item=><article key={item.id} className="rounded-2xl border border-border-default bg-surface-raised p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold">{item.studentName}</h3><p className="mt-1 text-sm text-content-secondary">{item.instrumentName} · {item.bookTitle}</p><p className="mt-1 text-xs text-content-muted">مدرس: {item.teacherName} · {item.status===8?"در انتظار جلسه اول":"تخصیص فعال"}</p></div><span className={item.canSchedule?"rounded-full bg-status-success-bg px-3 py-1.5 text-xs font-semibold text-status-success":"rounded-full bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-content-muted"}>{item.canSchedule?"آماده زمان‌بندی":"نیازمند پیش‌نیاز"}</span></div>{!item.canSchedule&&item.blockedReason&&<p className="mt-3 text-xs text-content-muted">{item.blockedReason}</p>}{item.lastSession&&<p className="mt-3 text-xs text-content-muted">آخرین جلسه: {new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",dateStyle:"medium"}).format(new Date(item.lastSession.sessionDate))} · وضعیت {({1:"برنامه‌ریزی‌شده",2:"برگزارشده",3:"لغوشده",4:"غیبت هنرجو",5:"غیبت مدرس"} as Record<number,string>)[item.lastSession.status]??"نامشخص"}</p>}</article>)}</div>}
    </section>
  </main>;
}
