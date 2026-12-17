"use client";

import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

const ApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-surface-subtle" />,
});

type ChartSession = {
  id: string;
  sessionDate: string;
  status: number;
  attendance: { status: number } | null;
  evaluation: { score: number | null } | null;
  practices: { submissionStatus: number }[];
};

function Panel({ title, description, children }: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <article className="min-w-0 rounded-2xl border border-border-default bg-surface-raised p-4 sm:p-5">
      <h3 className="font-bold text-content-primary">{title}</h3>
      <p className="mt-1 text-xs leading-6 text-content-muted">{description}</p>
      <div className="mt-3 min-w-0">{children}</div>
    </article>
  );
}

export default function StudentProgressCharts({ sessions }: { sessions: ChartSession[] }) {
  const chronological = [...sessions].sort((a, b) =>
    new Date(a.sessionDate).getTime() - new Date(b.sessionDate).getTime()
  );

  const scoreSessions = chronological.filter(
    session => session.evaluation?.score !== null && session.evaluation?.score !== undefined
  );
  const scoreOptions: ApexOptions = {
    chart: { type: "line", toolbar: { show: false }, zoom: { enabled: false }, fontFamily: "inherit" },
    stroke: { curve: "smooth", width: 3 },
    markers: { size: 5, hover: { size: 7 } },
    dataLabels: { enabled: false },
    xaxis: {
      categories: scoreSessions.map((session, index) =>
        `${ShamsiDateOnly(session.sessionDate)} · ${(index + 1).toLocaleString("fa-IR")}`
      ),
      labels: { rotate: -35, trim: true, style: { fontFamily: "inherit" } },
      title: { text: "جلسات ارزیابی‌شده" },
    },
    yaxis: { min: 0, max: 100, tickAmount: 5, title: { text: "نمره از ۱۰۰" } },
    tooltip: { y: { formatter: value => `${value.toLocaleString("fa-IR")} از ۱۰۰` } },
    grid: { borderColor: "rgba(148, 163, 184, 0.18)" },
    noData: { text: "هنوز نمره‌ای ثبت نشده است." },
  };

  const attendanceLabels = ["حاضر", "غایب", "با تأخیر", "موجه"];
  const attendanceCounts = [
    chronological.filter(x => x.attendance?.status === 1).length,
    chronological.filter(x => x.attendance?.status === 2).length,
    chronological.filter(x => x.attendance?.status === 3).length,
    chronological.filter(x => x.attendance?.status === 4).length,
  ];
  const attendanceTotal = attendanceCounts.reduce((sum, value) => sum + value, 0);
  const donutOptions = (labels: string[]): ApexOptions => ({
    chart: { type: "donut", fontFamily: "inherit" },
    labels,
    legend: { position: "bottom", fontFamily: "inherit" },
    dataLabels: { enabled: true, formatter: value => `${Math.round(Number(value))}٪` },
    plotOptions: { pie: { donut: { size: "62%" } } },
    stroke: { width: 2 },
    noData: { text: "داده‌ای برای نمایش وجود ندارد." },
    responsive: [{ breakpoint: 640, options: { legend: { position: "bottom" } } }],
  });

  const practiceLabels = ["ارسال نشده", "در انتظار بررسی", "نیازمند اصلاح", "تأیید شده"];
  const practiceCounts = [1, 2, 3, 4].map(status =>
    chronological.reduce((sum, session) =>
      sum + session.practices.filter(practice => practice.submissionStatus === status).length, 0
    )
  );
  const practiceTotal = practiceCounts.reduce((sum, value) => sum + value, 0);

  const completedSessions = chronological.filter(session => session.status === 2);
  const cumulativeOptions: ApexOptions = {
    chart: { type: "area", toolbar: { show: false }, zoom: { enabled: false }, fontFamily: "inherit" },
    stroke: { curve: "stepline", width: 3 },
    fill: { type: "gradient", gradient: { opacityFrom: 0.28, opacityTo: 0.03 } },
    dataLabels: { enabled: false },
    xaxis: {
      categories: completedSessions.map(session => ShamsiDateOnly(session.sessionDate)),
      labels: { rotate: -35, style: { fontFamily: "inherit" } },
    },
    yaxis: { min: 1, forceNiceScale: true, title: { text: "تعداد جلسات برگزارشده" } },
    tooltip: { y: { formatter: value => value.toLocaleString("fa-IR") } },
    grid: { borderColor: "rgba(148, 163, 184, 0.18)" },
  };

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-content-primary">روند پیشرفت در طول زمان</h2>
        <p className="mt-1 text-sm text-content-muted">نمودارها فقط از ارزیابی‌ها، حضور و غیاب و تمرین‌های ثبت‌شده همین تخصیص ساخته می‌شوند.</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="روند نمره‌های ارزیابی" description="هر نقطه، نمره ثبت‌شده مدرس برای یک جلسه است؛ جلسات بدون نمره نمایش داده نمی‌شوند.">
          {scoreSessions.length ? (
            <ApexChart type="line" height={280} options={scoreOptions}
              series={[{ name: "نمره", data: scoreSessions.map(x => x.evaluation!.score!) }]} />
          ) : <p className="py-12 text-center text-sm text-content-muted">هنوز نمره‌ای ثبت نشده است.</p>}
        </Panel>

        <Panel title="روند تجمعی جلسات برگزارشده" description="با هر جلسه‌ای که وضعیت آن «برگزارشده» ثبت شده، شمار جلسات تکمیل‌شده افزایش می‌یابد.">
          {completedSessions.length ? (
            <ApexChart type="area" height={280} options={cumulativeOptions}
              series={[{ name: "جلسات برگزارشده", data: completedSessions.map((_, index) => index + 1) }]} />
          ) : <p className="py-12 text-center text-sm text-content-muted">هنوز جلسه‌ای به‌عنوان برگزارشده ثبت نشده است.</p>}
        </Panel>

        <Panel title="توزیع وضعیت حضور و غیاب" description={`از ${attendanceTotal.toLocaleString("fa-IR")} جلسه دارای رکورد حضور و غیاب.`}>
          {attendanceTotal ? <ApexChart type="donut" height={280} options={donutOptions(attendanceLabels)} series={attendanceCounts} />
            : <p className="py-12 text-center text-sm text-content-muted">هنوز حضور و غیابی ثبت نشده است.</p>}
        </Panel>

        <Panel title="وضعیت تمرین‌ها" description={`از ${practiceTotal.toLocaleString("fa-IR")} تمرین واگذارشده در این تخصیص.`}>
          {practiceTotal ? <ApexChart type="donut" height={280} options={donutOptions(practiceLabels)} series={practiceCounts} />
            : <p className="py-12 text-center text-sm text-content-muted">هنوز تمرینی ثبت نشده است.</p>}
        </Panel>
      </div>
    </section>
  );
}
