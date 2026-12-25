"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, List, Clock3, CalendarRange } from "lucide-react";
import { jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";

export type JalaliCalendarEvent = {
  id: string;
  dateKey: string;
  startLabel: string;
  endLabel?: string;
  title: string;
  subtitle: string;
  kind: "lesson" | "placement" | "visit" | "availability" | "closure";
  status: string;
  teacherId?: string;
  teacherName?: string;
  studentId?: string;
  instrumentId?: string;
  instrumentName?: string;
  classroomName?: string | null;
  classroomId?: string | null;
  detail?: string;
};

type ViewMode = "month" | "week" | "day" | "agenda";
type Props = { events: JalaliCalendarEvent[]; loading?: boolean; title?: string; emptyText?: string; onNavigate?: (dateKey: string, view: ViewMode) => void; onRemoveClosure?: (id: string) => void; onCancelLesson?: (id: string) => void; onRescheduleLesson?: (id: string) => void };

const weekdays = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const todayParts = () => {
  const p = new Intl.DateTimeFormat("en-US-u-ca-persian", { timeZone: "Asia/Tehran", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date());
  const get = (k: string) => Number(p.find(x => x.type === k)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
};
const isoDay = (y: number, m: number, d: number) => {
  const g = toGregorian(y, m, d);
  return g.gy + "-" + String(g.gm).padStart(2, "0") + "-" + String(g.gd).padStart(2, "0");
};
const dateFromKey = (key: string) => new Date(key + "T12:00:00+03:30");
const keyFromDate = (date: Date) => {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (k: string) => p.find(x => x.type === k)?.value ?? "";
  return get("year") + "-" + get("month") + "-" + get("day");
};
const plusDays = (key: string, count: number) => {
  const d = dateFromKey(key); d.setDate(d.getDate() + count); return keyFromDate(d);
};
const jalaliNumber = (n: number) => n.toLocaleString("fa-IR");
const latinDigits = (value: string) => value.replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
const eventColor = (event: JalaliCalendarEvent) => {
  if (event.kind === "closure") return "border-status-danger/30 bg-status-danger-bg text-status-danger";
  if (event.kind === "visit") return "border-violet-600/30 bg-violet-600/10 text-violet-700";
  if (["لغوشده", "عدم حضور", "غیبت هنرجو", "غیبت مدرس", "برگزارنشده", "نیازمند اصلاح", "مسدود"].includes(event.status))
    return "border-status-danger/30 bg-status-danger-bg text-status-danger";
  if (["برگزارشده", "تأییدشده"].includes(event.status))
    return "border-status-success/30 bg-status-success-bg text-status-success";
  if (event.status === "تداخل مراجعه" || event.status === "تداخل تعیین سطح") return "border-amber-600/30 bg-amber-600/10 text-amber-700";
  if (event.kind === "availability") return event.status === "آزاد" ? "border-amber-600/30 bg-amber-600/10 text-amber-700" : "border-border-default bg-surface-subtle text-content-secondary";
  return event.kind === "lesson" ? "border-elf/30 bg-elf/10 text-elf" : "border-sky-600/30 bg-sky-600/10 text-sky-700";
};
const eventKindLabel = (kind: JalaliCalendarEvent["kind"]) => kind === "lesson" ? "کلاس آموزشی" : kind === "placement" ? "تعیین سطح" : kind === "visit" ? "مراجعه حضوری" : kind === "closure" ? "تعطیلی شعبه" : "بازه آزاد";

export function JalaliCalendar({ events, loading = false, title = "تقویم برنامه‌ها", emptyText = "برای این بازه رویدادی ثبت نشده است.", onNavigate, onRemoveClosure, onCancelLesson, onRescheduleLesson }: Props) {
  const initial = todayParts();
  const [month, setMonth] = useState({ year: initial.year, month: initial.month });
  const [selectedDate, setSelectedDate] = useState(isoDay(initial.year, initial.month, initial.day));
  const [view, setView] = useState<ViewMode>("month");
  const [teacher, setTeacher] = useState("all");
  const [instrument, setInstrument] = useState("all");
  const [classroom, setClassroom] = useState("all");
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [selectedEventId, setSelectedEventId] = useState("");

  const monthDays = useMemo(() => {
    const first = toGregorian(month.year, month.month, 1);
    const offset = (new Date(first.gy, first.gm - 1, first.gd).getDay() + 1) % 7;
    const count = jalaaliMonthLength(month.year, month.month);
    return [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => ({ key: isoDay(month.year, month.month, i + 1), day: i + 1 }))];
  }, [month]);
  const teacherOptions = useMemo(() => Array.from(new Map(events.filter(e => e.teacherId && e.teacherName).map(e => [e.teacherId!, e.teacherName!])).entries()), [events]);
  const instrumentOptions = useMemo(() => Array.from(new Map(events.filter(e => e.instrumentId && e.instrumentName).map(e => [e.instrumentId!, e.instrumentName!])).entries()), [events]);
  const classroomOptions = useMemo(() => Array.from(new Map(events.filter(e => e.classroomId && e.classroomName).map(e => [e.classroomId!, e.classroomName!])).entries()), [events]);
  const visibleEvents = useMemo(() => events.filter(e =>
    (teacher === "all" || e.teacherId === teacher) &&
    (instrument === "all" || e.instrumentId === instrument) &&
    (classroom === "all" || e.classroomId === classroom) &&
    (kind === "all" || e.kind === kind) &&
    (status === "all" || e.status === status)
  ), [events, teacher, instrument, classroom, kind, status]);
  const conflictReasons = useMemo(() => {
    const sessions = events.filter(e => e.kind === "lesson" || e.kind === "placement" || e.kind === "visit");
    const result = new Map<string, string>();
    const minutes = (value: string | undefined) => {
      if (!value) return null;
      const match = latinDigits(value).match(/^(\d{1,2}):(\d{2})$/);
      return match ? Number(match[1]) * 60 + Number(match[2]) : null;
    };
    for (let i = 0; i < sessions.length; i++) {
      const current = sessions[i];
      const start = minutes(current.startLabel);
      const end = minutes(current.endLabel);
      if (start === null || end === null || end <= start) continue;
      for (let j = i + 1; j < sessions.length; j++) {
        const other = sessions[j];
        if (current.dateKey !== other.dateKey) continue;
        const otherStart = minutes(other.startLabel);
        const otherEnd = minutes(other.endLabel);
        if (otherStart === null || otherEnd === null || otherEnd <= otherStart || start >= otherEnd || end <= otherStart) continue;
        const reasons = [
          current.teacherId && current.teacherId === other.teacherId ? "مدرس" : null,
          current.studentId && current.studentId === other.studentId ? "هنرجو" : null,
          current.classroomId && current.classroomId === other.classroomId ? "اتاق" : null
        ].filter(Boolean);
        if (reasons.length) {
          const label = "تداخل " + reasons.join("، ");
          result.set(current.id, [result.get(current.id), label].filter(Boolean).join("؛ "));
          result.set(other.id, [result.get(other.id), label].filter(Boolean).join("؛ "));
        }
      }
    }
    return result;
  }, [events]);
  const monthLabel = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "Asia/Tehran", year: "numeric", month: "long" }).format(dateFromKey(isoDay(month.year, month.month, 15)));
  const selectedLabel = new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", dateStyle: "full" }).format(dateFromKey(selectedDate));
  const selectedEvent = visibleEvents.find(e => e.id === selectedEventId) ?? null;
  const moveMonth = (delta: number) => {
    if (view === "month") {
      const total = month.year * 12 + month.month - 1 + delta;
      const next = { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 + 1 };
      const day = Math.min(toJalaali(dateFromKey(selectedDate).getFullYear(), dateFromKey(selectedDate).getMonth() + 1, dateFromKey(selectedDate).getDate()).jd, jalaaliMonthLength(next.year, next.month));
      setMonth(next);
      const nextDate = isoDay(next.year, next.month, day);
      setSelectedDate(nextDate);
      onNavigate?.(nextDate, view);
    } else {
      const amount = view === "week" ? 7 : view === "agenda" ? 30 : 1;
      const nextKey = plusDays(selectedDate, delta * amount);
      setSelectedDate(nextKey);
      onNavigate?.(nextKey, view);
      const d = dateFromKey(nextKey);
      const j = toJalaali(d.getFullYear(), d.getMonth() + 1, d.getDate());
      setMonth({ year: j.jy, month: j.jm });
    }
  };
  const jumpToday = () => { const t = todayParts(); const key = isoDay(t.year, t.month, t.day); setMonth({ year: t.year, month: t.month }); setSelectedDate(key); onNavigate?.(key, view); };
  const eventsForDay = (key: string) => visibleEvents.filter(e => e.dateKey === key).sort((a, b) => a.startLabel.localeCompare(b.startLabel));
  const closuresForDay = (key: string) => events.filter(e => e.dateKey === key && e.kind === "closure");
  const dayCapacityLabel = (key: string) => {
    if (closuresForDay(key).length) return "تعطیل/مسدود";
    const slots = events.filter(e => e.dateKey === key && e.kind === "availability");
    if (!slots.length) return events.some(e => e.dateKey === key && (e.kind === "lesson" || e.kind === "placement" || e.kind === "visit")) ? "دارای برنامه" : "بدون برنامه";
    const futureSlots = slots.filter(e => e.status !== "گذشته" && e.status !== "مسدود");
    if (futureSlots.length === 0) return slots.every(e => e.status === "گذشته") ? "زمان‌گذشته" : "تعطیل/مسدود";
    if (futureSlots.every(e => e.status !== "آزاد")) return "تکمیل ظرفیت";
    return "دارای ظرفیت";
  };
  const rangeKeys = view === "day" ? [selectedDate] : view === "week" ? (() => {
    const d = dateFromKey(selectedDate); const offset = (d.getDay() + 1) % 7; const start = plusDays(selectedDate, -offset);
    return Array.from({ length: 7 }, (_, i) => plusDays(start, i));
  })() : view === "agenda" ? Array.from({ length: 30 }, (_, i) => plusDays(selectedDate, i)) : [];
  const agendaEvents = rangeKeys.flatMap(key => eventsForDay(key).map(event => ({ key, event })));
  const timelineHours = Array.from({ length: 15 }, (_, i) => i + 7);
  const eventsAtHour = (key: string, hour: number) => eventsForDay(key).filter(event => {
    const start = Number(latinDigits(event.startLabel).slice(0, 2));
    return Number.isFinite(start) && start === hour;
  });
  const eventDuration = (event: JalaliCalendarEvent) => {
    if (!event.endLabel) return "";
    const [sh, sm] = latinDigits(event.startLabel).split(":").map(Number);
    const [eh, em] = latinDigits(event.endLabel).split(":").map(Number);
    const minutes = (eh * 60 + em) - (sh * 60 + sm);
    return minutes > 0 ? minutes + " دقیقه" : "";
  };
  const goToDate = (key: string) => {
    setSelectedDate(key);
    const g = dateFromKey(key);
    const j = toJalaali(g.getFullYear(), g.getMonth() + 1, g.getDate());
    setMonth({ year: j.jy, month: j.jm });
  };
  const renderEvent = (event: JalaliCalendarEvent, compact = false) => (
    <div key={event.id} role="button" tabIndex={0} aria-pressed={selectedEventId === event.id} onClick={(e) => { e.stopPropagation(); setSelectedEventId(event.id); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); setSelectedEventId(event.id); } }} className={`cursor-pointer rounded-lg border px-2 py-1.5 text-right ${eventColor(event)} ${selectedEventId === event.id ? "ring-2 ring-offset-1 ring-elf" : ""} ${compact ? "text-[10px]" : "text-xs"}`}>
      <div className="flex items-center justify-between gap-1 font-bold"><span className="truncate">{event.startLabel}{event.endLabel ? "–" + event.endLabel : ""} · {event.title}</span>{conflictReasons.has(event.id) && <span className="shrink-0 text-[9px] text-status-danger">⚠</span>}</div>
      {!compact && <><p className="mt-1 truncate opacity-90">{event.subtitle}</p><p className="mt-1 opacity-75">{eventKindLabel(event.kind)} · {event.status}{event.classroomName ? " · " + event.classroomName : ""}</p>{conflictReasons.has(event.id) && <p className="mt-1 font-bold text-status-danger">{conflictReasons.get(event.id)}</p>}{event.detail && <p className="mt-1 opacity-75">{event.detail}</p>}</>}
    </div>
  );

  return <section dir="rtl" className="space-y-4 rounded-2xl border border-border-default bg-surface-raised p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="font-extrabold">{title}</h2><p className="mt-1 text-xs text-content-muted">تقویم شمسی · هفته از شنبه تا جمعه · منطقه زمانی تهران</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={jumpToday} className="rounded-lg border border-border-default px-3 py-2 text-xs font-semibold">امروز</button>
        <button type="button" onClick={() => moveMonth(-1)} aria-label="ماه قبل" className="rounded-lg border border-border-default p-2"><ChevronRight size={16}/></button>
        <strong className="min-w-32 text-center text-sm">{monthLabel}</strong>
        <button type="button" onClick={() => moveMonth(1)} aria-label="ماه بعد" className="rounded-lg border border-border-default p-2"><ChevronLeft size={16}/></button>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      <select aria-label="فیلتر مدرس" value={teacher} onChange={e => setTeacher(e.target.value)} className="min-h-10 rounded-lg border border-border-default bg-surface-page px-2 text-xs"><option value="all">همه مدرس‌ها</option>{teacherOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
      <select aria-label="فیلتر ساز" value={instrument} onChange={e => setInstrument(e.target.value)} className="min-h-10 rounded-lg border border-border-default bg-surface-page px-2 text-xs"><option value="all">همه سازها</option>{instrumentOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
      <select aria-label="فیلتر اتاق" value={classroom} onChange={e => setClassroom(e.target.value)} className="min-h-10 rounded-lg border border-border-default bg-surface-page px-2 text-xs"><option value="all">همه اتاق‌ها</option>{classroomOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
      <select aria-label="نوع رویداد" value={kind} onChange={e => setKind(e.target.value)} className="min-h-10 rounded-lg border border-border-default bg-surface-page px-2 text-xs"><option value="all">همه رویدادها</option><option value="lesson">کلاس آموزشی</option><option value="placement">تعیین سطح</option><option value="visit">مراجعه حضوری</option><option value="availability">بازه آزاد</option><option value="closure">تعطیلی شعبه</option></select>
      <select aria-label="وضعیت رویداد" value={status} onChange={e => setStatus(e.target.value)} className="min-h-10 rounded-lg border border-border-default bg-surface-page px-2 text-xs"><option value="all">همه وضعیت‌ها</option>{Array.from(new Set(events.map(e => e.status))).map(s => <option key={s} value={s}>{s}</option>)}</select>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap gap-1">
        {([{ id: "month", label: "ماه", icon: CalendarDays }, { id: "week", label: "هفته", icon: CalendarRange }, { id: "day", label: "روز", icon: Clock3 }, { id: "agenda", label: "فهرست", icon: List }] as const).map(item => <button key={item.id} type="button" onClick={() => { setView(item.id); onNavigate?.(selectedDate, item.id); }} className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold ${view === item.id ? "bg-elf text-white" : "border border-border-default text-content-secondary"}`}><item.icon size={14}/>{item.label}</button>)}
      </div>
      <span className="text-xs text-content-muted">{visibleEvents.length.toLocaleString("fa-IR")} رویداد</span>
    </div>
    {loading ? <div className="py-16 text-center text-sm text-content-muted">در حال دریافت رویدادهای تقویم...</div> : view === "month" ? <>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-content-muted">{weekdays.map(d => <div key={d} className="py-2">{d}</div>)}</div>
          <div className="grid grid-cols-7 gap-1">{monthDays.map((day, i) => day === null ? <div key={"blank-" + i} className="min-h-16 rounded-lg bg-surface-subtle/40 sm:min-h-28"/> : <div key={day.key} className={`min-h-16 rounded-lg border p-1 text-right sm:min-h-28 sm:p-2 ${selectedDate === day.key ? "border-elf bg-elf/10 ring-1 ring-elf" : "border-border-default bg-surface-page"}`}><button type="button" onClick={() => setSelectedDate(day.key)} aria-pressed={selectedDate === day.key} className="flex w-full items-center justify-between gap-1 text-xs font-bold"><span>{jalaliNumber(day.day)}</span><span className="text-[9px] font-normal text-content-muted sm:hidden">{eventsForDay(day.key).length ? jalaliNumber(eventsForDay(day.key).length) + " رویداد" : ""}</span></button><p className="mt-1 hidden text-[9px] text-content-muted sm:block">{dayCapacityLabel(day.key)}</p><div className="mt-1 hidden space-y-1 sm:block">{eventsForDay(day.key).slice(0, 3).map(e => renderEvent(e, true))}{eventsForDay(day.key).length > 3 && <p className="text-[9px] text-content-muted">+{jalaliNumber(eventsForDay(day.key).length - 3)} مورد دیگر</p>}</div><div className="mt-1 flex justify-end gap-0.5 sm:hidden">{eventsForDay(day.key).slice(0, 4).map(e => <i key={e.id} className={`size-1 rounded-full ${e.kind === "lesson" ? "bg-elf" : e.kind === "placement" ? "bg-sky-600" : e.kind === "visit" ? "bg-violet-600" : e.kind === "closure" ? "bg-status-danger" : "bg-amber-600"}`}/>)}</div></div>)}</div>
        </div>
        <aside className="hidden rounded-xl border border-border-default bg-surface-page p-3 lg:block">
          <h3 className="text-sm font-bold">انتخاب سریع روز</h3>
          <p className="mt-1 text-[11px] text-content-muted">{monthLabel}</p>
          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] text-content-muted">{["ش","ی","د","س","چ","پ","ج"].map((d,i)=><span key={i}>{d}</span>)}</div>
          <div className="mt-1 grid grid-cols-7 gap-1">{monthDays.map((day,i)=>day===null?<span key={"mini-"+i}/>:<button key={day.key} type="button" onClick={()=>setSelectedDate(day.key)} className={`aspect-square rounded-md text-[10px] ${selectedDate===day.key?"bg-elf font-bold text-white":"hover:bg-surface-subtle"}`}>{jalaliNumber(day.day)}</button>)}</div>
          <div className="mt-4 space-y-2 border-t border-border-default pt-3 text-[10px] text-content-muted"><p>کلاس آموزشی: {visibleEvents.filter(e=>e.kind==="lesson").length.toLocaleString("fa-IR")}</p><p>تعیین سطح: {visibleEvents.filter(e=>e.kind==="placement").length.toLocaleString("fa-IR")}</p><p>بازه آزاد: {visibleEvents.filter(e=>e.kind==="availability").length.toLocaleString("fa-IR")}</p></div>
        </aside>
      </div>
      <div className="space-y-3 border-t border-border-default pt-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{selectedLabel}</h3><span className="text-xs text-content-muted">{dayCapacityLabel(selectedDate)} · {eventsForDay(selectedDate).length.toLocaleString("fa-IR")} رویداد</span></div>{eventsForDay(selectedDate).length ? <div className="grid gap-2 lg:grid-cols-2">{eventsForDay(selectedDate).map(e => renderEvent(e))}</div> : <p className="rounded-xl border border-dashed border-border-default p-5 text-center text-sm text-content-muted">{emptyText}</p>}</div>
    </> : view === "agenda" ? <div className="space-y-2">{agendaEvents.length ? agendaEvents.map(({ key, event }) => <article key={event.id} className="rounded-xl border border-border-default bg-surface-page p-3"><button type="button" onClick={() => goToDate(key)} className="mb-2 block text-xs font-bold text-content-muted">{new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", dateStyle: "full" }).format(dateFromKey(key))}</button>{renderEvent(event)}</article>) : <p className="rounded-xl border border-dashed border-border-default p-8 text-center text-sm text-content-muted">{emptyText}</p>}</div> : <div className="space-y-2"><p className="text-[11px] text-content-muted sm:hidden">برای مشاهده تمام روزهای هفته، جدول را به طرفین بکشید؛ نمای فهرست در موبایل خواناتر است.</p><div className="overflow-x-auto rounded-xl border border-border-default">
      <div className={`min-w-[760px] ${view === "week" ? "grid grid-cols-[64px_repeat(7,minmax(0,1fr))]" : "grid grid-cols-[64px_minmax(0,1fr)]"}`}>
        <div className="sticky right-0 z-10 border-b border-l border-border-default bg-surface-subtle p-2 text-center text-[10px] font-bold text-content-muted">ساعت</div>
        {rangeKeys.map(key=><button key={key} type="button" onClick={()=>setSelectedDate(key)} className={`border-b border-l border-border-default bg-surface-subtle p-2 text-center text-xs font-bold ${selectedDate===key?"text-elf":"text-content-secondary"}`}>{new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",weekday:"short",day:"numeric",month:"short"}).format(dateFromKey(key))}<span className="mt-1 block text-[9px] font-normal text-content-muted">{dayCapacityLabel(key)}</span>{closuresForDay(key).map(event=><span key={event.id} className="mt-1 block truncate rounded bg-status-danger-bg px-1 py-0.5 text-[9px] text-status-danger">{event.title}</span>)}</button>)}
        {timelineHours.map(hour=><Fragment key={"timeline-row-"+hour}>
          <div key={"hour-"+hour} className="h-20 border-b border-l border-border-default bg-surface-subtle/60 px-2 pt-1 text-center text-[10px] text-content-muted">{jalaliNumber(hour)}:00</div>
          {rangeKeys.map(key=><div key={key+"-"+hour} className="min-w-0 border-b border-l border-border-default p-1">
            {eventsAtHour(key,hour).length ? <div className="space-y-1">{eventsAtHour(key,hour).map(event=><div key={event.id} className="space-y-0.5">{renderEvent(event,true)}<p className="px-1 text-[9px] text-content-muted">{eventDuration(event)}</p></div>)}</div> : <div className="h-full min-h-16"/>}
          </div>)}
        </Fragment>)}
      </div>
    </div></div>}
    {selectedEvent && <section className="rounded-xl border border-elf/25 bg-surface-page p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-bold text-elf">جزئیات رویداد · {eventKindLabel(selectedEvent.kind)}</p><h3 className="mt-1 font-extrabold">{selectedEvent.title}</h3><p className="mt-1 text-sm text-content-secondary">{selectedEvent.subtitle}</p></div><button type="button" onClick={() => setSelectedEventId("")} className="rounded-lg border border-border-default px-3 py-1.5 text-xs">بستن</button></div><div className="mt-3 grid gap-2 text-xs text-content-muted sm:grid-cols-3"><p>تاریخ: {new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", dateStyle: "full" }).format(dateFromKey(selectedEvent.dateKey))}</p><p>ساعت: {selectedEvent.startLabel}{selectedEvent.endLabel ? " تا " + selectedEvent.endLabel : ""}</p><p>وضعیت: {selectedEvent.status}</p>{selectedEvent.teacherName && <p>مدرس: {selectedEvent.teacherName}</p>}{selectedEvent.instrumentName && <p>ساز: {selectedEvent.instrumentName}</p>}{selectedEvent.classroomName && <p>اتاق: {selectedEvent.classroomName}</p>}{conflictReasons.has(selectedEvent.id) && <p className="font-bold text-status-danger sm:col-span-3">⚠ {conflictReasons.get(selectedEvent.id)}</p>}{selectedEvent.detail && <p className="sm:col-span-3">{selectedEvent.detail}</p>}</div>{selectedEvent.kind === "closure" && onRemoveClosure && <button type="button" onClick={() => onRemoveClosure(selectedEvent.id.replace("closure-", ""))} className="mt-3 rounded-lg border border-status-danger/30 px-3 py-2 text-xs font-semibold text-status-danger">لغو تعطیلی روز</button>}{selectedEvent.kind === "lesson" && selectedEvent.status === "برنامه‌ریزی‌شده" && onRescheduleLesson && <button type="button" onClick={() => onRescheduleLesson(selectedEvent.id.replace("lesson-", ""))} className="mt-3 rounded-lg bg-elf px-3 py-2 text-xs font-semibold text-white">تغییر زمان کلاس</button>}{selectedEvent.kind === "lesson" && selectedEvent.status === "برنامه‌ریزی‌شده" && onCancelLesson && <button type="button" onClick={() => onCancelLesson(selectedEvent.id.replace("lesson-", ""))} className="mt-3 mr-2 rounded-lg border border-status-danger/30 px-3 py-2 text-xs font-semibold text-status-danger">لغو کلاس</button>}</section>}
    <div className="flex flex-wrap gap-3 text-[10px] text-content-muted"><span>وضعیت روزها:</span><span>دارای ظرفیت</span><span>تکمیل ظرفیت</span><span>تعطیل/مسدود</span><span>بدون برنامه</span><span>زمان‌گذشته</span></div>
    <div className="flex flex-wrap gap-4 border-t border-border-default pt-3 text-[11px] text-content-muted"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-elf"/>کلاس آموزشی</span><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-sky-600"/>تعیین سطح رایگان</span><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-violet-600"/>مراجعه حضوری</span><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-amber-600"/>بازه آزاد مدرس</span><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-status-danger"/>تعطیلی شعبه</span></div>
  </section>;
}
