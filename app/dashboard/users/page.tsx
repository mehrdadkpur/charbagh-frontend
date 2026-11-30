"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminSummaryCard, adminPageContainerClassName, adminPrimaryButtonClassName } from "@/app/ui/components/AdminUI";
import { AlertCircle, Plus, Search, UsersRound, X, RefreshCw, UserCheck, UserLock, UserX } from "lucide-react";
import { fetchUsers } from "@/lib/requests";
import type { IUser } from "@/lib/types";
import { ApiError } from "@/helper/ApiError";
import UserAvatar from "@/app/ui/components/UserAvatar";
import UserStatusBadge from "@/app/ui/components/UserStatusBadge";
import UsersPagination from "@/app/ui/components/UsersPagination";

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: "all", label: "همه وضعیت‌ها" },
  { value: "0", label: "در انتظار تأیید" },
  { value: "1", label: "فعال" },
  { value: "2", label: "معلق" },
  { value: "3", label: "غیرفعال" },
];

export default function UsersPage() {
  const [users, setUsers] = useState<IUser[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      setUsers(await fetchUsers());
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "نشست شما منقضی شده است. دوباره وارد شوید."
          : err instanceof Error
            ? err.message
            : "دریافت فهرست کاربران ناموفق بود."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadUsers(); }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("fa");
    return users.filter((user) => {
      const matchesStatus = status === "all" || String(user.status) === status;
      const matchesQuery = !q || [
        user.firstName, user.lastName, user.email,
        user.nationalIdentificationNumber,
      ].some((value) => String(value ?? "").toLocaleLowerCase("fa").includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [users, query, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageUsers = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeCount = users.filter((user) => user.status === 1).length;
  const pendingCount = users.filter((user) => user.status === 0).length;
  const unavailableCount = users.filter((user) => user.status === 2 || user.status === 3).length;

  useEffect(() => { setPage((current) => Math.min(current, totalPages)); }, [totalPages]);

  const resetFilters = () => { setQuery(""); setStatus("all"); setPage(1); };

  return (
    <main dir="rtl" className={adminPageContainerClassName}>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-content-muted dark:text-content-muted">
            <Link href="/dashboard" className="hover:text-elf">داشبورد</Link>
            <span>/</span><span className="text-content-primary dark:text-content-primary">کاربران</span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-elf/10 text-elf dark:text-elf-400"><UsersRound size={24} /></div>
            <div>
              <h1 className="text-2xl font-bold text-content-primary dark:text-content-primary">مدیریت کاربران</h1>
              <p className="mt-1 text-sm text-content-muted dark:text-content-muted">فهرست کاربران و دسترسی به پرونده کامل هر کاربر</p>
            </div>
          </div>
        </div>
        <Link href="/dashboard/users/add" className={adminPrimaryButtonClassName}><Plus size={18} />افزودن کاربر</Link>
      </header>

      <section
        aria-label="خلاصه آماری کاربران"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <AdminSummaryCard
          title="کل کاربران"
          value={users.length}
          icon={UsersRound}
          description="تعداد کل حساب‌های ثبت‌شده"
          accent
        />
        <AdminSummaryCard
          title="کاربران فعال"
          value={activeCount}
          icon={UserCheck}
          description="حساب‌های فعال در سامانه"
        />
        <AdminSummaryCard
          title="در انتظار تأیید"
          value={pendingCount}
          icon={UserLock}
          description="حساب‌هایی که هنوز تأیید نشده‌اند"
        />
        <AdminSummaryCard
          title="غیرفعال یا معلق"
          value={unavailableCount}
          icon={UserX}
          description="حساب‌های معلق یا غیرفعال"
        />
      </section>

      <section className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm dark:border-border-default dark:bg-surface-page sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
          <label className="relative block">
            <span className="sr-only">جست‌وجوی کاربران</span>
            <Search size={18} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-content-muted" />
            <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="نام، نام خانوادگی، ایمیل یا کد ملی..." className="h-11 w-full rounded-xl border border-border-default bg-white pr-10 pl-10 text-sm outline-none focus:border-elf focus:ring-4 focus:ring-elf/10 dark:border-border-default dark:bg-surface-page dark:text-content-primary" />
            {query && <button type="button" onClick={() => { setQuery(""); setPage(1); }} aria-label="پاک کردن جست‌وجو" className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-content-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf"><X size={16} /></button>}
          </label>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="h-11 rounded-xl border border-border-default bg-white px-3 text-sm outline-none focus:border-elf dark:border-border-default dark:bg-surface-page dark:text-content-primary">
            {STATUS_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        {(query || status !== "all") && <button type="button" onClick={resetFilters} className="mt-3 inline-flex items-center gap-1 text-xs text-elf hover:underline"><X size={14} />حذف فیلترها</button>}
      </section>

      <section className="overflow-hidden rounded-2xl border border-border-default bg-white shadow-sm dark:border-border-default dark:bg-surface-page">
        <div className="flex items-center justify-between border-b border-border-default px-5 py-4 dark:border-border-default">
          <h2 className="font-semibold text-content-primary dark:text-content-primary">فهرست کاربران</h2>
          <span className="text-sm text-content-muted dark:text-content-muted">{filtered.length.toLocaleString("fa-IR")} کاربر</span>
        </div>
        {loading ? (
          <div className="space-y-3 p-5">{Array.from({length:5}).map((_,i)=><div key={i} className="h-16 animate-pulse rounded-xl bg-surface-muted dark:bg-surface-raised" />)}</div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
            <AlertCircle className="text-status-danger" size={28} /><p className="text-sm text-content-secondary dark:text-content-secondary">{error}</p>
            <button type="button" onClick={() => void loadUsers()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-default px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf"><RefreshCw size={15} />تلاش دوباره</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <UsersRound className="mx-auto text-content-muted" size={30} />
            <p className="mt-3 font-semibold text-content-primary dark:text-content-primary">{users.length ? "کاربری با این مشخصات پیدا نشد" : "هنوز کاربری ثبت نشده است"}</p>
            <p className="mt-1 text-sm text-content-muted">عبارت جست‌وجو یا فیلتر وضعیت را تغییر دهید.</p>
            {users.length > 0 && <button type="button" onClick={resetFilters} className="mt-3 text-sm text-elf">پاک کردن فیلترها</button>}
          </div>
        ) : (
          <>
            <div role="region" aria-label="جدول فهرست کاربران" tabIndex={0} className="hidden overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/30 md:block">
              <table className="w-full min-w-[680px] text-right">
                <thead className="bg-surface-subtle text-xs text-content-muted dark:bg-surface-raised dark:text-content-muted"><tr><th className="px-5 py-4">کاربر</th><th className="px-5 py-4">ایمیل</th><th className="px-5 py-4">کد ملی</th><th className="px-5 py-4">وضعیت</th></tr></thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {pageUsers.map((user) => <tr key={user.id} className="transition hover:bg-surface-subtle dark:hover:bg-surface-muted">
                    <td className="px-5 py-4"><Link href={`/dashboard/users/${user.id}`} className="flex items-center gap-3 font-semibold text-content-primary hover:text-elf dark:text-content-primary"><UserAvatar firstName={user.firstName} lastName={user.lastName} imageUrl={user.profileImageUrl} /><span>{user.firstName} {user.lastName}</span></Link></td>
                    <td className="px-5 py-4 text-sm text-content-secondary dark:text-content-secondary" dir="ltr">{user.email || "—"}</td>
                    <td className="px-5 py-4 text-sm text-content-secondary dark:text-content-secondary">{user.nationalIdentificationNumber || "—"}</td>
                    <td className="px-5 py-4"><UserStatusBadge status={user.status} /></td>
                  </tr>)}
                </tbody>
              </table>
            </div>
            <div className="space-y-3 p-4 md:hidden">
              {pageUsers.map((user) => <Link key={user.id} href={`/dashboard/users/${user.id}`} className="flex items-center gap-3 rounded-xl border border-border-default p-4 transition hover:border-elf/40 dark:border-border-default">
                <UserAvatar firstName={user.firstName} lastName={user.lastName} imageUrl={user.profileImageUrl} size="lg" />
                <div className="min-w-0 flex-1"><p className="truncate font-semibold text-content-primary dark:text-content-primary">{user.firstName} {user.lastName}</p><p dir="ltr" className="mt-1 truncate text-left text-xs text-content-muted">{user.email || "ایمیل ثبت نشده"}</p><p className="mt-1 text-xs text-content-muted">کد ملی: {user.nationalIdentificationNumber || "—"}</p></div>
                <UserStatusBadge status={user.status} />
              </Link>)}
            </div>
            <UsersPagination currentPage={page} totalPages={totalPages} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
          </>
        )}
      </section>
    </main>
  );
}
