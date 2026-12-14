"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarClock, FilePlus2, RefreshCw } from "lucide-react";
import Swal from "sweetalert2";
import { apiFetch } from "@/lib/apiFetch";

type BillingSummary = {
  previousPaidAmount: number;
  outstandingBalance: number;
};

type Session = {
  id: string;
  sessionDate: string;
  monthKey?: string;
  startTime?: string | null;
  endTime?: string | null;
  status: number;
  isBilled: boolean;
  durationMinutes?: number | null;
};

const statusLabels: Record<number, string> = {
  1: "برنامه‌ریزی‌شده",
  2: "برگزارشده",
  3: "لغوشده",
  4: "غیبت هنرجو",
  5: "غیبت مدرس",
};

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(date);
}

function monthLabel(value: string) {
  const [year, month] = value.split("-").map(Number);
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long" }).format(date);
}

export default function LessonAssignmentBilling({ id, paymentPlan, sessionFee, packageSessionCount, onCreated }: {
  id: string;
  paymentPlan: number;
  sessionFee: number;
  packageSessionCount: number | null;
  onCreated: () => void;
}) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [billingSummary, setBillingSummary] = useState<BillingSummary>({ previousPaidAmount: 0, outstandingBalance: 0 });
  const [packageSelected, setPackageSelected] = useState<string[]>([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch<unknown>(`/api/LessonAssignments/${id}/billing-sessions`);
      const root = result as {
        sessions?: Session[];
        Sessions?: Session[];
        previousPaidAmount?: number;
        PreviousPaidAmount?: number;
        outstandingBalance?: number;
        OutstandingBalance?: number;
        $values?: Session[];
        items?: Session[];
        data?: Session[];
      } | Session[];
      const rows = Array.isArray(root)
        ? root
        : root?.sessions ?? root?.Sessions ?? root?.$values ?? root?.items ?? root?.data ?? [];
      setSessions(rows);
      if (!Array.isArray(root)) {
        setBillingSummary({
          previousPaidAmount: Number(root.previousPaidAmount ?? root.PreviousPaidAmount ?? 0),
          outstandingBalance: Number(root.outstandingBalance ?? root.OutstandingBalance ?? 0),
        });
      }
      const months = [...new Set(rows
        .filter(session => session.status === 1 && !session.isBilled)
        .map(session => session.monthKey ?? session.sessionDate.slice(0, 7)))].sort();
      setSelectedMonth(current => months.includes(current) ? current : months[0] ?? "");
      setPackageSelected([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت جلسات ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);

  const scheduled = useMemo(() => sessions.filter(session => session.status === 1), [sessions]);
  const pendingScheduled = useMemo(() => scheduled.filter(session => !session.isBilled), [scheduled]);
  const months = useMemo(() => [...new Set(pendingScheduled.map(session =>
    session.monthKey ?? session.sessionDate.slice(0, 7)))].sort(), [pendingScheduled]);

  const selectedIds = useMemo(() => {
    if (paymentPlan === 2) return pendingScheduled.map(session => session.id);
    if (paymentPlan === 3) return pendingScheduled
      .filter(session => (session.monthKey ?? session.sessionDate.slice(0, 7)) === selectedMonth)
      .map(session => session.id);
    return packageSelected;
  }, [paymentPlan, pendingScheduled, selectedMonth, packageSelected]);

  const selectedCount = selectedIds.length;
  const total = selectedCount * sessionFee;
  const packageSize = Number(packageSessionCount ?? 0);
  const packageSelectionValid = paymentPlan !== 4 || (packageSize > 0 && selectedCount === packageSize);

  if (paymentPlan === 1) return null;

  const togglePackageSession = (sessionId: string) => {
    if (sessions.find(session => session.id === sessionId)?.isBilled) return;
    setPackageSelected(current => {
      if (current.includes(sessionId)) return current.filter(value => value !== sessionId);
      if (packageSize > 0 && current.length >= packageSize) return current;
      return [...current, sessionId];
    });
  };

  const createInvoice = async () => {
    if (!selectedIds.length || saving || !packageSelectionValid) return;
    const confirmation = await Swal.fire({
      title: "تأیید صدور فاکتور شهریه",
      html: `<div dir="rtl" class="text-right leading-8"><p>تعداد جلسات: <b>${selectedCount.toLocaleString("fa-IR")}</b></p><p>هزینه هر جلسه: <b>${sessionFee.toLocaleString("fa-IR")}</b></p><p>مبلغ فاکتور: <b>${total.toLocaleString("fa-IR")}</b></p><p class="mt-2 text-sm text-gray-500">پس از تأیید، جلسات انتخاب‌شده دیگر در فاکتور دیگری قابل استفاده نیستند.</p></div>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "صدور فاکتور",
      cancelButtonText: "بازبینی",
      reverseButtons: true,
    });
    if (!confirmation.isConfirmed) return;
    setSaving(true);
    try {
      await apiFetch(`/api/LessonAssignments/${id}/billing-invoices`, {
        method: "POST",
        body: JSON.stringify({ sessionIds: selectedIds }),
      });
      await Swal.fire({ title: "فاکتور صادر شد", text: "مبلغ بر اساس تعداد جلسات و هزینه هر جلسه محاسبه شد.", icon: "success" });
      await load();
      onCreated();
    } catch (e) {
      await Swal.fire({ title: "صدور فاکتور ناموفق بود", text: e instanceof Error ? e.message : "خطا در صدور فاکتور", icon: "error" });
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:bg-surface-page">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default p-5">
        <div><h2 className="font-bold text-content-primary">صدور فاکتور بر اساس جلسات</h2><p className="mt-1 text-sm text-content-muted">هزینه هر جلسه: {sessionFee.toLocaleString("fa-IR")}</p></div>
        <button type="button" onClick={() => void load()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-default px-3 text-sm text-content-secondary"><RefreshCw size={15}/>تازه‌سازی</button>
      </div>
      <div className="p-5">
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border-default bg-surface-subtle p-3">
            <p className="text-xs text-content-muted">مجموع پرداخت‌های ثبت‌شده هنرجو</p>
            <p className="mt-1 text-base font-bold text-content-primary">{billingSummary.previousPaidAmount.toLocaleString("fa-IR")}</p>
          </div>
          <div className="rounded-xl border border-border-default bg-surface-subtle p-3">
            <p className="text-xs text-content-muted">مانده فاکتورهای قبلی هنرجو</p>
            <p className="mt-1 text-base font-bold text-content-primary">{billingSummary.outstandingBalance.toLocaleString("fa-IR")}</p>
          </div>
        </div>
        <p className="mb-4 text-xs leading-6 text-content-muted">پرداخت‌های قبلی و مانده بدهی در سوابق مالی هنرجو جداگانه محاسبه شده‌اند؛ مبلغ فاکتور جدید فقط بر اساس جلسات انتخاب‌شده است و پرداخت‌های مربوط به فاکتورهای دیگر به‌صورت خودکار از آن کسر نمی‌شوند.</p>
        {paymentPlan === 2 && <p className="mb-4 rounded-xl bg-surface-subtle p-3 text-sm leading-7 text-content-secondary">پیش‌پرداخت شامل تمام جلسات برنامه‌ریزی‌شده و فاکتورنشده این تخصیص است. فهرست زیر برای بازبینی نمایش داده می‌شود و همه جلسات در محاسبه لحاظ می‌شوند.</p>}
        {paymentPlan === 3 && (
          <div className="mb-4 space-y-2">
            <label htmlFor="billing-month" className="block text-sm font-semibold text-content-primary">ماه صدور فاکتور</label>
            <select id="billing-month" value={selectedMonth} onChange={event => setSelectedMonth(event.target.value)} disabled={months.length === 0 || loading} className="h-11 w-full max-w-sm rounded-xl border border-border-default bg-surface-raised px-3 text-sm text-content-primary">
              {months.length === 0 && <option value="">ماه دارای جلسه فاکتورنشده وجود ندارد</option>}
              {months.map(month => <option key={month} value={month}>{monthLabel(month)}</option>)}
            </select>
            <p className="text-xs leading-6 text-content-muted">تمام جلسات برنامه‌ریزی‌شده و فاکتورنشده ماه انتخاب‌شده به‌صورت یکجا در فاکتور قرار می‌گیرند.</p>
          </div>
        )}
        {paymentPlan === 4 && (
          <div className="mb-4 rounded-xl bg-surface-subtle p-3 text-sm leading-7 text-content-secondary">
            هر فاکتور بسته‌ای باید دقیقاً شامل <b>{packageSize > 0 ? packageSize.toLocaleString("fa-IR") : "—"}</b> جلسه باشد.
            {packageSize <= 0 && <p className="mt-1 text-status-danger">ابتدا تعداد جلسات بسته را در اطلاعات تخصیص آموزشی ثبت کنید.</p>}
            {packageSize > 0 && <p className="mt-1 text-xs text-content-muted">حداکثر همین تعداد جلسه را می‌توانید برای یک بسته انتخاب کنید.</p>}
          </div>
        )}
        {error && <p role="alert" className="mb-3 rounded-xl bg-status-danger/10 p-3 text-sm text-status-danger">{error}</p>}
        {loading ? <p className="py-6 text-center text-sm text-content-muted">در حال دریافت جلسات...</p> : scheduled.length === 0 ? <p className="rounded-xl bg-surface-subtle p-4 text-sm text-content-muted">جلسه برنامه‌ریزی‌شده‌ای برای انتخاب وجود ندارد.</p> : (
          <div className="space-y-2">
            {scheduled.map(session => {
              const month = session.monthKey ?? session.sessionDate.slice(0, 7);
              const inSelectedMonth = paymentPlan !== 3 || month === selectedMonth;
              const checked = selectedIds.includes(session.id);
              const disabled = session.isBilled || (paymentPlan === 3 && !inSelectedMonth) ||
                (paymentPlan === 4 && packageSelected.length >= packageSize && !checked);
              return (
                <label key={session.id} className={`flex items-center gap-3 rounded-xl border border-border-default p-3 ${disabled ? "opacity-55" : "hover:bg-surface-subtle"}`}>
                  <input type="checkbox" checked={checked} disabled={disabled || paymentPlan !== 4} onChange={() => togglePackageSession(session.id)} className="size-4 accent-elf disabled:opacity-40"/>
                  <CalendarClock size={17} className="shrink-0 text-elf"/>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-content-primary">{dateLabel(session.sessionDate)} {session.startTime ? "· " + session.startTime.slice(0, 5) : ""}</span><span className="mt-1 block text-xs text-content-muted">{session.isBilled ? "فاکتور صادر شده" : statusLabels[session.status]}{session.durationMinutes ? " · " + session.durationMinutes + " دقیقه" : ""}</span></span>
                </label>
              );
            })}
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-default pt-4">
          <div><p className="text-xs text-content-muted">مبلغ محاسبه‌شده</p><p className="mt-1 text-lg font-extrabold text-content-primary">{total.toLocaleString("fa-IR")}</p><p className="text-xs text-content-muted">{selectedCount.toLocaleString("fa-IR")} جلسه × {sessionFee.toLocaleString("fa-IR")}</p></div>
          <button type="button" disabled={loading || saving || selectedCount === 0 || !packageSelectionValid || (paymentPlan === 4 && packageSize <= 0)} onClick={() => void createInvoice()} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-elf px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"><FilePlus2 size={16}/>{saving ? "در حال صدور..." : "صدور فاکتور"}</button>
        </div>
      </div>
    </section>
  );
}
