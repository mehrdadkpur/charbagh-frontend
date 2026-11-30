"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";
import type { CmsContact } from "@/lib/contentTypes";
import { ShamsiDate } from "@/lib/shamsiDate";

const statusLabels: Record<number, string> = {
  1: "جدید",
  2: "در حال پیگیری",
  3: "پاسخ داده‌شده",
  4: "بسته‌شده",
};

const statusStyles: Record<number, string> = {
  1: "bg-status-warning-bg text-status-warning",
  2: "bg-status-info-bg text-status-info",
  3: "bg-status-success-bg text-status-success",
  4: "bg-surface-muted text-content-secondary",
};

const nextAction: Record<number, { path: string; label: string }> = {
  1: { path: "processing", label: "شروع پیگیری" },
  2: { path: "reply", label: "ثبت پاسخ" },
  3: { path: "close", label: "بستن درخواست" },
  4: { path: "reopen", label: "بازگشایی" },
};

export default function GuidancesPage() {
  const [contacts, setContacts] = useState<CmsContact[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    try {
      setContacts(await apiFetch<CmsContact[]>("/api/Contacts"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "دریافت درخواست‌ها ناموفق بود.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(
    () =>
      contacts.filter((contact) =>
        `${contact.fullName} ${contact.mobile}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [contacts, search],
  );

  const changeStatus = async (contact: CmsContact) => {
    const action = nextAction[contact.status];
    if (!action) return;

    setBusyId(contact.id);
    try {
      const updated = await apiFetch<CmsContact>(
        `/api/Contacts/${contact.id}/${action.path}`,
        { method: "PATCH" },
      );
      setContacts((current) =>
        current.map((item) => (item.id === contact.id ? updated : item)),
      );
      toast.success("وضعیت درخواست بروزرسانی شد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تغییر وضعیت ناموفق بود.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main
      dir="rtl"
      aria-labelledby="guidances-title"
      className="mx-auto mt-6 w-full max-w-7xl space-y-5 px-3 pb-10 sm:px-4"
    >
      <header className="space-y-2">
        <h1 id="guidances-title" className="text-xl font-bold text-content-primary sm:text-2xl">
          درخواست‌های پشتیبانی و مشاوره
        </h1>
        <p className="text-sm leading-6 text-content-muted">
          درخواست‌های ثبت‌شده را بررسی کنید و وضعیت پیگیری هر مورد را به‌روزرسانی کنید.
        </p>
      </header>

      <div className="max-w-xl">
        <label htmlFor="guidances-search" className="mb-2 block text-sm font-medium text-content-secondary">
          جست‌وجوی درخواست‌ها
        </label>
        <input
          id="guidances-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="نام یا شماره همراه"
          aria-controls="guidances-table"
          className="min-h-11 w-full rounded-xl border border-border-default bg-surface-raised p-3 text-content-primary placeholder:text-content-muted focus:border-elf focus:outline-none focus:ring-4 focus:ring-elf/10"
        />
      </div>

      {loading ? (
        <p role="status" aria-live="polite" className="rounded-xl border border-border-default bg-surface-raised px-4 py-10 text-center text-content-muted">
          در حال دریافت درخواست‌ها...
        </p>
      ) : filtered.length === 0 ? (
        <p role="status" aria-live="polite" className="rounded-xl border border-border-default bg-surface-raised px-4 py-10 text-center text-content-muted">
          {search ? "درخواستی با این مشخصات پیدا نشد." : "هنوز درخواستی ثبت نشده است."}
        </p>
      ) : (
        <div
          role="region"
          aria-label="فهرست درخواست‌های پشتیبانی"
          tabIndex={0}
          className="overflow-x-auto rounded-xl border border-border-default bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/40"
        >
          <table id="guidances-table" className="w-full min-w-[720px] text-sm">
            <caption className="sr-only">فهرست درخواست‌های پشتیبانی و مشاوره</caption>
            <thead className="bg-surface-subtle text-content-secondary">
              <tr>
                <th scope="col" className="p-3 text-right font-semibold">نام و نام خانوادگی</th>
                <th scope="col" className="p-3 text-right font-semibold">موبایل</th>
                <th scope="col" className="p-3 text-right font-semibold">تاریخ ثبت</th>
                <th scope="col" className="p-3 text-right font-semibold">وضعیت</th>
                <th scope="col" className="p-3 text-center font-semibold">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((contact) => {
                const action = nextAction[contact.status];
                const isBusy = busyId === contact.id;

                return (
                  <tr key={contact.id} className="border-t border-border-default transition-colors hover:bg-surface-subtle">
                    <th scope="row" className="p-3 text-right font-medium text-content-primary">
                      {contact.fullName}
                    </th>
                    <td className="p-3 text-content-secondary" dir="ltr">{contact.mobile}</td>
                    <td className="p-3 text-content-secondary">{ShamsiDate(contact.createdAt)}</td>
                    <td className="p-3">
                      <span className={`inline-flex min-h-7 items-center rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[contact.status] ?? "bg-surface-muted text-content-secondary"}`}>
                        {statusLabels[contact.status] ?? "نامشخص"}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        disabled={isBusy || !action}
                        onClick={() => void changeStatus(contact)}
                        aria-label={action ? `${action.label} برای ${contact.fullName}` : `بدون عملیات برای ${contact.fullName}`}
                        className="min-h-11 min-w-28 rounded-lg bg-elf px-3 py-2 text-sm font-medium text-white transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isBusy ? "در حال ثبت..." : action?.label ?? "—"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-content-muted" role="status" aria-live="polite">
        {filtered.length} مورد از {contacts.length} درخواست
      </p>
    </main>
  );
}
