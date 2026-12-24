"use client";

import { Check, Circle, Clock3, FileText, GraduationCap, Music2, Sparkles, CalendarClock, ClipboardCheck } from "lucide-react";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

type JourneyRequest = {
  id: string;
  instrumentName: string;
  status: number;
  createdAt: string;
  teacherName?: string | null;
  visitStartAtUtc?: string | null;
  visitEndAtUtc?: string | null;
  visitClassroomName?: string | null;
  intakeCompletedAt?: string | null;
  studentCode?: string | null;
  lessonAssignmentId?: string | null;
  placementSession?: { id: string; startAtUtc: string; endAtUtc: string; status: number; assessedLevel?: number | null; classroomName: string; teacherName: string; reviewNotes?: string | null } | null;
};

type Props = {
  requests: JourneyRequest[];
  hasAssignment: boolean;
};

type StepState = "done" | "current" | "upcoming" | "attention";

function StepIcon({ state, icon: Icon }: { state: StepState; icon: typeof Check }) {
  if (state === "done") {
    return <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"><Check size={19} strokeWidth={2.8}/></span>;
  }
  if (state === "current") {
    return <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-elf text-white shadow-md shadow-elf/20 ring-4 ring-elf/10"><Icon size={18}/></span>;
  }
  if (state === "attention") {
    return <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20"><Icon size={18}/></span>;
  }
  return <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-border-default bg-surface-subtle text-content-muted"><Circle size={16}/></span>;
}

