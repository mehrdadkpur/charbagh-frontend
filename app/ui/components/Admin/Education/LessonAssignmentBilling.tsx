"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarClock, FilePlus2, RefreshCw } from "lucide-react";
import Swal from "sweetalert2";
import { apiFetch } from "@/lib/apiFetch";

type Session = {
  id: string;
  sessionDate: string;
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

export default function LessonAssignmentBilling({ id, paymentPlan, sessionFee, onCreated }: {
  id: string;
  paymentPlan: number;
  sessionFee: number;
  onCreated: () => void;
}) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch<unknown>(`/api/LessonAssignments/${id}/billing-sessions`);
      const root = result as { $values?: Session[]; items?: Session[]; data?: Session[] } | Session[];
      const rows = Array.isArray(root) ? root : root?.$values ?? root?.items ?? root?.data ?? [];
      setSessions(rows);
      setSelected(rows.filter(session => session.status === 1 && !session.isBilled).map(session => session.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت جلسات ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);

  const scheduled = useMemo(() => sessions.filter(session => session.status === 1), [sessions]);
  const selectedCount = selected.length;
  const total = selectedCount * sessionFee;

  if (paymentPlan === 1) return null;

  const toggle = (sessionId: string) => {
    if (sessions.find(session => session.id === sessionId)?.isBilled) return;
    setSelected(current => current.includes(sessionId)
      ? current.filter(value => value !== sessionId)
      : [...current, sessionId]);
  };

  const createInvoice = async () => {
    if (!selected.length || saving) return;
    const confirmation = await Swal.fire({
      title: "صدور فاکتور شهریه",
      text: `فاکتور ${selectedCount} جلسه به مبلغ ${total.toLocaleString("fa-IR")} صادر شود؟`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "صدور فاکتور",
      cancelButtonText: "انصراف",
      reverseButtons: true,
    });
    if (!confirmation.isConfirmed) return;
    setSaving(true);
    try {
      await apiFetch(`/api/LessonAssignments/${id}/billing-invoices`, {
        method: "POST",
        body: JSON.stringify({ sessionIds: selected }),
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
        {paymentPlan === 2 && <p className="mb-4 text-sm leading-7 text-content-secondary">برای پیش‌پرداخت، تمام جلسات برنامه‌ریزی‌شده و فاکتورنشده باید انتخاب شوند.</p>}
        {paymentPlan === 3 && <p className="mb-4 text-sm leading-7 text-content-secondary">برای پرداخت ماهانه، تمام جلسات برنامه‌ریزی‌شده و فاکتورنشده یک ماه را انتخاب کنید.</p>}
        {paymentPlan === 4 && <p className="mb-4 text-sm leading-7 text-content-secondary">جلسات موردنظر برای تشکیل یک بسته را انتخاب کنید.</p>}
        {error && <p role="alert" className="mb-3 rounded-xl bg-status-danger/10 p-3 text-sm text-status-danger">{error}</p>}
        {loading ? <p className="py-6 text-center text-sm text-content-muted">در حال دریافت جلسات...</p> : scheduled.length === 0 ? <p className="rounded-xl bg-surface-subtle p-4 text-sm text-content-muted">جلسه برنامه‌ریزی‌شده فاکتورنشده‌ای برای انتخاب وجود ندارد.</p> : (
          <div className="space-y-2">
            {scheduled.map(session => (
              <label key={session.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-border-default p-3 hover:bg-surface-subtle">
                <input type="checkbox" checked={selected.includes(session.id)} disabled={session.isBilled} onChange={() => toggle(session.id)} className="size-4 accent-elf disabled:opacity-40"/>
                <CalendarClock size={17} className="shrink-0 text-elf"/>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-content-primary">{dateLabel(session.sessionDate)} {session.startTime ? "· " + session.startTime.slice(0, 5) : ""}</span><span className="mt-1 block text-xs text-content-muted">{session.isBilled ? "فاکتور صادر شده" : statusLabels[session.status]}{session.durationMinutes ? " · " + session.durationMinutes + " دقیقه" : ""}</span></span>
              </label>
            ))}
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-default pt-4">
          <div><p className="text-xs text-content-muted">مبلغ محاسبه‌شده</p><p className="mt-1 text-lg font-extrabold text-content-primary">{total.toLocaleString("fa-IR")}</p><p className="text-xs text-content-muted">{selectedCount.toLocaleString("fa-IR")} جلسه × {sessionFee.toLocaleString("fa-IR")}</p></div>
          <button type="button" disabled={loading || saving || selected.length === 0} onClick={() => void createInvoice()} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-elf px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"><FilePlus2 size={16}/>{saving ? "در حال صدور..." : "صدور فاکتور"}</button>
        </div>
      </div>
    </section>
  );
}
