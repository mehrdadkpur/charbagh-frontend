"use client";

import { useMemo } from "react";
import { AlertCircle, CheckCircle2, Clock3, TrendingDown, TrendingUp } from "lucide-react";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

type InsightSession = {
  sessionDate: string;
  attendance: { status: number } | null;
  evaluation: { score: number | null } | null;
  practices: { dueDate: string | null; submissionStatus: number }[];
};

type Insight = {
  title: string;
  detail: string;
  tone: "warning" | "positive" | "neutral";
  icon: "alert" | "up" | "down" | "clock" | "check";
};

function localDateKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function InsightCard({ insight }: { insight: Insight }) {
  const styles = {
    warning: "border-status-warning/30 bg-status-warning-bg text-status-warning",
    positive: "border-status-success/30 bg-status-success-bg text-status-success",
    neutral: "border-border-default bg-surface-subtle text-content-secondary",
  };
  const Icon = insight.icon === "up" ? TrendingUp
    : insight.icon === "down" ? TrendingDown
    : insight.icon === "clock" ? Clock3
    : insight.icon === "check" ? CheckCircle2 : AlertCircle;

  return (
    <article className={`rounded-xl border p-4 ${styles[insight.tone]}`}>
      <div className="flex items-center gap-2">
        <Icon size={17} />
        <h3 className="text-sm font-bold">{insight.title}</h3>
      </div>
      <p className="mt-2 text-xs leading-6">{insight.detail}</p>
    </article>
  );
}

export default function StudentProgressInsights({ sessions }: { sessions: InsightSession[] }) {
  const insights = useMemo(() => {
    const ordered = [...sessions].sort((a, b) =>
      new Date(a.sessionDate).getTime() - new Date(b.sessionDate).getTime()
    );
    const result: Insight[] = [];

    const scores = ordered
      .filter(x => x.evaluation?.score !== null && x.evaluation?.score !== undefined)
      .map(x => x.evaluation!.score!);

    if (scores.length >= 6) {
      const previous = average(scores.slice(-6, -3));
      const recent = average(scores.slice(-3));
      const delta = recent - previous;
      const deltaText = `${Math.abs(delta).toLocaleString("fa-IR", { maximumFractionDigits: 1 })} نمره`;
      if (delta >= 5) {
        result.push({
          title: "روند نمره‌ها صعودی است",
          detail: `میانگین سه ارزیابی اخیر ${recent.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} است؛ ${deltaText} بیشتر از سه ارزیابی پیش از آن.`,
          tone: "positive", icon: "up",
        });
      } else if (delta <= -5) {
        result.push({
          title: "نیاز به توجه به روند نمره‌ها",
          detail: `میانگین سه ارزیابی اخیر ${recent.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} است؛ ${deltaText} کمتر از سه ارزیابی پیش از آن. بهتر است بازخوردهای مدرس مرور شوند.`,
          tone: "warning", icon: "down",
        });
      } else {
        result.push({
          title: "روند نمره‌ها نسبتاً باثبات است",
          detail: `میانگین سه ارزیابی اخیر ${recent.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} و اختلاف آن با دوره قبل کمتر از ۵ نمره است.`,
          tone: "neutral", icon: "check",
        });
      }
    } else {
      result.push({
        title: "داده کافی برای تحلیل روند نمره‌ها نیست",
        detail: `برای مقایسه دو دوره سه‌جلسه‌ای، حداقل ۶ ارزیابی نمره‌دار لازم است؛ تاکنون ${scores.length.toLocaleString("fa-IR")} ارزیابی نمره‌دار ثبت شده است.`,
        tone: "neutral", icon: "clock",
      });
    }

    const attendance = ordered.filter(x => x.attendance !== null).slice(-5);
    if (attendance.length) {
      const absences = attendance.filter(x => x.attendance?.status === 2).length;
      if (attendance.length >= 3 && absences >= 2) {
        result.push({
          title: "غیبت‌های اخیر نیازمند پیگیری است",
          detail: `در ${attendance.length.toLocaleString("fa-IR")} رکورد اخیر حضور و غیاب، ${absences.toLocaleString("fa-IR")} غیبت ثبت شده است.`,
          tone: "warning", icon: "alert",
        });
      } else {
        result.push({
          title: "وضعیت حضور و غیاب",
          detail: `در ${attendance.length.toLocaleString("fa-IR")} رکورد اخیر، ${absences.toLocaleString("fa-IR")} غیبت ثبت شده است.`,
          tone: "positive", icon: "check",
        });
      }
    } else {
      result.push({
        title: "هنوز رکورد حضور و غیاب وجود ندارد",
        detail: "پس از ثبت حضور و غیاب جلسات، وضعیت حضور هنرجو در این بخش تحلیل می‌شود.",
        tone: "neutral", icon: "clock",
      });
    }

    const today = localDateKey();
    const practices = ordered.flatMap(x => x.practices);
    const overdue = practices.filter(x =>
      (x.submissionStatus === 1 || x.submissionStatus === 3) &&
      x.dueDate !== null && x.dueDate.slice(0, 10) < today
    );
    if (overdue.length) {
      result.push({
        title: "تمرین‌های دارای مهلت گذشته",
        detail: `${overdue.length.toLocaleString("fa-IR")} تمرین هنوز ارسال نشده یا پس از بازبینی نیازمند اصلاح است و مهلت آن گذشته است.`,
        tone: "warning", icon: "alert",
      });
    }

    const revisions = practices.filter(x => x.submissionStatus === 3).length;
    if (revisions > 0) {
      result.push({
        title: "تمرین‌های نیازمند اصلاح",
        detail: `${revisions.toLocaleString("fa-IR")} تمرین با وضعیت «نیازمند اصلاح» وجود دارد که باید توسط هنرجو پیگیری شود.`,
        tone: "warning", icon: "alert",
      });
    }

    const pending = practices.filter(x => x.submissionStatus === 2).length;
    if (pending > 0) {
      result.push({
        title: "تمرین‌های در انتظار بررسی مدرس",
        detail: `${pending.toLocaleString("fa-IR")} تمرین ارسال شده و هنوز نتیجه بازبینی آن ثبت نشده است.`,
        tone: "neutral", icon: "clock",
      });
    }

    if (result.every(x => x.tone !== "warning")) {
      result.push({
        title: "مورد فوری برای پیگیری شناسایی نشد",
        detail: "بر اساس داده‌های فعلی این تخصیص، شاخصی که از آستانه‌های هشدار عبور کند پیدا نشد.",
        tone: "positive", icon: "check",
      });
    }

    return result;
  }, [sessions]);

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-xl font-extrabold text-content-primary">نکات قابل پیگیری</h2>
        <p className="mt-1 text-sm text-content-muted">این جمع‌بندی با قواعد شفاف و بر اساس داده‌های ثبت‌شده همین تخصیص ساخته شده است؛ جایگزین قضاوت آموزشی مدرس نیست.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {insights.map((insight, index) => <InsightCard key={index} insight={insight} />)}
      </div>
    </section>
  );
}
