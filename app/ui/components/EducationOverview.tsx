"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, CalendarClock, ClipboardCheck, GraduationCap, ListChecks } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

type UpcomingSession = {
  id: string;
  sessionDate: string;
  startTime: string | null;
  endTime: string | null;
  studentName: string;
  teacherName: string;
  instrumentName: string;
};

type EducationOverviewData = {
  pendingEnrollmentRequests: number;
  activeLessonAssignments: number;
  todayScheduledSessions: number;
  attendanceToRecord: number;
  canViewEnrollmentRequests: boolean;
  canViewLessonAssignments: boolean;
  canViewLessonSessions: boolean;
  canViewAttendance: boolean;
  upcomingSessions: UpcomingSession[];
};

function getTehranDateKey() {\n  const parts = new Intl.DateTimeFormat("en-US", {\n    timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit",\n  }).formatToParts(new Date());\n  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));\n  return `${values.year}-${values.month}-${values.day}`;\n}\n\nfunction formatTime(value?: string | null) {
  if (!value) return "ساعت نامشخص";
  return value.slice(0, 5).replace(/\d/g, digit => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

export default function EducationOverview() {
  const [data, setData] = useState<EducationOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch<EducationOverviewData>(`/api/Dashboard/education-overview?date=${getTehranDateKey()}`)
      .then(result => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const cards = [
    data?.canViewEnrollmentRequests && {
      label: "درخواست‌های در انتظار",
      value: data.pendingEnrollmentRequests,
      href: "/dashboard/enrollment-requests",
      icon: ClipboardCheck,
    },
    data?.canViewLessonAssignments && {
      label: "تخصیص‌های فعال",
      value: data.activeLessonAssignments,
      href: "/dashboard/lesson-assignments",
      icon: GraduationCap,
    },
    data?.canViewLessonSessions && {
      label: "جلسات برنامه‌ریزی‌شده امروز",
      value: data.todayScheduledSessions,
      href: "/dashboard/lesson-sessions",
      icon: CalendarClock,
    },
    data?.canViewAttendance && {
      label: "حضور و غیاب ثبت‌نشده امروز",
      value: data.attendanceToRecord,
      href: "/dashboard/lesson-sessions",
      icon: ListChecks,
    },
  ].filter(Boolean) as { label: string; value: number; href: string; icon: typeof Activity }[];

  if (!loading && !error && cards.length === 0) return null;

  return (
    <section dir="rtl" aria-labelledby="education-overview-title" className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-elf" />
          <p className="text-xs font-semibold text-elf">نمای عملیاتی</p>
        </div>
        <h2 id="education-overview-title" className="mt-1.5 text-lg font-extrabold text-content-primary dark:text-white sm:text-xl">
          وضعیت جاری آموزشگاه
        </h2>
        <p className="mt-1 text-xs leading-6 text-content-muted">
          آمار آموزشی شعبه فعال و جلسات پیش‌رو
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl border border-border-default bg-white dark:bg-surface-page" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-border-default bg-white px-4 py-5 text-sm text-content-muted dark:bg-surface-page">
          دریافت نمای عملیاتی ممکن نشد. پس از بررسی اتصال و انتخاب شعبه، صفحه را تازه‌سازی کنید.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {cards.map(({ label, value, href, icon: Icon }) => (
              <Link key={label} href={href} className="group rounded-2xl border border-border-default bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-elf/40 hover:shadow-md dark:bg-surface-page">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold leading-6 text-content-muted">{label}</span>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf"><Icon size={18} /></span>
                </div>
                <p className="mt-3 text-2xl font-extrabold tabular-nums text-content-primary dark:text-white">{value.toLocaleString("fa-IR")}</p>
              </Link>
            ))}
          </div>

          {data?.canViewLessonSessions && (
            <div className="overflow-hidden rounded-2xl border border-border-default bg-white dark:bg-surface-page">
              <div className="flex items-center justify-between gap-3 border-b border-border-default px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                  <CalendarClock size={18} className="text-elf" />
                  <h3 className="text-sm font-bold text-content-primary dark:text-white">جلسات پیش‌رو</h3>
                </div>
                <Link href="/dashboard/lesson-sessions" className="text-xs font-semibold text-elf hover:underline">مشاهده همه</Link>
              </div>
              {data.upcomingSessions.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-content-muted">جلسه برنامه‌ریزی‌شده‌ای برای امروز و روزهای آینده وجود ندارد.</p>
              ) : (
                <div className="divide-y divide-border-default">
                  {data.upcomingSessions.map(session => (
                    <Link key={session.id} href="/dashboard/lesson-sessions" className="flex flex-col gap-2 px-4 py-3 transition hover:bg-surface-muted/50 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-content-primary dark:text-white">{session.instrumentName}</p>
                        <p className="mt-1 text-xs text-content-muted">{session.studentName} · مدرس: {session.teacherName}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3 text-xs font-medium text-content-secondary dark:text-content-muted">
                        <span>{ShamsiDateOnly(session.sessionDate)}</span>
                        <span>{formatTime(session.startTime)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
