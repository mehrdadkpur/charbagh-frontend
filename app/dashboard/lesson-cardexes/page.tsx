"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, BookOpen, CheckCircle2, Clock3, FileSearch, RefreshCw, RotateCcw, Search, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateOnly, ShamsiDateTime } from "@/lib/shamsiDate";
import { extractPermissions, hasPermission, toPermissionKeys, type PermissionResponse } from "@/lib/dashboardPermissions";

type Row = Record<string, unknown>;
type CardexRow = {
  id: string;
  lessonSessionId: string;
  status: number;
  completedAtUtc?: string | null;
  sessionFee?: number | null;
  studentId: string;
  studentName: string;
  studentCode?: string | null;
  teacherName: string;
  instrumentName: string;
  sessionDate: string;
  startTime?: string | null;
  endTime?: string | null;
  sessionStatus: number;
  invoiceStatus?: number | null;
  invoiceTotal?: number | null;
};
type CardexDetail = Row & {
  invoiceId?: string | null;
  audits?: Row[];
  scheduled?: Row;
  actual?: Row;
  evaluation?: Row | null;
  lessonContents?: Row[];
  invoice?: Row | null;
};
const asArray = (v: unknown): Row[] => Array.isArray(v) ? v as Row[] : [];
const money = (v: unknown) => v == null ? "—" : new Intl.NumberFormat("fa-IR").format(Number(v)) + " تومان";
const cardexStatus = (v: number) => v === 1 ? "باز" : v === 2 ? "تکمیل‌شده" : String(v);
const sessionStatus = (v: number) => ({1:"برنامه‌ریزی‌شده",2:"برگزارشده",3:"لغوشده",4:"غیبت هنرجو",5:"غیبت مدرس"}[v] ?? String(v));
const invoiceStatus = (v: unknown) => ({1:"پیش‌نویس",2:"پرداخت‌نشده",3:"پرداخت ناقص",4:"تسویه‌شده",5:"لغوشده"}[Number(v)] ?? "بدون فاکتور");
const auditAction = (v: unknown) => ({Completed:"تکمیل کارتکس",Reopened:"بازگشایی کارتکس",LessonEnded:"پایان جلسه",Rescheduled:"تغییر زمان جلسه",Cancelled:"لغو جلسه"}[String(v)] ?? String(v ?? "رویداد"));