export default function EnrollmentJourney({ requests, hasAssignment }: Props) {
  const latest = [...requests].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  if (!latest) {
    return (
      <section className="relative overflow-hidden rounded-[1.75rem] border border-border-default bg-surface-raised p-5 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -left-12 -top-16 size-48 rounded-full bg-elf/5 blur-3xl"/>
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-elf/10 px-3 py-1.5 text-xs font-bold text-elf"><Sparkles size={14}/> مسیر یادگیری شما</span>
            <h2 className="mt-3 text-xl font-extrabold text-content-primary sm:text-2xl">اولین قدم برای شروع موسیقی</h2>
            <p className="mt-2 text-sm leading-7 text-content-secondary">ساز مورد علاقه‌تان را انتخاب کنید تا مسیر پذیرش، جلسه تعیین سطح رایگان و شروع کلاس‌ها را قدم‌به‌قدم در همین بخش دنبال کنید.</p>
          </div>
          <a href="/instruments" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-elf px-5 py-3 text-sm font-bold text-white shadow-lg shadow-elf/15 transition hover:-translate-y-0.5 hover:shadow-xl">انتخاب ساز <Music2 size={17}/></a>
        </div>
      </section>
    );
  }

  const status = latest.status;
  const rejected = status === 4;
  const needsRevision = status === 5;
  const approved = status === 3 || status === 6;
  const placement = latest.placementSession ?? null;
  const scheduled = Boolean(placement && placement.status !== 5 && placement.status !== 6);
  const intakeDone = Boolean(latest.intakeCompletedAt);
  const assignmentDone = hasAssignment || Boolean(latest.lessonAssignmentId) || status === 6;

  const reviewDone = approved || (placement?.status === 3) || intakeDone;
  const reviewCurrent = !reviewDone && (status === 1 || status === 2 || needsRevision);
  const reviewState: StepState = rejected || needsRevision ? "attention" : reviewDone ? "done" : reviewCurrent ? "current" : "upcoming";
  const appointmentState: StepState = placement?.status === 3 ? "done" : scheduled ? (placement?.status === 4 ? "attention" : "current") : "upcoming";
  const intakeState: StepState = intakeDone ? "done" : placement?.status === 3 ? "current" : "upcoming";
  const assignmentState: StepState = assignmentDone ? "done" : intakeDone ? "current" : "upcoming";

  const steps: { title: string; detail: string; state: StepState; icon: typeof Check; meta?: string }[] = [
    { title: "ساخت حساب کاربری", detail: "حساب چهارباغ شما ایجاد شده و آماده پیگیری مسیر آموزشی است.", state: "done", icon: Check },
    { title: "ثبت درخواست ساز", detail: `درخواست یادگیری ${latest.instrumentName} ثبت شده است.`, state: "done", icon: Music2, meta: `ثبت درخواست: ${ShamsiDateOnly(latest.createdAt)}` },
    { title: "بررسی توسط مسئول آموزش", detail: rejected ? "این درخواست تأیید نشده است. برای راهنمایی با آموزشگاه در ارتباط باشید." : needsRevision ? "برای ادامه مسیر، اطلاعات یا توضیحات درخواست باید تکمیل شود." : approved ? "درخواست شما بررسی و تأیید شده است." : status === 2 ? "مسئول آموزش در حال بررسی درخواست شماست." : "درخواست شما در صف بررسی مسئول آموزش قرار دارد.", state: reviewState, icon: ClipboardCheck },
    { title: "جلسه تعیین سطح رایگان", detail: placement?.status === 3 ? "مدرس ارزیابی را ثبت کرده و مسئول آموزش نتیجه را تأیید کرده است." : placement?.status === 2 ? "جلسه برگزار شده و ارزیابی مدرس در انتظار تأیید مسئول آموزش است." : placement?.status === 4 ? "نتیجه ارزیابی نیازمند اصلاح است؛ آموزشگاه زمان‌بندی مجدد را انجام می‌دهد." : scheduled ? "جلسه رایگان شما برنامه‌ریزی شده است." : "مسئول آموزش پس از هماهنگی با مدرس، زمان جلسه را در اینجا اعلام می‌کند.", state: appointmentState, icon: CalendarClock, meta: placement ? `${ShamsiDateOnly(placement.startAtUtc)} · ${placement.classroomName}` : undefined },
    { title: "تکمیل پرونده هنرجویی", detail: intakeDone ? "اطلاعات تکمیلی پرونده ثبت شده است." : "پس از تعیین سطح و تأیید نهایی، اطلاعات تکمیلی شما ثبت خواهد شد.", state: intakeState, icon: FileText, meta: latest.studentCode ? `شماره هنرجویی: ${latest.studentCode}` : undefined },
    { title: "شروع مسیر آموزشی", detail: assignmentDone ? `تخصیص آموزشی شما ثبت شده است${latest.teacherName ? ` · مدرس: ${latest.teacherName}` : ""}.` : "پس از تکمیل پرونده، تخصیص مدرس و برنامه کلاس‌ها انجام می‌شود.", state: assignmentState, icon: GraduationCap },
  ];

  const doneCount = steps.filter(x => x.state === "done").length;
  const progress = Math.round(doneCount / steps.length * 100);
  const currentStep = steps.find(x => x.state === "current" || x.state === "attention");

  return (
    <section className="relative isolate overflow-hidden rounded-[1.75rem] border border-border-default bg-surface-raised shadow-sm">
      <div className="pointer-events-none absolute -left-20 -top-24 -z-10 size-64 rounded-full bg-elf/10 blur-3xl"/>
      <div className="pointer-events-none absolute -bottom-28 right-1/3 -z-10 size-56 rounded-full bg-sky-500/5 blur-3xl"/>
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-elf/10 px-3 py-1.5 text-xs font-bold text-elf"><Sparkles size={14}/> سفر آموزشی من</span>
            <h2 className="mt-3 text-xl font-extrabold tracking-tight text-content-primary sm:text-2xl">قدم‌به‌قدم تا اولین کلاس</h2>
            <p className="mt-1.5 text-sm text-content-secondary">مسیر پذیرش شما برای ساز <strong className="text-content-primary">{latest.instrumentName}</strong></p>
          </div>
          <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${rejected ? "bg-rose-500/10 text-rose-600" : needsRevision ? "bg-amber-500/10 text-amber-700" : assignmentDone ? "bg-emerald-500/10 text-emerald-600" : "bg-elf/10 text-elf"}`}>{rejected ? "نیازمند پیگیری" : needsRevision ? "نیازمند تکمیل" : assignmentDone ? "پذیرش تکمیل شد" : "در جریان پذیرش"}</span>
        </div>

        <div className="mt-6 rounded-2xl border border-border-default bg-surface-subtle/70 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-sm font-bold text-content-primary">پیشرفت مسیر پذیرش</p><p className="mt-1 text-xs text-content-muted">{doneCount.toLocaleString("fa-IR")} از {steps.length.toLocaleString("fa-IR")} مرحله تکمیل‌شده</p></div>
            <strong className="text-2xl font-black tabular-nums text-elf">{progress.toLocaleString("fa-IR")}٪</strong>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-border-default"><div className="h-full rounded-full bg-gradient-to-l from-elf to-emerald-400 transition-all duration-700" style={{width:`${progress}%`}}/></div>
          {currentStep && <p className="mt-3 flex items-center gap-2 text-xs text-content-secondary"><span className="size-1.5 rounded-full bg-elf"/><span>قدم بعدی: <strong className="text-content-primary">{currentStep.title}</strong></span></p>}
        </div>

        <ol className="mt-7 space-y-0">
          {steps.map((step,index) => (
            <li key={step.title} className="relative flex gap-3 pb-6 last:pb-0 sm:gap-4">
              {index !== steps.length - 1 && <span className={`absolute right-[19px] top-11 h-[calc(100%-1.25rem)] w-px ${step.state === "done" ? "bg-emerald-500/50" : "bg-border-default"}`}/>}
              <StepIcon state={step.state} icon={step.icon}/>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={`text-sm font-extrabold ${step.state === "upcoming" ? "text-content-secondary" : "text-content-primary"}`}>{step.title}</h3>
                  {step.state === "done" && <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600">تکمیل‌شده</span>}
                  {step.state === "current" && <span className="rounded-full bg-elf/10 px-2 py-0.5 text-[10px] font-bold text-elf">مرحله فعلی</span>}
                  {step.state === "attention" && <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-700">نیازمند پیگیری</span>}
                </div>
                <p className="mt-1 text-xs leading-6 text-content-secondary">{step.detail}</p>
                {step.meta && <p className="mt-1.5 inline-flex items-center rounded-lg bg-surface-subtle px-2.5 py-1 text-[11px] font-semibold text-content-primary">{step.meta}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-default bg-surface-subtle/60 px-5 py-4 sm:px-7">
        <p className="text-xs leading-6 text-content-muted">هر مرحله پس از ثبت و تأیید در سامانه به‌روزرسانی می‌شود.</p>
        <a href="/profile/requests" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-default bg-surface-raised px-3.5 text-xs font-bold text-content-primary transition hover:border-elf/40 hover:text-elf">جزئیات درخواست <span aria-hidden="true">←</span></a>
      </div>
    </section>
  );
}
