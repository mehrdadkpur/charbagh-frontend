"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/apiFetch";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";
import { ShamsiDateOnly, ShamsiMonth } from "@/lib/shamsiDate";
import { RefreshCw, Wallet, ReceiptText, CircleDollarSign, AlertCircle, TrendingUp, Activity, FileSpreadsheet } from "lucide-react";

type DailyPayment = { date: string; amount: number; count: number };
type MonthlyPayment = { month: string; amount: number; count: number };
type MonthlyFinancial = {
  month: string;
  invoicedAmount: number;
  approvedExpenseAmount: number;
  operatingBalance: number;
  collectedAmount: number;
  paidExpenseAmount: number;
  netCashFlow: number;
};
type ServiceRevenue = { serviceName: string; amount: number; quantity: number };
type PaymentMethodSummary = { paymentMethodName: string; amount: number; count: number };
type PendingReceipt = { id: string; paymentId: string; transactionDate: string; amount: number; paymentMethodName: string; referenceNumber?: string | null };
type RejectedReceipt = { id: string; invoiceId: string; studentName: string; transactionDate: string; amount: number; paymentMethodName: string; referenceNumber?: string | null; rejectionReason?: string | null };
type ExpenseCategorySummary = { category: number; categoryName: string; amount: number; count: number };
type ExpenseRow = { id: string; title: string; category: number; categoryName: string; amount: number; expenseDate: string; status: number; statusName: string; paidAt?: string | null; receiptOriginalName?: string | null };
type StudentBalance = { studentId: string; studentName: string; invoiceCount: number; remainingAmount: number };
type OutstandingInvoice = {
  invoiceId: string;
  invoiceDate: string;
  studentName: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: number;
};
type PaymentRow = {
  id: string;
  invoiceId: string;
  paymentDate: string;
  amount: number;
  paymentMethodId: string;
  paymentMethodName: string;
  referenceNumber?: string | null;
  note?: string | null;
};
type RefundRow = {
  id: string;
  paymentId: string;
  transactionDate: string;
  amount: number;
  referenceNumber?: string | null;
  description?: string | null;
};
type ReportData = {
  fromDate: string;
  toDate: string;
  invoiceCount: number;
  invoicedAmount: number;
  discountAmount: number;
  operatingBalance: number;
  collectedAmount: number;
  netCashFlow: number;
  paymentCount: number;
  refundAmount: number;
  refundCount: number;
  outstandingAmount: number;
  outstandingInvoiceCount: number;
  pendingReceiptAmount: number;
  pendingReceiptCount: number;
  rejectedReceiptAmount: number;
  rejectedReceiptCount: number;
  rejectedReceipts: RejectedReceipt[];
  approvedExpenseAmount: number;
  approvedExpenseCount: number;
  paidExpenseAmount: number;
  paidExpenseCount: number;
  pendingApprovalExpenseAmount: number;
  pendingApprovalExpenseCount: number;
  expenseCategorySummary: ExpenseCategorySummary[];
  expenses: ExpenseRow[];
  pendingReceipts: PendingReceipt[];
  paymentMethodSummary: PaymentMethodSummary[];
  dailyPayments: DailyPayment[];
  monthlyPayments: MonthlyPayment[];
  monthlyFinancials: MonthlyFinancial[];
  serviceRevenue: ServiceRevenue[];
  studentBalances: StudentBalance[];
  outstandingInvoices: OutstandingInvoice[];
  payments: PaymentRow[];
  refunds: RefundRow[];
};

const money = (value: number) =>
  new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 }).format(value);