export default function LessonCardexManagementPage() {
  const [items, setItems] = useState<CardexRow[]>([]);
  const [detail, setDetail] = useState<CardexDetail | null>(null);
  const [selected, setSelected] = useState<CardexRow | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [permissions, setPermissions] = useState<Set<string>>(new Set());
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const canReopen = hasPermission(permissions, "LessonCardexes", ["Approve"]);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ limit: "150" });
      if (search.trim()) params.set("search", search.trim());
      if (status !== "all") params.set("status", status);
      const result = await apiFetch<CardexRow[]>(`/api/LessonCardexes?${params.toString()}`);
      setItems(Array.isArray(result) ? result : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت فهرست کارتکس‌ها ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    void load();
    apiFetch<PermissionResponse>("/api/Permissions/current")
      .then(result => setPermissions(toPermissionKeys(extractPermissions(result))))
      .catch(() => setPermissions(new Set()));
  }, [load]);

  const openDetail = async (item: CardexRow) => {
    setSelected(item);
    setDetail(null);
    setReason("");
    setError("");
    try {
      const result = await apiFetch<CardexDetail>(`/api/LessonCardexes/session/${item.lessonSessionId}`);
      setDetail(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت جزئیات کارتکس ناموفق بود.");
    }
  };

  const reopen = async () => {
    if (!selected || !reason.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      await apiFetch(`/api/LessonCardexes/${selected.id}/reopen`, {
        method: "POST",
        body: JSON.stringify({ reason: reason.trim() }),
      });
      setReason("");
      await load();
      await openDetail({ ...selected, status: 1 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "بازگشایی کارتکس انجام نشد.");
    } finally {
      setBusy(false);
    }
  };

  const counts = useMemo(() => ({
    total: items.length,
    open: items.filter(x => x.status === 1).length,
    completed: items.filter(x => x.status === 2).length,
  }), [items]);

  return <main dir="rtl" className="mx-auto w-full max-w-[1500px] space-y-6 px-3 py-6 sm:px-5 lg:px-8">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-sm text-content-muted">مدیریت آموزش / پرونده‌های آموزشی</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-content-primary"><BookOpen size={25}/>مدیریت کارتکس جلسات</h1>
        <p className="mt-2 text-sm text-content-muted">مشاهده وضعیت کارتکس‌ها، اطلاعات مالی و سوابق اصلاح و بازگشایی</p>
      </div>
      <button onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm font-semibold text-content-primary disabled:opacity-50"><RefreshCw size={16}/>بروزرسانی</button>
    </header>

    {error && <div role="alert" className="flex items-center gap-2 rounded-xl bg-status-danger-bg p-3 text-sm text-status-danger"><AlertCircle size={17}/>{error}</div>}

    <section className="grid gap-3 sm:grid-cols-3">
      <Stat icon={<FileSearch size={19}/>} label="کارتکس‌های نمایش‌داده‌شده" value={counts.total}/>
      <Stat icon={<Clock3 size={19}/>} label="کارتکس‌های باز" value={counts.open}/>
      <Stat icon={<CheckCircle2 size={19}/>} label="کارتکس‌های تکمیل‌شده" value={counts.completed}/>
    </section>

    <section className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-[1fr_220px]">
        <label className="relative block">
          <Search size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted"/>
          <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => {if(e.key==="Enter") void load();}} placeholder="جست‌وجو بر اساس هنرجو، کد هنرجویی، مدرس یا ساز" className="h-11 w-full rounded-xl border border-border-default bg-surface-muted pr-10 pl-3 text-sm text-content-primary outline-none focus:border-elf"/>
        </label>
        <select value={status} onChange={e => setStatus(e.target.value)} className="h-11 rounded-xl border border-border-default bg-surface-muted px-3 text-sm text-content-primary">
          <option value="all">همه وضعیت‌ها</option><option value="1">فقط باز</option><option value="2">فقط تکمیل‌شده</option>
        </select>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[850px] text-right text-sm">
          <thead><tr className="border-b border-border-default text-xs text-content-muted"><th className="px-3 py-3">هنرجو / کد</th><th className="px-3 py-3">مدرس</th><th className="px-3 py-3">ساز</th><th className="px-3 py-3">تاریخ جلسه</th><th className="px-3 py-3">وضعیت جلسه</th><th className="px-3 py-3">کارتکس</th><th className="px-3 py-3">فاکتور</th><th className="px-3 py-3">عملیات</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={8} className="px-3 py-10 text-center text-content-muted">در حال دریافت اطلاعات...</td></tr> :
             items.length === 0 ? <tr><td colSpan={8} className="px-3 py-10 text-center text-content-muted">کارتکسی با این مشخصات پیدا نشد.</td></tr> :
             items.map(item => <tr key={item.id} className="border-b border-border-default/70 last:border-0 hover:bg-surface-subtle">
               <td className="px-3 py-3"><p className="font-semibold text-content-primary">{item.studentName}</p><p className="mt-1 text-xs text-content-muted">{item.studentCode || "بدون کد"}</p></td>
               <td className="px-3 py-3">{item.teacherName}</td><td className="px-3 py-3">{item.instrumentName}</td>
               <td className="px-3 py-3">{ShamsiDateOnly(item.sessionDate)}<p className="mt-1 text-xs text-content-muted">{item.startTime || "—"}</p></td>
               <td className="px-3 py-3">{sessionStatus(item.sessionStatus)}</td>
               <td className="px-3 py-3"><span className={item.status===2?"rounded-full bg-status-success-bg px-2.5 py-1 text-xs font-semibold text-status-success":"rounded-full bg-status-warning-bg px-2.5 py-1 text-xs font-semibold text-status-warning"}>{cardexStatus(item.status)}</span></td>
               <td className="px-3 py-3"><p>{money(item.invoiceTotal)}</p><p className="mt-1 text-xs text-content-muted">{invoiceStatus(item.invoiceStatus)}</p></td>
               <td className="px-3 py-3"><button onClick={() => void openDetail(item)} className="rounded-lg border border-border-default px-3 py-2 text-xs font-semibold text-elf hover:bg-elf/5">جزئیات و سوابق</button></td>
             </tr>)}
          </tbody>
        </table>
      </div>
    </section>

    {selected && <section className="space-y-4 rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-lg font-bold text-content-primary">جزئیات کارتکس</h2><p className="mt-1 text-sm text-content-muted">{selected.studentName} · {selected.instrumentName} · {ShamsiDateOnly(selected.sessionDate)}</p></div>
        <button onClick={() => {setSelected(null);setDetail(null);}} className="rounded-lg border border-border-default px-3 py-2 text-xs">بستن جزئیات</button>
      </div>
      {!detail ? <p className="text-sm text-content-muted">در حال دریافت جزئیات...</p> : <>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Info label="وضعیت کارتکس" value={cardexStatus(Number(detail.status))}/>
          <Info label="هزینه جلسه" value={money(detail.sessionFee)}/>
          <Info label="وضعیت فاکتور" value={invoiceStatus(record(detail.invoice).status)}/>
          <Info label="مبلغ فاکتور" value={money(record(detail.invoice).totalAmount)}/>
          <Info label="زمان ورود واقعی" value={detail.actual && record(detail.actual).checkInAt ? ShamsiDateTime(String(record(detail.actual).checkInAt)) : "—"}/>
          <Info label="زمان خروج واقعی" value={detail.actual && record(detail.actual).checkOutAt ? ShamsiDateTime(String(record(detail.actual).checkOutAt)) : "—"}/>
          <Info label="وضعیت ارزیابی" value={detail.evaluation ? "ثبت‌شده" : "ثبت‌نشده"}/>
          <Info label="محتوای آموزشی" value={String(asArray(detail.lessonContents).length) + " مورد"}/>
        </div>
        <div className="rounded-xl border border-border-default p-4">
          <h3 className="mb-3 flex items-center gap-2 font-bold text-content-primary"><ShieldCheck size={18}/>تاریخچه ممیزی کارتکس</h3>
          {asArray(detail.audits).length ? <ol className="space-y-3">{asArray(detail.audits).map((audit,index)=><li key={String(audit.id ?? index)} className="border-r-2 border-elf/40 pr-3">
            <p className="text-sm font-semibold text-content-primary">{auditAction(audit.action)} · {String(audit.performedBy ?? "کاربر سامانه")}</p>
            <p className="mt-1 text-xs text-content-muted">{audit.occurredAtUtc ? ShamsiDateTime(String(audit.occurredAtUtc)) : "—"}</p>
            {audit.reason ? <p className="mt-2 text-sm leading-6 text-content-secondary">دلیل: {String(audit.reason)}</p> : null}
          </li>)}</ol> : <p className="text-sm text-content-muted">هنوز رویدادی در تاریخچه ثبت نشده است.</p>}
        </div>
        {Number(detail.status) === 2 && canReopen && <div className="rounded-xl border border-status-warning/30 bg-status-warning-bg/30 p-4">
          <h3 className="flex items-center gap-2 font-bold text-content-primary"><RotateCcw size={18}/>بازگشایی کارتکس تکمیل‌شده</h3>
          <p className="mt-1 text-xs leading-6 text-content-muted">بازگشایی فقط با مجوز مسئول آموزش و ثبت دلیل انجام می‌شود. عملیات در تاریخچه ممیزی باقی می‌ماند.</p>
          <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3} maxLength={1000} placeholder="دلیل دقیق بازگشایی کارتکس را بنویسید..." className="mt-3 w-full rounded-xl border border-border-default bg-surface-page p-3 text-sm text-content-primary outline-none focus:border-elf"/>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-content-muted">{reason.length}/1000 کاراکتر</span><button disabled={busy || !reason.trim()} onClick={() => void reopen()} className="rounded-xl bg-elf px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "در حال انجام..." : "تأیید بازگشایی کارتکس"}</button></div>
        </div>}
        {Number(detail.status) === 2 && detail.invoiceId && <p className="rounded-xl bg-status-warning-bg p-3 text-xs leading-6 text-status-warning">برای این کارتکس فاکتور صادر شده است؛ بازگشایی از مسیر کارتکس مجاز نیست تا سابقه مالی بدون تغییر باقی بماند. ابتدا واحد مالی باید فاکتور را تعیین تکلیف کند.</p>}
        {Number(detail.status) === 2 && !detail.invoiceId && !canReopen && <p className="text-xs text-content-muted">حساب شما مجوز بازگشایی کارتکس را ندارد.</p>}
      </>}
    </section>}
    <div className="text-xs text-content-muted"><Link href="/dashboard/lesson-sessions" className="font-semibold text-elf">رفتن به مدیریت جلسات آموزشی</Link></div>
  </main>;
}

function Stat({icon,label,value}:{icon:ReactNode;label:string;value:number}) {
  return <div className="flex items-center gap-3 rounded-2xl border border-border-default bg-surface-raised p-4"><span className="flex size-10 items-center justify-center rounded-xl bg-elf/10 text-elf">{icon}</span><div><p className="text-xs text-content-muted">{label}</p><p className="mt-1 text-xl font-extrabold tabular-nums text-content-primary">{value.toLocaleString("fa-IR")}</p></div></div>;
}
function Info({label,value}:{label:string;value:string}) {
  return <div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">{label}</p><p className="mt-1 break-words text-sm font-semibold text-content-primary">{value}</p></div>;
}
function record(value: unknown): Row { return value && typeof value === "object" ? value as Row : {}; }
