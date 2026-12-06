"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

type Assignment = {
  id: string;
  studentId: string;
  teacherId: string;
  bookId: string;
  instrumentId: string;
  startDate: string;
  endDate: string | null;
  sessionFee: number;
  paymentPlan: number;
  notes: string | null;
  status: number;
};

type LearningCard = Assignment & { bookTitle: string; instrumentName: string };

const statusLabels: Record<number, string> = { 1: "فعال", 2: "معلق", 3: "تکمیل‌شده", 4: "لغوشده" };
const paymentLabels: Record<number, string> = { 1: "پرداخت هر جلسه", 2: "پیش‌پرداخت", 3: "ماهانه", 4: "بسته‌ای" };
const unwrap = <T,>(value: unknown): T[] => {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object" && Array.isArray((value as { $values?: unknown[] }).$values)) return (value as { $values: T[] }).$values;
  return [];
};

export default function MyLearningPage() {
  const { id } = useParams<{ id: string }>();
  const [items, setItems] = useState<LearningCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await apiFetch<unknown>("/api/Profile/learning");
        const assignments = unwrap<Assignment>(response);
        const cards = await Promise.all(assignments.map(async (assignment) => {
          const [book, instrument] = await Promise.all([
            apiFetch<{ title?: string }>(`/api/Books/${assignment.bookId}`).catch(() => null),
            apiFetch<{ name?: string }>(`/api/Instruments/${assignment.instrumentId}`).catch(() => null),
          ]);
          return {
            ...assignment,
            bookTitle: book?.title ?? "کتاب آموزشی",
            instrumentName: instrument?.name ?? "ساز ثبت‌شده",
          };
        }));
        if (active) setItems(cards);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "دریافت برنامه‌های آموزشی ناموفق بود.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  return (
    <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6">
      <header>
        <h1 className="text-2xl font-bold text-content-primary">آموزش من</h1>
        <p className="mt-1 text-sm text-content-muted">تخصیص‌های آموزشی مرتبط با حساب کاربری شما</p>
      </header>
      {loading ? <p className="py-12 text-center text-content-muted">در حال دریافت اطلاعات آموزشی...</p> : items.length === 0 ? (
        <section className="rounded-2xl border border-border-default bg-surface-raised p-10 text-center">
          <h2 className="font-semibold">تخصیص آموزشی فعالی برای حساب شما ثبت نشده است.</h2>
          <p className="mt-2 text-sm text-content-muted">پس از ثبت تخصیص توسط آموزشگاه، اطلاعات آن در این بخش نمایش داده می‌شود.</p>
        </section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-bold text-content-primary">{item.bookTitle}</h2>
                <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-content-secondary">{statusLabels[item.status] ?? "نامشخص"}</span>
              </div>
              <p className="mt-2 text-sm text-content-secondary">ساز: {item.instrumentName}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-xs text-content-muted">تاریخ شروع</dt><dd className="mt-1">{ShamsiDateOnly(item.startDate)}</dd></div>
                <div><dt className="text-xs text-content-muted">تاریخ پایان</dt><dd className="mt-1">{ShamsiDateOnly(item.endDate)}</dd></div>
                <div><dt className="text-xs text-content-muted">هزینه هر جلسه</dt><dd className="mt-1">{item.sessionFee.toLocaleString("fa-IR")}</dd></div>
                <div><dt className="text-xs text-content-muted">روش پرداخت</dt><dd className="mt-1">{paymentLabels[item.paymentPlan] ?? "—"}</dd></div>
              </dl>
              <Link href={`/user/profile/${id}/courses/${item.id}/View`} className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-elf px-4 py-3 text-sm font-semibold text-white">جزئیات تخصیص</Link>
            </article>
          ))}
        </div>
      )}
      <Link href="/user/profile" className="inline-flex text-sm text-content-muted hover:text-content-primary">بازگشت به پروفایل</Link>
    </main>
  );
}