const dateText = (value: string) => ShamsiDateOnly(value);
const expenseCategoryLabel = (category: number) => ({1:"اجاره",2:"آب، برق، گاز و اینترنت",3:"حقوق و دستمزد",4:"تجهیزات و لوازم",5:"تعمیر و نگهداری",6:"تبلیغات و بازاریابی",7:"ملزومات مصرفی",8:"حمل‌ونقل",9:"مالیات و عوارض",10:"سایر"} as Record<number,string>)[category] ?? "سایر";
const expenseStatusLabel = (status: number) => ({1:"پیش‌نویس",2:"در انتظار تأیید",3:"تأییدشده",4:"نیازمند اصلاح",5:"پرداخت‌شده",6:"لغوشده"} as Record<number,string>)[status] ?? "نامشخص";


const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const monthAgo = () => {
  const date = new Date();
  date.setDate(date.getDate() - 29);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

function SummaryCard({ title, value, icon: Icon, hint }: { title: string; value: number; icon: typeof Wallet; hint: string }) {
  return (
    <article className="rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm  ">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-content-muted ">{title}</p>
          <p className="mt-3 text-2xl font-bold text-content-primary dark:text-content-primary">{money(value)}</p>
          <p className="mt-1 text-xs text-content-muted">{hint}</p>
        </div>
        <span className="rounded-xl bg-elf/10 p-3 text-elf"><Icon size={22} /></span>
      </div>
    </article>
  );
}

export default function FinancialReportsPage() {
  const [fromDate, setFromDate] = useState(monthAgo);
  const [toDate, setToDate] = useState(today);
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams({ fromDate, toDate });
      const result = await apiFetch<ReportData>(`/api/FinancialReports/summary?${query.toString()}`);
      setReport(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت گزارش مالی ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => { void load(); }, [load]);

  const exportCsv = () => {
    if (!report) return;
    const rows: (string | number | null | undefined)[][] = [
      ["نوع رکورد", "تاریخ", "شناسه فاکتور", "هنرجو", "مبلغ", "روش پرداخت", "شماره پیگیری", "وضعیت", "توضیحات"],
      ...report.payments.map(row => ["دریافت موفق", dateText(row.paymentDate), row.invoiceId, "", row.amount, row.paymentMethodName, row.referenceNumber, "تأییدشده", row.note]),
      ...report.pendingReceipts.map(row => ["رسید در انتظار", dateText(row.transactionDate), "", "", row.amount, row.paymentMethodName, row.referenceNumber, "در انتظار بررسی", `شناسه پرداخت: ${row.paymentId}`]),
      ...report.rejectedReceipts.map(row => ["رسید ردشده", dateText(row.transactionDate), row.invoiceId, row.studentName, row.amount, row.paymentMethodName, row.referenceNumber, "ردشده", row.rejectionReason]),
      ...report.outstandingInvoices.map(row => ["فاکتور تسویه‌نشده", dateText(row.invoiceDate), row.invoiceId, row.studentName, row.remainingAmount, "", "", "دارای مانده", `مبلغ کل: ${row.totalAmount}؛ پرداخت‌شده: ${row.paidAmount}`]),
      ...report.refunds.map(row => ["بازپرداخت موفق", dateText(row.transactionDate), "", "", row.amount, "", row.referenceNumber, "موفق", `شناسه پرداخت: ${row.paymentId}؛ ${row.description ?? ""}`]),
      ...report.expenses.map(row => ["هزینه", dateText(row.expenseDate), "", "", row.amount, "", "", expenseStatusLabel(row.status), `${row.title}؛ ${expenseCategoryLabel(row.category)}`]),
    ];
    const escapeCell = (value: string | number | null | undefined) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = "\uFEFF" + rows.map(row => row.map(escapeCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `charbagh-financial-report-${fromDate}-${toDate}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const maxDaily = useMemo(
    () => Math.max(1, ...(report?.dailyPayments.map(item => item.amount) ?? [])),
    [report],
  );
  const maxMonthly = useMemo(
    () => Math.max(1, ...(report?.monthlyPayments.map(item => item.amount) ?? [])),
    [report],
  );
  const maxService = useMemo(
    () => Math.max(1, ...(report?.serviceRevenue.map(item => item.amount) ?? [])),
    [report],
  );
  const maxMonthlyFinancial = useMemo(
    () => Math.max(1, ...(report?.monthlyFinancials.flatMap(item => [
      item.invoicedAmount, item.approvedExpenseAmount, item.collectedAmount, item.paidExpenseAmount,
    ]) ?? [])),
    [report],
  );

  return (
    <main dir="rtl" className="mx-auto w-full max-w-[1600px] space-y-6 px-3 py-6 sm:px-5 lg:px-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content-primary dark:text-content-primary">گزارش‌های مالی</h1>
          <p className="mt-1 text-sm text-content-muted">نمای کلی درآمد، وصول مطالبات و وضعیت بدهی هنرجویان</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportCsv} disabled={!report || loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf disabled:cursor-not-allowed disabled:opacity-50">
            <FileSpreadsheet size={16} /> خروجی CSV
          </button>
          <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf disabled:cursor-not-allowed disabled:opacity-50">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> بروزرسانی گزارش
          </button>
        </div>
      </header>

      <section className="flex flex-col gap-3 rounded-2xl border border-border-default bg-surface-raised p-4 sm:flex-row sm:items-end sm:p-5">
        <label className="flex-1 space-y-1.5 text-sm">
          <span className="text-content-secondary ">از تاریخ</span>
          <ShamsiDatePicker initialDate={fromDate} maxDate={toDate} onChange={setFromDate} />
        </label>
        <label className="flex-1 space-y-1.5 text-sm">
          <span className="text-content-secondary ">تا تاریخ</span>
          <ShamsiDatePicker initialDate={toDate} minDate={fromDate} maxDate={today()} onChange={setToDate} />
        </label>
        <button type="button" onClick={() => void load()} disabled={loading || !fromDate || !toDate} className="min-h-11 rounded-xl bg-elf px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50">اعمال بازه</button>
      </section>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl bg-status-danger-bg p-4 text-sm text-status-danger dark:bg-status-danger-bg dark:text-status-danger"><AlertCircle size={18} className="mt-0.5 shrink-0" />{error}</div>}

      {loading && !report ? <div className="rounded-2xl border border-border-default bg-surface-raised p-12 text-center text-sm text-content-muted  ">در حال دریافت گزارش...</div> : report && <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-7">
          <SummaryCard title="مبلغ فاکتورهای قطعی" value={report.invoicedAmount} icon={ReceiptText} hint={`${money(report.invoiceCount)} فاکتور`} />
          <SummaryCard title="وصول خالص" value={report.collectedAmount} icon={CircleDollarSign} hint="پس از کسر بازپرداخت‌ها" />
          <SummaryCard title="بازپرداخت‌ها" value={report.refundAmount} icon={RefreshCw} hint={`${money(report.refundCount)} بازپرداخت موفق`} />
          <SummaryCard title="مانده مطالبات" value={report.outstandingAmount} icon={Wallet} hint={`${money(report.outstandingInvoiceCount)} فاکتور باز`} />
          <SummaryCard title="مجموع تخفیف‌ها" value={report.discountAmount} icon={ReceiptText} hint="روی فاکتورهای قطعی بازه" />
          <SummaryCard title="دریافت در انتظار تأیید" value={report.pendingReceiptAmount} icon={CircleDollarSign} hint={`${money(report.pendingReceiptCount)} تراکنش در انتظار`} />
          <SummaryCard title="رسیدهای ردشده" value={report.rejectedReceiptAmount} icon={AlertCircle} hint={`${money(report.rejectedReceiptCount)} رسید ردشده در بازه`} />
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard title="هزینه‌های تأییدشده" value={report.approvedExpenseAmount} icon={Wallet} hint={`${money(report.approvedExpenseCount)} هزینه در تاریخ وقوع`} />
          <SummaryCard title="پرداخت واقعی هزینه‌ها" value={report.paidExpenseAmount} icon={CircleDollarSign} hint={`${money(report.paidExpenseCount)} هزینه پرداخت‌شده در بازه`} />
          <SummaryCard title="هزینه‌های در انتظار تأیید" value={report.pendingApprovalExpenseAmount} icon={AlertCircle} hint={`${money(report.pendingApprovalExpenseCount)} مورد؛ خارج از هزینه قطعی`} />
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <SummaryCard title="مازاد فاکتورهای قطعی پس از هزینه‌ها" value={report.operatingBalance} icon={TrendingUp} hint="فاکتورهای قطعی منهای هزینه‌های تأییدشده؛ نه سود حسابداری" />
          <SummaryCard title="جریان نقدی خالص" value={report.netCashFlow} icon={Activity} hint="وصول موفق منهای بازپرداخت و هزینه‌های پرداخت‌شده" />
        </section>

        <section className="rounded-2xl border border-border-default bg-surface-raised p-5">
          <h2 className="font-bold text-content-primary">مقایسه ماهانه عملکرد مالی و جریان نقدی</h2>
          <p className="mt-1 text-xs text-content-muted">مبالغ فاکتور و هزینه بر اساس تاریخ وقوع؛ جریان نقدی بر اساس تاریخ دریافت و پرداخت واقعی</p>
          {report.monthlyFinancials.length === 0 ? <p className="py-8 text-center text-sm text-content-muted">داده مالی برای این بازه وجود ندارد.</p> :
            <div className="mt-5 space-y-5">{report.monthlyFinancials.map(item => <div key={item.month} className="rounded-xl bg-surface-subtle p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-content-primary">{ShamsiMonth(item.month)}</h3>
                <span className={item.netCashFlow >= 0 ? "text-sm font-semibold text-status-success" : "text-sm font-semibold text-status-danger"}>جریان نقدی: {money(item.netCashFlow)}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex justify-between gap-2 text-xs"><span className="text-content-muted">فاکتورهای قطعی</span><strong>{money(item.invoicedAmount)}</strong></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-elf" style={{ width: `${Math.max(0, item.invoicedAmount) / maxMonthlyFinancial * 100}%` }} /></div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between gap-2 text-xs"><span className="text-content-muted">هزینه‌های تأییدشده</span><strong>{money(item.approvedExpenseAmount)}</strong></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-status-warning-bg" style={{ width: `${Math.max(0, item.approvedExpenseAmount) / maxMonthlyFinancial * 100}%` }} /></div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between gap-2 text-xs"><span className="text-content-muted">وصول خالص</span><strong>{money(item.collectedAmount)}</strong></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-elf" style={{ width: `${Math.max(0, item.collectedAmount) / maxMonthlyFinancial * 100}%` }} /></div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between gap-2 text-xs"><span className="text-content-muted">پرداخت هزینه‌ها</span><strong>{money(item.paidExpenseAmount)}</strong></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-status-warning-bg" style={{ width: `${Math.max(0, item.paidExpenseAmount) / maxMonthlyFinancial * 100}%` }} /></div>
                </div>
              </div>
              <p className="mt-3 text-xs text-content-secondary">مازاد فاکتورهای قطعی پس از هزینه‌های تأییدشده: {money(item.operatingBalance)}</p>
            </div>)}</div>}
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-border-default bg-surface-raised p-5">
            <h2 className="font-bold text-content-primary">هزینه‌های تأییدشده به تفکیک دسته‌بندی</h2>
            <p className="mt-1 text-xs text-content-muted">هزینه‌های تأییدشده و پرداخت‌شده بر اساس تاریخ وقوع</p>
            {report.expenseCategorySummary.length === 0 ? <p className="py-8 text-center text-sm text-content-muted">هزینه تأییدشده‌ای در این بازه ثبت نشده است.</p> :
              <div className="mt-4 space-y-3">{report.expenseCategorySummary.map(item => <div key={item.category} className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle p-3">
                <div><p className="text-sm font-medium text-content-primary">{expenseCategoryLabel(item.category)}</p><p className="mt-1 text-xs text-content-muted">{money(item.count)} مورد</p></div>
                <p className="font-semibold text-content-primary">{money(item.amount)}</p>
              </div>)}</div>}
          </div>
          <div className="rounded-2xl border border-border-default bg-surface-raised p-5">
            <h2 className="font-bold text-content-primary">آخرین هزینه‌های بازه</h2>
            {report.expenses.length === 0 ? <p className="py-8 text-center text-sm text-content-muted">هزینه‌ای در این بازه وجود ندارد.</p> :
              <div className="mt-4 max-h-[360px] space-y-2 overflow-auto">{report.expenses.map(item => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle p-3">
                <div className="min-w-0"><p className="truncate text-sm font-medium text-content-primary">{item.title}</p><p className="mt-1 text-xs text-content-muted">{dateText(item.expenseDate)} · {expenseCategoryLabel(item.category)} · {expenseStatusLabel(item.status)}</p></div>
                <p className="shrink-0 font-semibold text-content-primary">{money(item.amount)}</p>
              </div>)}</div>}
          </div>
        </section>

        <section className="rounded-2xl border border-border-default bg-surface-raised p-5  ">
          <h2 className="font-bold text-content-primary dark:text-content-primary">روند وصول ماهانه</h2>
          <p className="mt-1 text-xs text-content-muted">تجمیع جریان نقدی خالص بر اساس ماه تقویمی</p>
          {report.monthlyPayments.length === 0 ? <p className="py-10 text-center text-sm text-content-muted">در این بازه پرداختی ثبت نشده است.</p> :
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{report.monthlyPayments.map(item => <div key={item.month} className="rounded-xl bg-surface-subtle p-3 ">
              <div className="flex items-center justify-between gap-2 text-sm"><span className="text-content-secondary ">{ShamsiMonth(item.month)}</span><span className="font-semibold">{money(item.amount)}</span></div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-muted "><div className="h-full rounded-full bg-elf" style={{ width: `${item.amount / maxMonthly * 100}%` }} /></div>
              <p className="mt-1 text-[11px] text-content-muted">{money(item.count)} رویداد مالی</p>
            </div>)}</div>}
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-border-default bg-surface-raised p-5">
            <h2 className="font-bold text-content-primary">وصول به تفکیک روش پرداخت</h2>
            <p className="mt-1 text-xs text-content-muted">فقط دریافت‌های موفق و قطعی در بازه انتخابی</p>
            {report.paymentMethodSummary.length === 0 ? <p className="py-8 text-center text-sm text-content-muted">دریافت قطعی در این بازه ثبت نشده است.</p> :
              <div className="mt-4 space-y-3">{report.paymentMethodSummary.map(item => <div key={item.paymentMethodName} className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle p-3">
                <div><p className="text-sm font-medium text-content-primary">{item.paymentMethodName}</p><p className="mt-1 text-xs text-content-muted">{money(item.count)} پرداخت موفق</p></div>
                <p className="font-semibold text-content-primary">{money(item.amount)}</p>
              </div>)}</div>}
          </div>
          <div className="rounded-2xl border border-border-default bg-surface-raised p-5">
            <h2 className="font-bold text-content-primary">دریافت‌های در انتظار تأیید</h2>
            <p className="mt-1 text-xs text-content-muted">این مبالغ در وصول خالص محاسبه نشده‌اند.</p>
            {report.pendingReceipts.length === 0 ? <p className="py-8 text-center text-sm text-content-muted">تراکنش در انتظاری وجود ندارد.</p> :
              <div className="mt-4 max-h-[360px] space-y-2 overflow-auto">{report.pendingReceipts.map(item => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle p-3">
                <div><p className="text-sm font-medium text-content-primary">{item.paymentMethodName}</p><p className="mt-1 text-xs text-content-muted">{dateText(item.transactionDate)} · {item.referenceNumber || "بدون شماره پیگیری"}</p></div>
                <p className="font-semibold text-content-secondary">{money(item.amount)}</p>
              </div>)}</div>}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised">
          <div className="border-b border-border-default p-4">
            <h2 className="font-bold text-content-primary">رسیدهای ردشده در بازه انتخابی</h2>
            <p className="mt-1 text-xs text-content-muted">این مبالغ وصول نشده‌اند و در مانده فاکتور باقی می‌مانند؛ دلیل رد برای پیگیری نمایش داده می‌شود.</p>
          </div>
          {report.rejectedReceipts.length === 0 ? <p className="p-8 text-center text-sm text-content-muted">رسید ردشده‌ای در این بازه وجود ندارد.</p> :
            <div role="region" aria-label="جدول رسیدهای ردشده" tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/30">
              <table className="w-full min-w-[760px] text-right text-sm">
                <thead className="bg-surface-subtle text-xs text-content-muted"><tr><th className="px-4 py-3">تاریخ</th><th className="px-4 py-3">هنرجو</th><th className="px-4 py-3">فاکتور</th><th className="px-4 py-3">مبلغ</th><th className="px-4 py-3">روش پرداخت</th><th className="px-4 py-3">شماره پیگیری</th><th className="px-4 py-3">دلیل رد</th></tr></thead>
                <tbody className="divide-y divide-border-default">{report.rejectedReceipts.map(row => <tr key={row.id}>
                  <td className="px-4 py-3 whitespace-nowrap">{dateText(row.transactionDate)}</td>
                  <td className="px-4 py-3">{row.studentName}</td>
                  <td className="px-4 py-3 font-mono text-xs"><Link href={`/dashboard/invoices/${row.invoiceId}`} className="text-elf hover:underline" title="مشاهده جزئیات فاکتور">{row.invoiceId}</Link></td>
                  <td className="px-4 py-3 font-semibold text-status-danger">{money(row.amount)}</td>
                  <td className="px-4 py-3">{row.paymentMethodName}</td>
                  <td className="px-4 py-3">{row.referenceNumber || "—"}</td>
                  <td className="px-4 py-3 whitespace-normal">{row.rejectionReason || "دلیلی ثبت نشده است"}</td>
                </tr>)}</tbody>
              </table>
            </div>}
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-border-default bg-surface-raised p-5  ">
            <h2 className="font-bold text-content-primary dark:text-content-primary">روند وصول روزانه</h2>
            <p className="mt-1 text-xs text-content-muted">مجموع پرداخت‌هایی که در هر روز ثبت شده‌اند</p>
            {report.dailyPayments.length === 0 ? <p className="py-10 text-center text-sm text-content-muted">در این بازه پرداختی ثبت نشده است.</p> :
              <div className="mt-5 space-y-3">{report.dailyPayments.map(item => <div key={item.date} className="grid grid-cols-1 items-center gap-1 text-xs sm:grid-cols-[92px_minmax(0,1fr)_110px] sm:gap-3">
                <span className="text-content-muted">{dateText(item.date)}</span>
                <div className="h-3 overflow-hidden rounded-full bg-surface-subtle "><div className="h-full rounded-full bg-elf" style={{ width: `${Math.max(2, item.amount / maxDaily * 100)}%` }} /></div>
                <span className="text-left font-medium text-content-secondary ">{money(item.amount)}</span>
              </div>)}</div>}
          </div>
          <div className="rounded-2xl border border-border-default bg-surface-raised p-5  ">
            <h2 className="font-bold text-content-primary dark:text-content-primary">مبلغ خدمات به تفکیک شرح</h2>
            <p className="mt-1 text-xs text-content-muted">مبلغ خالص ردیف‌ها پس از تخصیص متناسب تخفیف فاکتور</p>
            {report.serviceRevenue.length === 0 ? <p className="py-10 text-center text-sm text-content-muted">اطلاعاتی برای نمایش وجود ندارد.</p> :
              <div className="mt-5 space-y-4">{report.serviceRevenue.map(item => <div key={item.serviceName}>
                <div className="mb-1 flex justify-between gap-3 text-sm"><span className="text-content-secondary ">{item.serviceName}</span><span className="font-semibold text-content-primary dark:text-content-primary">{money(item.amount)}</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-surface-subtle "><div className="h-full rounded-full bg-elf" style={{ width: `${item.amount / maxService * 100}%` }} /></div>
                <p className="mt-1 text-[11px] text-content-muted">{money(item.quantity)} واحد</p>
              </div>)}</div>}
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised  ">
            <div className="border-b border-border-default p-4 "><h2 className="font-bold text-content-primary dark:text-content-primary">بدهکارترین هنرجویان</h2><p className="mt-1 text-xs text-content-muted">مانده تمام فاکتورهای باز هر هنرجو</p></div>
            {report.studentBalances.length === 0 ? <p className="p-8 text-center text-sm text-content-muted">هنرجوی بدهکار وجود ندارد.</p> : <div role="region" aria-label="جدول بدهکارترین هنرآموزان" tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/30"><table className="w-full min-w-[420px] text-right text-sm"><thead className="bg-surface-subtle text-xs text-content-muted "><tr><th className="px-4 py-3">هنرجو</th><th className="px-4 py-3">فاکتور باز</th><th className="px-4 py-3">مانده بدهی</th></tr></thead><tbody className="divide-y divide-border-default">{report.studentBalances.map(row => <tr key={row.studentId}><td className="px-4 py-3 text-content-primary ">{row.studentName}</td><td className="px-4 py-3">{money(row.invoiceCount)}</td><td className="px-4 py-3 font-semibold text-status-danger">{money(row.remainingAmount)}</td></tr>)}</tbody></table></div>}
          </div>
          <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised  ">
            <div className="border-b border-border-default p-4 "><h2 className="font-bold text-content-primary dark:text-content-primary">فاکتورهای تسویه‌نشده</h2><p className="mt-1 text-xs text-content-muted">فاکتورهای پرداخت‌نشده یا دارای پرداخت ناقص</p></div>
            {report.outstandingInvoices.length === 0 ? <p className="p-8 text-center text-sm text-content-muted">فاکتور تسویه‌نشده‌ای وجود ندارد.</p> : <div role="region" aria-label="جدول فاکتورهای تسویه‌نشده" tabIndex={0} className="max-h-[420px] overflow-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/30"><table className="w-full min-w-[500px] text-right text-sm"><thead className="sticky top-0 bg-surface-subtle text-xs text-content-muted "><tr><th className="px-4 py-3">هنرجو</th><th className="px-4 py-3">تاریخ</th><th className="px-4 py-3">مانده</th><th className="px-4 py-3">جزئیات</th></tr></thead><tbody className="divide-y divide-border-default">{report.outstandingInvoices.map(row => <tr key={row.invoiceId}><td className="px-4 py-3 text-content-primary ">{row.studentName}</td><td className="px-4 py-3 text-content-muted">{dateText(row.invoiceDate)}</td><td className="px-4 py-3 font-semibold text-status-danger">{money(row.remainingAmount)}</td><td className="px-4 py-3"><Link href={`/dashboard/invoices/${row.invoiceId}`} className="font-semibold text-elf hover:underline">جزئیات فاکتور</Link></td></tr>)}</tbody></table></div>}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised  ">
          <div className="border-b border-border-default p-4 "><h2 className="font-bold text-content-primary dark:text-content-primary">پرداخت‌های بازه انتخابی</h2><p className="mt-1 text-xs text-content-muted">مبنای محاسبه مبلغ وصول‌شده در این گزارش</p></div>
          {report.payments.length === 0 ? <p className="p-8 text-center text-sm text-content-muted">پرداختی در این بازه ثبت نشده است.</p> : <div role="region" aria-label="جدول پرداخت‌های بازه انتخابی" tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/30"><table className="w-full min-w-[620px] text-right text-sm"><thead className="bg-surface-subtle text-xs text-content-muted "><tr><th className="px-4 py-3">تاریخ پرداخت</th><th className="px-4 py-3">شناسه فاکتور</th><th className="px-4 py-3">مبلغ</th><th className="px-4 py-3">روش پرداخت</th><th className="px-4 py-3">شماره پیگیری</th><th className="px-4 py-3">توضیحات</th></tr></thead><tbody className="divide-y divide-border-default">{report.payments.map(row => <tr key={row.id}><td className="px-4 py-3">{dateText(row.paymentDate)}</td><td className="px-4 py-3 font-mono text-xs"><Link href={`/dashboard/invoices/${row.invoiceId}`} className="text-elf hover:underline" title="مشاهده جزئیات فاکتور">{row.invoiceId}</Link></td><td className="px-4 py-3 font-semibold">{money(row.amount)}</td><td className="px-4 py-3">{row.paymentMethodName}</td><td className="px-4 py-3">{row.referenceNumber || "—"}</td><td className="px-4 py-3">{row.note || "—"}</td></tr>)}</tbody></table></div>}
        </section>
        <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised  ">
          <div className="border-b border-border-default p-4 "><h2 className="font-bold text-content-primary dark:text-content-primary">بازپرداخت‌های موفق</h2><p className="mt-1 text-xs text-content-muted">این مبالغ از وصول خالص و روند جریان نقدی کسر شده‌اند</p></div>
          {report.refunds.length === 0 ? <p className="p-8 text-center text-sm text-content-muted">بازپرداخت موفقی در این بازه ثبت نشده است.</p> : <div role="region" aria-label="جدول بازپرداخت‌های موفق" tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/30"><table className="w-full min-w-[560px] text-right text-sm"><thead className="bg-surface-subtle text-xs text-content-muted "><tr><th className="px-4 py-3">تاریخ بازپرداخت</th><th className="px-4 py-3">شناسه پرداخت</th><th className="px-4 py-3">مبلغ</th><th className="px-4 py-3">شماره پیگیری</th><th className="px-4 py-3">شرح</th></tr></thead><tbody className="divide-y divide-border-default">{report.refunds.map(row => <tr key={row.id}><td className="px-4 py-3">{dateText(row.transactionDate)}</td><td className="px-4 py-3 font-mono text-xs">{row.paymentId}</td><td className="px-4 py-3 font-semibold text-status-danger">{money(row.amount)}</td><td className="px-4 py-3">{row.referenceNumber || "—"}</td><td className="px-4 py-3">{row.description || "—"}</td></tr>)}</tbody></table></div>}
        </section>
        <p className="text-xs leading-6 text-content-muted">مبالغ بر اساس واحد پولی ذخیره‌شده در سامانه نمایش داده می‌شوند. فاکتورهای پیش‌نویس و لغوشده از مبلغ فاکتورهای قطعی و خدمات حذف شده‌اند. بازپرداخت‌های موفق از وصول خالص کسر می‌شوند. دریافت‌های در انتظار تأیید و رسیدهای ردشده در وصول خالص محاسبه نمی‌شوند و مانده فاکتور را کاهش نمی‌دهند. گزارش به شعبه فعال محدود است. مازاد فاکتورهای قطعی پس از هزینه‌های تأییدشده یک شاخص عملیاتی است و سود حسابداری محسوب نمی‌شود؛ جریان نقدی خالص نیز فقط دریافت‌های موفق پس از کسر بازپرداخت‌ها و هزینه‌های واقعاً پرداخت‌شده را نشان می‌دهد. مانده مطالبات و بدهی هنرجویان، وضعیت فعلی تمام فاکتورهای باز را نشان می‌دهد و به بازه تاریخ محدود نیست.</p>
      </>}
    </main>
  );
}
