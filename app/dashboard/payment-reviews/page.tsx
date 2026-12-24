"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock3, FileText, RefreshCw, Search, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateTime } from "@/lib/shamsiDate";

type Receipt = {
  transactionId: string;
  paymentId: string;
  invoiceId: string;
  studentId: string;
  studentCode: string | null;
  studentName: string;
  invoiceDescription: string | null;
  invoiceDate: string;
  invoiceTotalAmount: number;
  invoiceRemainingAmount: number;
  paymentAmount: number;
  paymentDate: string;
  paymentMethodName: string;
  paymentReferenceNumber: string | null;
  paymentNote: string | null;
  transactionAmount: number;
  transactionDate: string;
  transactionReferenceNumber: string | null;
  transactionDescription: string | null;
  transactionStatus: number;
};

const asArray = (value: unknown): Receipt[] => {
  if (Array.isArray(value)) return value as Receipt[];
  if (value && typeof value === "object") {
    const record = value as { $values?: unknown; items?: unknown; data?: unknown };
    if (Array.isArray(record.$values)) return record.$values as Receipt[];
    if (Array.isArray(record.items)) return record.items as Receipt[];
    if (Array.isArray(record.data)) return record.data as Receipt[];
  }
  return [];
};

const money = (value: number) => Number(value ?? 0).toLocaleString("fa-IR") + " تومان";
const cleanInvoiceTitle = (value: string | null) =>
  value?.replace(/\\s*\\|\\s*CB-(?:INITIAL-ASSIGNMENT|SESSION):[0-9a-f-]+/gi, "").trim() || "فاکتور آموزشی";

