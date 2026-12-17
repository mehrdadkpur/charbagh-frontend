"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Check, CircleDollarSign, FileText, Plus, RefreshCw, Send, X, Wallet, Download } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { API_BASE_URL } from "@/lib/config";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

type Budget = { id: string; category: number; year: number; month: number; limitAmount: number; spentAmount: number; remainingAmount: number; usagePercent: number; isExceeded: boolean };
type Recurrence = { id: string; title: string; category: number; amount: number; frequency: number; nextDueDate: string; endDate: string | null; description: string | null; isActive: boolean; lastGeneratedAt: string | null };
type Expense = {
  id: string;
  title: string;
  category: number;
  amount: number;
  expenseDate: string;
  description: string | null;
  status: number;
  receiptOriginalName: string | null;
  receiptSizeBytes: number | null;
  rejectionReason: string | null;
  createdAt: string;
  submittedAt: string | null;
  approvedAt: string | null;
  paidAt: string | null;
};

const categories = [
  { value: 1, label: "اجاره" },
  { value: 2, label: "آب، برق، گاز و اینترنت" },
  { value: 3, label: "حقوق و دستمزد" },
  { value: 4, label: "تجهیزات و لوازم" },
  { value: 5, label: "تعمیر و نگهداری" },
  { value: 6, label: "تبلیغات و بازاریابی" },
  { value: 7, label: "ملزومات مصرفی" },
  { value: 8, label: "حمل‌ونقل" },
  { value: 9, label: "مالیات و عوارض" },
  { value: 10, label: "سایر" },
];
const statusLabels: Record<number, string> = {
  1: "پیش‌نویس",
  2: "در انتظار تأیید",
  3: "تأییدشده و پرداخت‌نشده",
  4: "نیازمند اصلاح",
  5: "پرداخت‌شده",
  6: "لغوشده",
};
const money = (value: number) => new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 }).format(value);
const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
};
const dateText = (value: string) => ShamsiDateOnly(value);
const persianPeriod = () => {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric", month: "numeric" }).formatToParts(new Date());
  return { year: Number(parts.find(x => x.type === "year")?.value), month: Number(parts.find(x => x.type === "month")?.value) };
};
const persianMonths = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];

