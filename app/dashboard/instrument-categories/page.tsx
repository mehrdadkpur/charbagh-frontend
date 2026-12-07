"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, FolderTree, Plus, RefreshCw, Search, X, Tags } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { useCurrentPermissions } from "@/lib/useCurrentPermissions";

type InstrumentCategory = {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
};

function toRows(value: unknown): InstrumentCategory[] {
  if (Array.isArray(value)) return value as InstrumentCategory[];
  if (!value || typeof value !== "object") return [];
  const data = value as { items?: unknown; data?: unknown; $values?: unknown };
  if (Array.isArray(data.items)) return data.items as InstrumentCategory[];
  if (Array.isArray(data.data)) return data.data as InstrumentCategory[];
  if (Array.isArray(data.$values)) return data.$values as InstrumentCategory[];
  return [];
}

export default function InstrumentCategoriesPage() {
  const [items, setItems] = useState<InstrumentCategory[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const { can, loading: permissionsLoading } = useCurrentPermissions();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(toRows(await apiFetch<unknown>("/api/InstrumentCategories")));
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت دسته‌بندی‌ها ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load, retry]);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("fa");
    return items.filter((item) => {
      const matchesQuery = !q || [item.name, item.description]
        .some((value) => String(value ?? "").toLocaleLowerCase("fa").includes(q));
      const matchesStatus = status === "all" ||
        (status === "active" ? item.isActive : !item.isActive);
      return matchesQuery && matchesStatus;
    });
  }, [items, query, status]);

  const activeCount = items.filter((item) => item.isActive).length;
  const inactiveCount = items.length - activeCount;
  const canCreate = !permissionsLoading && can("InstrumentCategories", ["Create"]);

  return (
    <main dir="rtl" className="mx-auto w-full max-w-[1500px] space-y-6 px-3 py-6 sm:px-5 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-content-muted">
            <Link href="/dashboard" className="transition hover:text-elf">داشبورد</Link>
            <span>/</span><span className="text-content-primary dark:text-content-primary">دسته‌بندی سازها</span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-elf/10 text-elf"><Tags size={24}/></span>
            <div>
              <h1 className="text-2xl font-bold text-content-primary dark:text-content-primary">مدیریت دسته‌بندی سازها</h1>
              <p className="mt-1 text-sm text-content-muted">برای مشاهده اطلاعات کامل هر دسته‌بندی، نام آن را انتخاب کنید.</p>
            </div>
          </div>
        </div>
        {canCreate && <Link href="/dashboard/instrument-categories/add" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20"><Plus size={17}/>افزودن دسته‌بندی</Link>}
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm dark:bg-surface-page">
          <p className="text-sm text-content-muted">کل دسته‌بندی‌ها</p><p className="mt-2 text-2xl font-bold text-content-primary dark:text-content-primary">{items.length.toLocaleString("fa-IR")}</p>
        </div>
        <div className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm dark:bg-surface-page">
          <p className="text-sm text-content-muted">دسته‌بندی‌های فعال</p><p className="mt-2 text-2xl font-bold text-status-success">{activeCount.toLocaleString("fa-IR")}</p>
        </div>
        <div className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm dark:bg-surface-page">
          <p className="text-sm text-content-muted">دسته‌بندی‌های غیرفعال</p><p className="mt-2 text-2xl font-bold text-content-secondary dark:text-content-primary">{inactiveCount.toLocaleString("fa-IR")}</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:bg-surface-page">
        <div className="flex flex-col gap-3 border-b border-border-default p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full sm:max-w-md">
            <span className="sr-only">جست‌وجوی دسته‌بندی‌ها</span>
            <Search size={17} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-content-muted"/>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجوی نام یا توضیحات..." className="h-11 w-full rounded-xl border border-border-default bg-white pr-10 pl-10 text-sm text-content-primary outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/10 dark:bg-surface-page"/>
            {query && <button type="button" onClick={() => setQuery("")} aria-label="پاک کردن جست‌وجو" className="absolute left-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-content-muted"><X size={15}/></button>}
          </label>
          <div className="flex items-center gap-2">
            <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="فیلتر وضعیت" className="h-11 min-w-36 rounded-xl border border-border-default bg-white px-3 text-sm text-content-primary outline-none focus:border-elf dark:bg-surface-page">
              <option value="all">همه وضعیت‌ها</option><option value="active">فعال</option><option value="inactive">غیرفعال</option>
            </select>
            <button type="button" onClick={() => void load()} aria-label="بروزرسانی فهرست" className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-border-default text-content-secondary transition hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf"><RefreshCw size={16}/></button>
          </div>
        </div>

        {error && <div role="alert" className="m-4 flex items-center gap-2 rounded-xl bg-status-danger/10 p-3 text-sm text-status-danger"><AlertCircle size={18}/><span className="flex-1">{error}</span><button type="button" onClick={() => setRetry((value) => value + 1)} className="rounded-lg px-3 py-2 font-semibold hover:bg-status-danger/10">تلاش دوباره</button></div>}
        {loading ? (
          <div className="space-y-3 p-5">{Array.from({length:5}).map((_, index) => <div key={index} className="h-16 animate-pulse rounded-xl bg-surface-muted dark:bg-surface-raised"/>)}</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-5 py-14 text-center"><FolderTree size={30} className="text-content-muted"/><p className="font-semibold text-content-primary dark:text-content-primary">{items.length ? "دسته‌بندی‌ای مطابق جست‌وجو پیدا نشد" : "هنوز دسته‌بندی‌ای ثبت نشده است"}</p><p className="text-sm text-content-muted">عبارت جست‌وجو یا فیلتر وضعیت را تغییر دهید.</p></div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[560px] text-right text-sm">
                <thead className="bg-surface-subtle text-xs text-content-muted dark:bg-surface-raised"><tr><th className="px-5 py-4 font-semibold">نام دسته‌بندی</th><th className="px-5 py-4 font-semibold">توضیحات</th><th className="px-5 py-4 font-semibold">وضعیت</th></tr></thead>
                <tbody className="divide-y divide-border-default">
                  {filtered.map((item) => <tr key={item.id} className="transition hover:bg-surface-subtle dark:hover:bg-surface-muted">
                    <td className="px-5 py-4"><Link href={`/dashboard/instrument-categories/${item.id}`} className="font-semibold text-content-primary transition hover:text-elf hover:underline dark:text-content-primary">{item.name}</Link></td>
                    <td className="max-w-lg px-5 py-4 text-content-secondary dark:text-content-secondary"><span className="line-clamp-2">{item.description || "—"}</span></td>
                    <td className="px-5 py-4"><span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${item.isActive ? "bg-status-success-bg text-status-success" : "bg-surface-muted text-content-secondary dark:bg-surface-raised"}`}><span className={`size-1.5 rounded-full ${item.isActive ? "bg-status-success" : "bg-content-muted"}`}/>{item.isActive ? "فعال" : "غیرفعال"}</span></td>
                  </tr>)}
                </tbody>
              </table>
            </div>
            <div className="space-y-3 p-4 md:hidden">
              {filtered.map((item) => <Link key={item.id} href={`/dashboard/instrument-categories/${item.id}`} className="block rounded-xl border border-border-default p-4 transition hover:border-elf/40 hover:bg-elf/5 dark:hover:bg-elf/10">
                <div className="flex items-start justify-between gap-3"><span className="font-semibold text-content-primary dark:text-content-primary">{item.name}</span><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${item.isActive ? "bg-status-success-bg text-status-success" : "bg-surface-muted text-content-secondary"}`}>{item.isActive ? "فعال" : "غیرفعال"}</span></div>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-content-muted">{item.description || "بدون توضیحات"}</p>
              </Link>)}
            </div>
          </>
        )}
        <div className="border-t border-border-default px-5 py-3 text-xs text-content-muted">{filtered.length.toLocaleString("fa-IR")} دسته‌بندی از {items.length.toLocaleString("fa-IR")} مورد</div>
      </section>
    </main>
  );
}