export default function PaymentReviewsPage() {
  const [items, setItems] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [rejectingId, setRejectingId] = useState("");
  const [rejectReason, setRejectReason] = useState("");

  const load = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const result = await apiFetch<unknown>("/api/Transactions/pending-receipts");
      setItems(asArray(result));
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت رسیدهای در انتظار بررسی ناموفق بود.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fa");
    if (!query) return items;
    return items.filter(item => [
      item.studentName,
      item.studentCode,
      item.paymentMethodName,
      item.paymentReferenceNumber,
      item.transactionReferenceNumber,
      cleanInvoiceTitle(item.invoiceDescription),
    ].filter(Boolean).join(" ").toLocaleLowerCase("fa").includes(query));
  }, [items, search]);

  const approve = async (item: Receipt) => {
    if (!window.confirm(`وصول مبلغ ${money(item.transactionAmount)} برای «${item.studentName}» تأیید شود؟`)) return;
    setBusyId(item.transactionId);
    setError("");
    setSuccess("");
    try {
      await apiFetch(`/api/Transactions/${item.transactionId}/successful`, { method: "PATCH" });
      setSuccess("وصول پرداخت تأیید شد و مانده فاکتور به‌روزرسانی شد.");
      await load(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "تأیید وصول ناموفق بود.");
    } finally {
      setBusyId("");
    }
  };

  const reject = async (item: Receipt) => {
    if (!rejectReason.trim()) {
      setError("برای رد رسید، ثبت دلیل الزامی است.");
      return;
    }
    setBusyId(item.transactionId);
    setError("");
    setSuccess("");
    try {
      await apiFetch(`/api/Transactions/${item.transactionId}/failed`, {
        method: "PATCH",
        body: JSON.stringify(rejectReason.trim()),
      });
      setSuccess("رسید رد شد. هنرجو می‌تواند پس از اصلاح اطلاعات، پرداخت را دوباره ثبت کند.");
      setRejectingId("");
      setRejectReason("");
      await load(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "رد رسید ناموفق بود.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <main dir="rtl" className="mx-auto w-full max-w-[1500px] space-y-6 px-3 py-6 sm:px-5 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-elf">مدیریت مالی</p>
          <h1 className="mt-1 text-2xl font-extrabold text-content-primary dark:text-white">بررسی رسیدهای پرداخت</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-content-muted">رسیدهای ثبت‌شده توسط هنرجویان را بررسی کنید. فقط پس از تطبیق مبلغ و اطلاعات واریز، وصول را تأیید کنید.</p>
        </div>
        <button type="button" onClick={() => void load(true)} disabled={refreshing || loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default px-4 py-2 text-sm font-semibold text-content-secondary transition hover:bg-surface-subtle disabled:opacity-50">
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""}/>به‌روزرسانی فهرست
        </button>
      </header>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border-default bg-surface-raised p-5 dark:bg-surface-page">
          <div className="flex items-center justify-between gap-3"><span className="text-sm text-content-muted">رسیدهای در انتظار بررسی</span><span className="flex size-10 items-center justify-center rounded-xl bg-status-warning-bg text-status-warning"><Clock3 size={19}/></span></div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-content-primary dark:text-white">{items.length.toLocaleString("fa-IR")}</p>
          <p className="mt-1 text-xs text-content-muted">مربوط به شعبه فعال</p>
        </div>
        <div className="rounded-2xl border border-border-default bg-surface-raised p-5 dark:bg-surface-page">
          <div className="flex items-center justify-between gap-3"><span className="text-sm text-content-muted">جمع مبلغ در انتظار بررسی</span><span className="flex size-10 items-center justify-center rounded-xl bg-elf/10 text-elf"><FileText size={19}/></span></div>
          <p className="mt-3 text-2xl font-extrabold tabular-nums text-content-primary dark:text-white">{money(items.reduce((sum, item) => sum + Number(item.transactionAmount || 0), 0))}</p>
          <p className="mt-1 text-xs text-content-muted">مجموع مبالغ رسیدهای باز</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised dark:bg-surface-page">
        <div className="flex flex-col gap-3 border-b border-border-default p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full sm:max-w-md">
            <span className="sr-only">جست‌وجوی رسید</span>
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted"/>
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="جست‌وجوی نام هنرجو، شماره هنرجویی یا پیگیری..." className="h-11 w-full rounded-xl border border-border-default bg-surface-subtle py-2 pr-9 pl-3 text-sm text-content-primary outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/10 dark:bg-surface-page"/>
          </label>
          <span className="text-xs text-content-muted">{filtered.length.toLocaleString("fa-IR")} رسید</span>
        </div>

        {error && <div role="alert" className="mx-4 mt-4 flex items-start gap-2 rounded-xl bg-status-danger-bg p-3 text-sm text-status-danger"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span>{error}</span></div>}
        {success && <div role="status" className="mx-4 mt-4 flex items-start gap-2 rounded-xl bg-status-success-bg p-3 text-sm text-status-success"><CheckCircle2 size={17} className="mt-0.5 shrink-0"/><span>{success}</span></div>}

        {loading ? (
          <div className="space-y-3 p-5">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-44 animate-pulse rounded-xl bg-surface-muted"/>)}</div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-status-success-bg text-status-success"><CheckCircle2 size={25}/></span>
            <h2 className="mt-4 font-bold text-content-primary dark:text-white">{items.length === 0 ? "رسید پرداختی در انتظار بررسی نیست" : "نتیجه‌ای پیدا نشد"}</h2>
            <p className="mt-2 text-sm text-content-muted">{items.length === 0 ? "رسیدهای جدید پس از ثبت توسط هنرجو در این فهرست نمایش داده می‌شوند." : "عبارت جست‌وجو را تغییر دهید."}</p>
          </div>
        ) : (
          <div className="space-y-3 p-4">
            {filtered.map(item => (
              <article key={item.transactionId} className="rounded-2xl border border-border-default p-4 transition hover:border-elf/30 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-content-primary dark:text-white">{item.studentName || "هنرجو"}</h2>
                      {item.studentCode && <span className="rounded-lg bg-surface-subtle px-2 py-1 text-xs text-content-muted">شماره هنرجویی: {item.studentCode}</span>}
                    </div>
                    <p className="mt-2 text-sm text-content-secondary">{cleanInvoiceTitle(item.invoiceDescription)}</p>
                  </div>
                  <span className="rounded-full bg-status-warning-bg px-3 py-1.5 text-xs font-semibold text-status-warning">در انتظار تأیید وصول</span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">مبلغ رسید</p><p className="mt-1 font-bold tabular-nums text-content-primary dark:text-white">{money(item.transactionAmount)}</p></div>
                  <div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">روش پرداخت</p><p className="mt-1 text-sm font-semibold text-content-primary dark:text-white">{item.paymentMethodName || "—"}</p></div>
                  <div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">تاریخ پرداخت</p><p className="mt-1 text-sm font-semibold text-content-primary dark:text-white">{ShamsiDateTime(item.paymentDate)}</p></div>
                  <div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">شماره پیگیری</p><p className="mt-1 break-all text-sm font-semibold text-content-primary dark:text-white">{item.transactionReferenceNumber || item.paymentReferenceNumber || "ثبت نشده"}</p></div>
                </div>

                {item.paymentNote && <p className="mt-3 rounded-xl border border-border-default p-3 text-sm leading-6 text-content-secondary">یادداشت هنرجو: {item.paymentNote}</p>}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-content-muted">
                  <span>مانده فاکتور پیش از تأیید: {money(item.invoiceRemainingAmount)}</span>
                  <Link href={`/dashboard/invoices/${item.invoiceId}`} className="font-semibold text-elf hover:underline">مشاهده فاکتور</Link>
                </div>

                {rejectingId === item.transactionId ? (
                  <div className="mt-4 space-y-3 rounded-xl border border-status-danger/20 bg-status-danger-bg/40 p-3">
                    <label className="block text-sm font-semibold text-content-primary">دلیل رد رسید
                      <textarea value={rejectReason} onChange={event => setRejectReason(event.target.value)} rows={2} maxLength={500} placeholder="مثلاً مبلغ واریزی با مبلغ رسید مطابقت ندارد..." className="mt-2 w-full rounded-xl border border-border-default bg-surface-raised p-3 text-sm outline-none focus:border-status-danger"/>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={busyId === item.transactionId || !rejectReason.trim()} onClick={() => void reject(item)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-status-danger-solid px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busyId === item.transactionId ? "در حال ثبت..." : "تأیید رد رسید"}</button>
                      <button type="button" disabled={busyId === item.transactionId} onClick={() => { setRejectingId(""); setRejectReason(""); }} className="min-h-10 rounded-xl border border-border-default px-4 py-2 text-sm">انصراف</button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" disabled={Boolean(busyId)} onClick={() => void approve(item)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-status-success-solid px-4 py-2 text-sm font-semibold text-white transition hover:brightness-95 disabled:opacity-50"><CheckCircle2 size={16}/>{busyId === item.transactionId ? "در حال ثبت..." : "تأیید وصول"}</button>
                    <button type="button" disabled={Boolean(busyId)} onClick={() => { setRejectingId(item.transactionId); setRejectReason(""); setError(""); }} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-status-danger/30 px-4 py-2 text-sm font-semibold text-status-danger transition hover:bg-status-danger-bg disabled:opacity-50"><XCircle size={16}/>رد رسید</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