export default function ExpensesPage() {
  const [rows, setRows] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [fromDateFilter, setFromDateFilter] = useState("");
  const [toDateFilter, setToDateFilter] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("10");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(today);
  const [description, setDescription] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [recurrences, setRecurrences] = useState<Recurrence[]>([]);
  const [budgetCategory, setBudgetCategory] = useState("1");
  const [budgetLimit, setBudgetLimit] = useState("");
  const [recurrenceTitle, setRecurrenceTitle] = useState("");
  const [recurrenceCategory, setRecurrenceCategory] = useState("1");
  const [recurrenceAmount, setRecurrenceAmount] = useState("");
  const [recurrenceFrequency, setRecurrenceFrequency] = useState("1");
  const [recurrenceDate, setRecurrenceDate] = useState(today);
  const [recurrenceEndDate, setRecurrenceEndDate] = useState("");
  const [planningBusy, setPlanningBusy] = useState(false);
  const [period, setPeriod] = useState(persianPeriod);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (categoryFilter) params.set("category", categoryFilter);
      if (fromDateFilter) params.set("fromDate", fromDateFilter);
      if (toDateFilter) params.set("toDate", toDateFilter);
      const query = params.toString() ? `?${params.toString()}` : "";
      const result = await apiFetch<Expense[]>(`/api/Expenses${query}`);
      setRows(Array.isArray(result) ? result : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت فهرست هزینه‌ها ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, fromDateFilter, toDateFilter]);

  useEffect(() => { void load(); }, [load]);

  const loadPlanning = useCallback(async () => {
    try {
      const [budgetRows, recurrenceRows] = await Promise.all([
        apiFetch<Budget[]>(`/api/Expenses/budgets?year=${period.year}&month=${period.month}`),
        apiFetch<Recurrence[]>("/api/Expenses/recurrences"),
      ]);
      setBudgets(Array.isArray(budgetRows) ? budgetRows : []);
      setRecurrences(Array.isArray(recurrenceRows) ? recurrenceRows : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت بودجه‌ها و هزینه‌های تکرارشونده ناموفق بود.");
    }
  }, [period.year, period.month]);

  useEffect(() => { void loadPlanning(); }, [loadPlanning]);

  const saveBudget = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (Number(budgetLimit) <= 0) return setError("سقف بودجه باید بیشتر از صفر باشد.");
    setPlanningBusy(true); setError(null); setSuccess(null);
    try {
      await apiFetch("/api/Expenses/budgets", { method: "PUT", body: JSON.stringify({
        category: Number(budgetCategory), year: period.year, month: period.month, limitAmount: Number(budgetLimit),
      }) });
      setBudgetLimit("");
      setSuccess("سقف بودجه دسته‌بندی ذخیره شد.");
      await loadPlanning();
    } catch (e) { setError(e instanceof Error ? e.message : "ذخیره بودجه ناموفق بود."); }
    finally { setPlanningBusy(false); }
  };

  const createRecurrence = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!recurrenceDate || Number(recurrenceAmount) <= 0) return setError("تاریخ شروع و مبلغ هزینه تکرارشونده را بررسی کنید.");
    setPlanningBusy(true); setError(null); setSuccess(null);
    try {
      await apiFetch("/api/Expenses/recurrences", { method: "POST", body: JSON.stringify({
        title: recurrenceTitle.trim(), category: Number(recurrenceCategory), amount: Number(recurrenceAmount),
        frequency: Number(recurrenceFrequency), firstDueDate: recurrenceDate,
        endDate: recurrenceEndDate || null, description: null,
      }) });
      setRecurrenceTitle(""); setRecurrenceAmount(""); setRecurrenceEndDate("");
      setSuccess("الگوی هزینه تکرارشونده ثبت شد.");
      await loadPlanning();
    } catch (e) { setError(e instanceof Error ? e.message : "ثبت الگوی تکرار ناموفق بود."); }
    finally { setPlanningBusy(false); }
  };

  const generateDue = async () => {
    setPlanningBusy(true); setError(null); setSuccess(null);
    try {
      const result = await apiFetch<{ generatedCount: number; message: string }>("/api/Expenses/recurrences/generate-due", { method: "POST" });
      setSuccess(result.message);
      await Promise.all([load(), loadPlanning()]);
    } catch (e) { setError(e instanceof Error ? e.message : "ایجاد هزینه‌های سررسیدشده ناموفق بود."); }
    finally { setPlanningBusy(false); }
  };

  const deactivateRecurrence = async (id: string) => {
    if (!window.confirm("این الگوی هزینه غیرفعال شود؟")) return;
    setPlanningBusy(true);
    try {
      await apiFetch(`/api/Expenses/recurrences/${id}/deactivate`, { method: "POST" });
      setSuccess("الگوی تکرار غیرفعال شد.");
      await loadPlanning();
    } catch (e) { setError(e instanceof Error ? e.message : "غیرفعال‌سازی ناموفق بود."); }
    finally { setPlanningBusy(false); }
  };

  const approvedTotal = useMemo(() => rows.filter(x => x.status === 3 || x.status === 5).reduce((sum, x) => sum + x.amount, 0), [rows]);
  const paidTotal = useMemo(() => rows.filter(x => x.status === 5).reduce((sum, x) => sum + x.amount, 0), [rows]);
  const pendingTotal = useMemo(() => rows.filter(x => x.status === 2).reduce((sum, x) => sum + x.amount, 0), [rows]);

  const createExpense = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!expenseDate || Number(amount) <= 0) {
      setError("تاریخ و مبلغ معتبر برای هزینه وارد کنید.");
      return;
    }
    if (receipt && receipt.size > 10 * 1024 * 1024) {
      setError("حجم رسید نمی‌تواند بیشتر از ۱۰ مگابایت باشد.");
      return;
    }
    const form = new FormData();
    form.set("title", title.trim());
    form.set("category", category);
    form.set("amount", amount);
    form.set("expenseDate", expenseDate);
    form.set("description", description.trim());
    if (receipt) form.set("receipt", receipt);
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      if (editingId) {
        await apiFetch(`/api/Expenses/${editingId}`, { method: "PUT", body: JSON.stringify({
          title: title.trim(), category: Number(category), amount: Number(amount), expenseDate, description: description.trim(),
        }) });
      } else {
        await apiFetch("/api/Expenses", { method: "POST", body: form });
      }
      setTitle(""); setAmount(""); setDescription(""); setReceipt(null); setCategory("10"); setExpenseDate(today()); setShowForm(false); setEditingId(null);
      setSuccess(editingId ? "تغییرات هزینه ذخیره شد." : "هزینه به‌صورت پیش‌نویس ثبت شد. برای ارسال به مدیر، گزینه «ارسال برای تأیید» را بزنید.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "ثبت هزینه ناموفق بود.");
    } finally {
      setBusy(false);
    }
  };

  const editExpense = (item: Expense) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(String(item.category));
    setAmount(String(item.amount));
    setExpenseDate(item.expenseDate.slice(0, 10));
    setDescription(item.description ?? "");
    setReceipt(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const action = async (id: string, operation: "submit" | "approve" | "reject" | "mark-paid" | "cancel") => {
    let body: BodyInit | undefined;
    if (operation === "reject") {
      const reason = window.prompt("دلیل رد یا نیاز به اصلاح هزینه را بنویسید:");
      if (!reason?.trim()) return;
      body = JSON.stringify({ reason: reason.trim() });
    } else if (operation === "cancel" && !window.confirm("این هزینه لغو شود؟")) return;
    setBusy(true); setError(null); setSuccess(null);
    try {
      await apiFetch(`/api/Expenses/${id}/${operation}`, { method: "POST", ...(body ? { body } : {}) });
      setSuccess("وضعیت هزینه با موفقیت به‌روزرسانی شد.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "تغییر وضعیت هزینه ناموفق بود.");
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = () => {
    const headers = ["عنوان", "دسته‌بندی", "مبلغ", "تاریخ", "وضعیت", "توضیحات", "دلیل اصلاح"];
    const lines = rows.map(item => [
      item.title,
      categories.find(x => x.value === item.category)?.label ?? "سایر",
      item.amount,
      dateText(item.expenseDate),
      statusLabels[item.status] ?? "نامشخص",
      item.description ?? "",
      item.rejectionReason ?? "",
    ].map(value => `"${String(value).replaceAll('"', '""')}"`).join(","));
    const csv = "\\uFEFF" + [headers.map(x => `"${x}"`).join(","), ...lines].join("\\r\\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "charbagh-expenses.csv";
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
    URL.revokeObjectURL(url);
  };

  const downloadReceipt = async (id: string, filename: string | null) => {
    try {
      const token = localStorage.getItem("accessToken");
      const branchId = localStorage.getItem("currentBranchId");
      const response = await fetch(`${API_BASE_URL.replace(/\/+$/, "")}/api/Expenses/${id}/receipt`, {
        headers: { Authorization: `Bearer ${token ?? ""}`, "X-Branch-Id": branchId ?? "" },
      });
      if (!response.ok) throw new Error("دریافت فایل رسید ناموفق بود.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = filename || "expense-receipt";
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت فایل رسید ناموفق بود.");
    }
  };

  return (
    <main dir="rtl" className="mx-auto w-full max-w-[1500px] space-y-6 px-3 py-6 sm:px-5 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">مدیریت هزینه‌های آموزشگاه</h1>
          <p className="mt-1 text-sm text-content-muted">ثبت هزینه، پیوست رسید و گردش تأیید و پرداخت در شعبه فعال</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-default px-4 text-sm hover:bg-surface-muted disabled:opacity-50"><RefreshCw size={16} className={loading ? "animate-spin" : ""}/>بروزرسانی</button>
          <button type="button" onClick={exportCsv} disabled={rows.length === 0} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-default px-4 text-sm disabled:opacity-40">خروجی CSV</button>
          <button type="button" onClick={() => setShowForm(x => !x)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-elf px-4 text-sm font-semibold text-white"><Plus size={16}/>ثبت هزینه</button>
        </div>
      </header>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl bg-status-danger-bg p-3 text-sm text-status-danger"><AlertCircle size={17} className="mt-0.5 shrink-0"/>{error}</div>}
      {success && <div role="status" className="flex items-start gap-2 rounded-xl bg-status-success-bg p-3 text-sm text-status-success"><Check size={17} className="mt-0.5 shrink-0"/>{success}</div>}

      <p className="rounded-xl border border-border-default bg-surface-subtle p-3 text-xs leading-6 text-content-muted">برای کنترل داخلی، ثبت‌کننده یک هزینه نمی‌تواند همان هزینه را تأیید کند. هزینه‌های تکرارشونده نیز پس از ایجاد، ابتدا در انتظار تأیید قرار می‌گیرند.</p>

      <section className="grid gap-3 sm:grid-cols-3">
        <Metric title="هزینه‌های تأییدشده" value={approvedTotal} hint="شامل پرداخت‌شده و پرداخت‌نشده"/>
        <Metric title="پرداخت واقعی" value={paidTotal} hint="هزینه‌هایی که پرداخت آن‌ها ثبت شده"/>
        <Metric title="در انتظار تأیید" value={pendingTotal} hint="در محاسبه هزینه قطعی لحاظ نمی‌شود"/>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-border-default bg-surface-raised p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h2 className="font-bold text-content-primary">بودجه‌بندی ماهانه</h2><p className="mt-1 text-xs text-content-muted">دوره انتخابی: {persianMonths[period.month - 1]} {new Intl.NumberFormat("fa-IR").format(period.year)}</p></div>
            <div className="flex items-center gap-2"><input aria-label="سال شمسی" type="number" min="1400" max="1600" value={period.year} onChange={e => setPeriod(p => ({ ...p, year: Number(e.target.value) }))} className="min-h-9 w-20 rounded-lg border border-border-default bg-surface-muted px-2 text-sm"/><select aria-label="ماه شمسی" value={period.month} onChange={e => setPeriod(p => ({ ...p, month: Number(e.target.value) }))} className="min-h-9 rounded-lg border border-border-default bg-surface-muted px-2 text-sm">{persianMonths.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select></div>
          </div>
          <form onSubmit={saveBudget} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <select value={budgetCategory} onChange={e => setBudgetCategory(e.target.value)} className="min-h-11 rounded-xl border border-border-default bg-surface-muted px-3 text-sm">{categories.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
            <input required type="number" min="1" step="1" value={budgetLimit} onChange={e => setBudgetLimit(e.target.value)} placeholder="سقف بودجه" className="min-h-11 rounded-xl border border-border-default bg-surface-muted px-3 text-sm"/>
            <button disabled={planningBusy} className="min-h-11 rounded-xl bg-elf px-4 text-sm font-semibold text-white disabled:opacity-50">ذخیره بودجه</button>
          </form>
          {budgets.length === 0 ? <p className="rounded-xl border border-dashed border-border-default p-5 text-center text-sm text-content-muted">برای این ماه هنوز بودجه‌ای تعریف نشده است.</p> :
            <div className="space-y-3">{budgets.map(b => <div key={b.id} className="rounded-xl bg-surface-subtle p-3">
              <div className="flex flex-wrap justify-between gap-2 text-sm"><strong className="text-content-primary">{categories.find(x => x.value === b.category)?.label ?? "سایر"}</strong><span className={b.isExceeded ? "font-semibold text-status-danger" : "text-content-secondary"}>{money(b.spentAmount)} / {money(b.limitAmount)}</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted"><div className={b.isExceeded ? "h-full rounded-full bg-status-danger-solid" : "h-full rounded-full bg-elf"} style={{ width: `${Math.min(100, Math.max(0, b.usagePercent))}%` }}/></div>
              <p className={b.isExceeded ? "mt-2 text-xs text-status-danger" : "mt-2 text-xs text-content-muted"}>{b.isExceeded ? `عبور از بودجه به میزان ${money(Math.abs(b.remainingAmount))}` : `مانده بودجه: ${money(b.remainingAmount)} · ${money(b.usagePercent)}٪ مصرف‌شده`}</p>
            </div>)}</div>}
        </div>

        <div className="space-y-4 rounded-2xl border border-border-default bg-surface-raised p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-content-primary">هزینه‌های تکرارشونده</h2><p className="mt-1 text-xs text-content-muted">برای اجاره، حقوق، اینترنت و سایر هزینه‌های دوره‌ای</p></div><button type="button" disabled={planningBusy} onClick={() => void generateDue()} className="min-h-10 rounded-xl bg-elf px-3 text-xs font-semibold text-white disabled:opacity-50">ایجاد هزینه‌های سررسیدشده</button></div>
          <form onSubmit={createRecurrence} className="grid gap-3 sm:grid-cols-2">
            <input required maxLength={200} value={recurrenceTitle} onChange={e => setRecurrenceTitle(e.target.value)} placeholder="عنوان هزینه تکرارشونده" className="min-h-11 rounded-xl border border-border-default bg-surface-muted px-3 text-sm sm:col-span-2"/>
            <select value={recurrenceCategory} onChange={e => setRecurrenceCategory(e.target.value)} className="min-h-11 rounded-xl border border-border-default bg-surface-muted px-3 text-sm">{categories.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
            <input required type="number" min="1" step="1" value={recurrenceAmount} onChange={e => setRecurrenceAmount(e.target.value)} placeholder="مبلغ هر دوره" className="min-h-11 rounded-xl border border-border-default bg-surface-muted px-3 text-sm"/>
            <select value={recurrenceFrequency} onChange={e => setRecurrenceFrequency(e.target.value)} className="min-h-11 rounded-xl border border-border-default bg-surface-muted px-3 text-sm"><option value="1">ماهانه</option><option value="2">سه‌ماهه</option><option value="3">سالانه</option></select>
            <label className="space-y-1 text-xs text-content-secondary"><span>اولین سررسید</span><ShamsiDatePicker initialDate={recurrenceDate} onChange={setRecurrenceDate}/></label>
            <label className="space-y-1 text-xs text-content-secondary"><span>پایان (اختیاری)</span><ShamsiDatePicker initialDate={recurrenceEndDate || recurrenceDate} onChange={setRecurrenceEndDate}/></label>
            <button disabled={planningBusy} className="min-h-11 rounded-xl bg-elf px-4 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-2">ثبت الگوی تکرار</button>
          </form>
          <div className="space-y-2">{recurrences.length === 0 ? <p className="text-sm text-content-muted">الگوی تکرارشونده‌ای ثبت نشده است.</p> : recurrences.map(r => <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-default p-3">
            <div className="min-w-0"><p className="font-semibold text-content-primary">{r.title}</p><p className="mt-1 text-xs text-content-muted">{categories.find(x => x.value === r.category)?.label} · {r.frequency === 1 ? "ماهانه" : r.frequency === 2 ? "سه‌ماهه" : "سالانه"} · {money(r.amount)} · سررسید {dateText(r.nextDueDate)}</p></div>
            {r.isActive ? <button type="button" disabled={planningBusy} onClick={() => void deactivateRecurrence(r.id)} className="min-h-9 rounded-lg border border-border-default px-3 text-xs text-content-secondary">غیرفعال‌سازی</button> : <span className="rounded-full bg-surface-subtle px-3 py-1 text-xs text-content-muted">غیرفعال</span>}
          </div>)}</div>
          <p className="text-xs leading-6 text-content-muted">ایجاد هزینه‌های سررسیدشده دستی انجام می‌شود و هر هزینه جدید به‌صورت «در انتظار تأیید» ثبت می‌شود؛ فراخوانی دوباره، هزینه تکراری برای همان سررسید ایجاد نمی‌کند.</p>
        </div>
      </section>

      {showForm && <form onSubmit={createExpense} className="space-y-4 rounded-2xl border border-border-default bg-surface-raised p-5">
        <div className="flex items-center justify-between"><h2 className="font-bold text-content-primary">{editingId ? "ویرایش هزینه" : "ثبت هزینه جدید"}</h2><button type="button" onClick={() => { setShowForm(false); setEditingId(null); }} aria-label="بستن فرم" className="rounded-lg p-2 hover:bg-surface-muted"><X size={18}/></button></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-sm"><span className="text-content-secondary">عنوان هزینه</span><input required maxLength={200} value={title} onChange={e => setTitle(e.target.value)} className="min-h-11 w-full rounded-xl border border-border-default bg-surface-muted px-3 outline-none focus:border-elf" placeholder="مثلاً اجاره ماهانه"/></label>
          <label className="space-y-1 text-sm"><span className="text-content-secondary">دسته‌بندی</span><select value={category} onChange={e => setCategory(e.target.value)} className="min-h-11 w-full rounded-xl border border-border-default bg-surface-muted px-3">{categories.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}</select></label>
          <label className="space-y-1 text-sm"><span className="text-content-secondary">مبلغ</span><input required type="number" min="1" step="1" value={amount} onChange={e => setAmount(e.target.value)} className="min-h-11 w-full rounded-xl border border-border-default bg-surface-muted px-3 outline-none focus:border-elf" placeholder="مبلغ به واحد پول سامانه"/></label>
          <label className="space-y-1 text-sm"><span className="text-content-secondary">تاریخ هزینه (شمسی)</span><ShamsiDatePicker initialDate={expenseDate} onChange={setExpenseDate}/></label>
        </div>
        <label className="block space-y-1 text-sm"><span className="text-content-secondary">توضیحات</span><textarea rows={3} maxLength={1000} value={description} onChange={e => setDescription(e.target.value)} className="w-full rounded-xl border border-border-default bg-surface-muted p-3 outline-none focus:border-elf" placeholder="توضیحات تکمیلی یا شماره فاکتور خرید"/></label>
        <label className="block space-y-1 text-sm"><span className="text-content-secondary">رسید یا فاکتور (PDF، JPG، PNG؛ حداکثر ۱۰ مگابایت)</span><input type="file" disabled={Boolean(editingId)} accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={e => setReceipt(e.target.files?.[0] ?? null)} className="block min-h-11 w-full rounded-xl border border-border-default bg-surface-muted p-2 text-sm file:ml-3 file:rounded-lg file:border-0 file:bg-elf/10 file:px-3 file:py-2 file:text-content-primary disabled:opacity-50"/></label>
        <div className="flex flex-wrap justify-end gap-2"><button type="button" onClick={() => { setShowForm(false); setEditingId(null); }} className="min-h-11 rounded-xl border border-border-default px-5 text-sm">انصراف</button><button disabled={busy} className="min-h-11 rounded-xl bg-elf px-6 text-sm font-semibold text-white disabled:opacity-500">{busy ? "در حال ثبت..." : "ثبت پیش‌نویس هزینه"}</button></div>
      </form>}

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-default bg-surface-raised p-4">
        <div><h2 className="font-bold text-content-primary">فهرست هزینه‌ها</h2><p className="mt-1 text-xs text-content-muted">نمایش اطلاعات محدود به شعبه انتخاب‌شده</p></div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="min-h-10 rounded-xl border border-border-default bg-surface-muted px-3 text-sm"><option value="">همه وضعیت‌ها</option>{Object.entries(statusLabels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="min-h-10 rounded-xl border border-border-default bg-surface-muted px-3 text-sm"><option value="">همه دسته‌بندی‌ها</option>{categories.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
          <label className="w-40 text-xs text-content-muted">از تاریخ<ShamsiDatePicker initialDate={fromDateFilter || today()} onChange={setFromDateFilter}/></label>
          <label className="w-40 text-xs text-content-muted">تا تاریخ<ShamsiDatePicker initialDate={toDateFilter || today()} onChange={setToDateFilter}/></label>
          <button type="button" onClick={() => { setFromDateFilter(""); setToDateFilter(""); setCategoryFilter(""); setStatusFilter(""); }} className="min-h-10 rounded-xl border border-border-default px-3 text-xs">پاک‌کردن فیلترها</button>
        </div>
      </section>

      {loading ? <div className="rounded-2xl border border-border-default bg-surface-raised p-12 text-center text-sm text-content-muted">در حال بارگذاری هزینه‌ها...</div> : rows.length === 0 ? <div className="rounded-2xl border border-dashed border-border-default p-12 text-center text-sm text-content-muted">هزینه‌ای برای نمایش وجود ندارد.</div> :
        <section className="grid gap-3">
          {rows.map(item => <article key={item.id} className="rounded-2xl border border-border-default bg-surface-raised p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-content-primary">{item.title}</h3><span className="rounded-full bg-surface-subtle px-3 py-1 text-xs text-content-secondary">{statusLabels[item.status] ?? "نامشخص"}</span></div><p className="mt-1 text-xs text-content-muted">{categories.find(x => x.value === item.category)?.label ?? "سایر"} · {dateText(item.expenseDate)}</p></div>
              <p className="shrink-0 text-lg font-bold tabular-nums text-content-primary">{money(item.amount)}</p>
            </div>
            {item.description && <p className="mt-3 whitespace-pre-wrap text-sm text-content-secondary">{item.description}</p>}
            {item.rejectionReason && <p className="mt-3 rounded-xl bg-status-danger-bg p-3 text-sm text-status-danger">دلیل اصلاح: {item.rejectionReason}</p>}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-default pt-3">
              {item.receiptOriginalName ? <button type="button" onClick={() => void downloadReceipt(item.id, item.receiptOriginalName)} className="inline-flex min-h-9 items-center gap-2 text-xs text-content-secondary hover:text-content-primary"><Download size={15}/>{item.receiptOriginalName}</button> : <span className="text-xs text-content-muted">بدون پیوست رسید</span>}
              <div className="flex flex-wrap gap-2">
                {(item.status === 1 || item.status === 4) && <button disabled={busy} onClick={() => editExpense(item)} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border-default px-3 text-xs text-content-secondary">ویرایش</button>}
                {(item.status === 1 || item.status === 4) && <button disabled={busy} onClick={() => void action(item.id, "submit")} className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-elf px-3 text-xs font-semibold text-white"><Send size={14}/>ارسال برای تأیید</button>}
                {item.status === 2 && <><button disabled={busy} onClick={() => void action(item.id, "approve")} className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-status-success-solid px-3 text-xs font-semibold text-white"><Check size={14}/>تأیید</button><button disabled={busy} onClick={() => void action(item.id, "reject")} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-status-danger/40 px-3 text-xs text-status-danger"><X size={14}/>رد / اصلاح</button></>}
                {item.status === 3 && <button disabled={busy} onClick={() => void action(item.id, "mark-paid")} className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-status-success-solid px-3 text-xs font-semibold text-white"><CircleDollarSign size={14}/>ثبت پرداخت</button>}
                {(item.status === 1 || item.status === 2 || item.status === 3 || item.status === 4) && <button disabled={busy} onClick={() => void action(item.id, "cancel")} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border-default px-3 text-xs text-content-secondary">لغو</button>}
              </div>
            </div>
          </article>)}
        </section>}
    </main>
  );
}

function Metric({ title, value, hint }: { title: string; value: number; hint: string }) {
  return <article className="rounded-2xl border border-border-default bg-surface-raised p-4"><div className="flex items-center justify-between gap-2"><p className="text-sm text-content-muted">{title}</p><Wallet size={18} className="text-elf"/></div><p className="mt-3 text-xl font-bold tabular-nums text-content-primary">{money(value)}</p><p className="mt-1 text-xs text-content-muted">{hint}</p></article>;
}
