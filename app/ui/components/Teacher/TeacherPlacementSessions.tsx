"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateTime } from "@/lib/shamsiDate";

type PlacementItem = {
  id: string; enrollmentRequestId: string; startAtUtc: string; endAtUtc: string; status: number;
  assessedLevel: number | null; assessmentNotes: string | null; reviewNotes: string | null;
  studentName: string; studentCode: string | null; instrumentName: string; classroomName: string;
};
const levels = [{ value: 1, label: "مبتدی" }, { value: 2, label: "متوسط" }, { value: 3, label: "پیشرفته" }, { value: 4, label: "حرفه‌ای" }];
function statusLabel(status: number) {
  return ({ 1: "زمان‌بندی‌شده", 2: "ارسال‌شده برای تأیید", 3: "تأیید نهایی", 4: "نیازمند اصلاح", 5: "لغوشده", 6: "عدم حضور" } as Record<number, string>)[status] ?? "نامشخص";
}
export default function TeacherPlacementSessions() {
  const [items, setItems] = useState<PlacementItem[]>([]);
  const [levelsById, setLevelsById] = useState<Record<string, number>>({});
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setItems(await apiFetch<PlacementItem[]>("/api/PlacementSessions/teacher-mine")); }
    catch (e) { setError(e instanceof Error ? e.message : "دریافت جلسات تعیین سطح ناموفق بود."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function submit(item: PlacementItem) {
    setBusy(item.id);
    try {
      await apiFetch("/api/PlacementSessions/" + item.id + "/assessment", {
        method: "POST",
        body: JSON.stringify({ assessedLevel: levelsById[item.id] ?? 1, notes: notesById[item.id]?.trim() || null }),
      });
      toast.success("ارزیابی تعیین سطح برای مسئول آموزش ارسال شد.");
      await load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "ثبت ارزیابی ناموفق بود."); }
    finally { setBusy(""); }
  }
  return <main dir="rtl" className="space-y-6 p-4 sm:p-6">
    <header><p className="text-sm font-semibold text-elf">فرایند پذیرش هنرجو</p><h1 className="mt-2 text-2xl font-extrabold text-content-primary">جلسات تعیین سطح</h1><p className="mt-2 text-sm leading-7 text-content-muted">جلسه تعیین سطح رایگان است و مستقل از جلسات آموزشی و کارتکس برگزار می‌شود. پس از برگزاری، سطح هنرجو و توضیحات خود را ثبت کنید.</p></header>
    {error && <p role="alert" className="rounded-xl bg-status-danger-bg p-4 text-sm text-status-danger">{error}</p>}
    {loading ? <p className="rounded-xl border border-border-default p-8 text-center text-sm text-content-muted">در حال بارگذاری...</p> :
      items.length === 0 ? <div className="rounded-2xl border border-dashed border-border-default p-10 text-center text-sm text-content-muted">جلسه تعیین سطحی برای شما برنامه‌ریزی نشده است.</div> :
      <div className="space-y-4">{items.map(item => {
        const canAssess = item.status === 1 && new Date(item.startAtUtc).getTime() <= Date.now();
        return <article key={item.id} className="rounded-2xl border border-border-default bg-surface-raised p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-bold text-content-primary">{item.studentName}</h2><p className="mt-1 text-xs text-content-muted">{item.instrumentName} · {item.studentCode ? "شماره هنرجویی: " + item.studentCode : "پذیرش اولیه"}</p></div><span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs font-semibold">{statusLabel(item.status)}</span></div>
          <div className="mt-4 grid gap-3 rounded-xl bg-surface-subtle p-4 text-sm sm:grid-cols-2"><p>زمان: <strong>{ShamsiDateTime(item.startAtUtc)}</strong></p><p>اتاق: <strong>{item.classroomName}</strong></p></div>
          {item.status === 1 && <div className="mt-4 space-y-3"><label className="block text-sm font-semibold">سطح هنرجو<select value={levelsById[item.id] ?? 1} onChange={e=>setLevelsById(s=>({...s,[item.id]:Number(e.target.value)}))} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal">{levels.map(level=><option key={level.value} value={level.value}>{level.label}</option>)}</select></label><label className="block text-sm font-semibold">یادداشت ارزیابی<textarea rows={3} maxLength={1000} value={notesById[item.id] ?? ""} onChange={e=>setNotesById(s=>({...s,[item.id]:e.target.value}))} placeholder="مشاهدات، توانایی‌ها و پیشنهاد آموزشی..." className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"/></label><button type="button" disabled={!canAssess || busy===item.id} onClick={()=>void submit(item)} className="rounded-xl bg-elf px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{busy===item.id?"در حال ثبت...":canAssess?"ثبت ارزیابی و ارسال برای مسئول آموزش":"پس از زمان جلسه، ارزیابی را ثبت کنید"}</button></div>}
          {item.status === 2 && <p className="mt-4 rounded-xl bg-amber-500/10 p-3 text-sm text-amber-700">ارزیابی ارسال شده و منتظر تأیید مسئول آموزش است.</p>}
          {item.status === 3 && <div className="mt-4 rounded-xl bg-status-success-bg p-3 text-sm text-status-success"><p>نتیجه تعیین سطح تأیید شد.</p>{item.assessmentNotes && <p className="mt-1">{item.assessmentNotes}</p>}</div>}
          {item.status === 4 && <p className="mt-4 rounded-xl bg-status-warning-bg p-3 text-sm text-status-warning">نتیجه برای اصلاح به مسئول آموزش بازگردانده شده است. مسئول آموزش برای زمان‌بندی مجدد اقدام می‌کند.</p>}
          {item.reviewNotes && <p className="mt-3 text-xs text-content-muted">یادداشت مسئول آموزش: {item.reviewNotes}</p>}
        </article>;
      })}</div>}
  </main>;
}
