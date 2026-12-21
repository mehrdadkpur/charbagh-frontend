"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/apiFetch";
import { CalendarDays, ClipboardCheck, GraduationCap } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type PendingAssignment = { id: string; studentName: string; instrumentName: string; createdAt: string };
type Slot = { id: string; startAtUtc: string; endAtUtc: string; isBooked: boolean; name: string };
type Assignment = { id: string; studentId: string };
type Session = { id: string; status: number };
type Practice = { id: string; submissionStatus: number };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function SummaryCard({ title, value, detail, href, icon: Icon }: { title: string; value: number; detail: string; href: string; icon: LucideIcon }) {
  return <Link href={href} className="rounded-2xl border border-border-default bg-surface-raised p-5 transition hover:-translate-y-0.5 hover:border-elf/30 hover:shadow-md">
    <div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold text-content-secondary">{title}</span><span className="flex size-10 items-center justify-center rounded-xl bg-elf/10 text-elf"><Icon size={20}/></span></div>
    <p className="mt-4 text-3xl font-extrabold tabular-nums text-content-primary">{value.toLocaleString("fa-IR")}</p>
    <p className="mt-2 text-xs text-content-muted">{detail}</p>
  </Link>;
}

export default function TeacherDashboardContent() {
  const [pending, setPending] = useState<PendingAssignment[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [practices, setPractices] = useState<Practice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [pendingAssignments, availability, mine, teacherSessions, teacherPractices] = await Promise.all([
        apiFetch<PendingAssignment[]>("/api/LessonAssignments/teacher-pending"),
        apiFetch<Slot[]>("/api/TeacherAvailability/mine"),
        apiFetch<Assignment[]>("/api/LessonAssignments/teacher-mine"),
        apiFetch<Session[]>("/api/LessonSessions/teacher-mine"),
        apiFetch<Practice[]>("/api/PracticeAssignments/teacher-mine"),
      ]);
      setPending(pendingAssignments);
      setSlots(availability);
      setAssignments(mine);
      setSessions(teacherSessions);
      setPractices(teacherPractices);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "دریافت اطلاعات پنل مدرس ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  return <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-7 sm:px-6">
    <header><p className="text-sm font-semibold text-elf">فضای اختصاصی تدریس</p><h2 className="mt-2 text-2xl font-extrabold text-content-primary sm:text-3xl">سلام، به پنل مدرس خوش آمدید</h2><p className="mt-2 max-w-3xl text-sm leading-7 text-content-muted">تخصیص‌های جدید و زمان‌های آزاد خود را از اینجا مدیریت کنید. اطلاعات این فضا بر اساس نقش مدرس و شعبه فعال نمایش داده می‌شود.</p></header>
    {error && <div role="alert" className="rounded-xl border border-status-danger/30 bg-status-danger-bg p-4 text-sm text-status-danger">{error}</div>}
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <SummaryCard title="تخصیص‌های در انتظار تأیید" value={loading ? 0 : pending.length} detail="برای بررسی و پذیرش تخصیص‌های جدید" href="/teacher/assignments" icon={ClipboardCheck}/>
      <SummaryCard title="هنرجویان من" value={loading ? 0 : new Set(assignments.map(x => x.studentId)).size} detail="هنرجویان دارای تخصیص به شما" href="/teacher/students" icon={GraduationCap}/>
      <SummaryCard title="جلسات آموزشی" value={loading ? 0 : sessions.length} detail="جلسات تخصیص‌های شما" href="/teacher/sessions" icon={CalendarDays}/>
      <SummaryCard title="تمرین‌های هنرجویان" value={loading ? 0 : practices.filter(x => x.submissionStatus === 2).length} detail="تمرین‌های ارسال‌شده در انتظار بررسی" href="/teacher/practices" icon={ClipboardCheck}/>
      <SummaryCard title="بازه‌های زمانی ثبت‌شده" value={loading ? 0 : slots.length} detail="زمان‌های آزاد و رزروشده شما" href="/teacher/availability" icon={CalendarDays}/>
      <SummaryCard title="ارزیابی‌ها" value={loading ? 0 : sessions.filter(x => x.status === 2).length} detail="جلسات تکمیل‌شده قابل ارزیابی" href="/teacher/evaluations" icon={GraduationCap}/>
    </section>
    <section className="rounded-2xl border border-border-default bg-surface-raised p-5">
      <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-elf/10 text-elf"><GraduationCap size={20}/></span><div><h3 className="font-bold text-content-primary">شروع کار با پنل مدرس</h3><p className="mt-1 text-xs text-content-muted">برای ادامه کار، یکی از بخش‌های زیر را باز کنید.</p></div></div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/teacher/assignments" className="rounded-xl bg-elf px-4 py-3 text-sm font-bold text-white">بررسی تخصیص‌های جدید</Link>
        <Link href="/teacher/availability" className="rounded-xl border border-border-default px-4 py-3 text-sm font-semibold text-content-secondary hover:bg-surface-subtle">مدیریت زمان‌های آزاد</Link>
      </div>
    </section>
    {!loading && pending.length > 0 && <section className="space-y-3"><h3 className="font-bold text-content-primary">آخرین تخصیص‌های منتظر بررسی</h3>{pending.slice(0, 4).map(item => <article key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-default bg-surface-raised p-4"><div><p className="font-semibold text-content-primary">{item.studentName}</p><p className="mt-1 text-xs text-content-muted">{item.instrumentName}</p></div><Link href="/teacher/assignments" className="text-sm font-bold text-elf">بررسی</Link></article>)}</section>}
    {!loading && slots.filter(slot => !slot.isBooked).length > 0 && <section className="space-y-3"><div className="flex items-center justify-between"><h3 className="font-bold text-content-primary">زمان‌های آزاد آینده</h3><Link href="/teacher/availability" className="text-xs font-bold text-elf">مشاهده همه</Link></div>{slots.filter(slot => !slot.isBooked).slice(0, 3).map(slot => <article key={slot.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-default bg-surface-raised p-4"><p className="text-sm font-semibold text-content-primary">{formatDate(slot.startAtUtc)}</p><span className="text-xs text-content-muted">{slot.name}</span></article>)}</section>}
  </main>;
}
