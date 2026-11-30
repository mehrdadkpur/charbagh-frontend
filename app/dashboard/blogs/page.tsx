"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";
import type { CmsBlog } from "@/lib/contentTypes";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

const statusLabels: Record<number, string> = { 1: "پیش‌نویس", 2: "منتشرشده", 3: "بایگانی‌شده" };
const statusClasses: Record<number, string> = { 1: "bg-status-info-bg text-status-info", 2: "bg-status-success-bg text-status-success", 3: "bg-surface-muted text-content-muted" };

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<CmsBlog[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<CmsBlog[]>("/api/Blogs")
      .then(setBlogs)
      .catch((error) => toast.error(error instanceof Error ? error.message : "دریافت مقالات ناموفق بود."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => blogs.filter((blog) =>
    `${blog.title} ${blog.firstName} ${blog.lastName}`.toLowerCase().includes(search.toLowerCase())
  ), [blogs, search]);

  return (
    <main dir="rtl" className="mx-auto mt-6 w-full max-w-7xl space-y-5 px-4 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">مدیریت مقالات</h1>
        <Link href="/dashboard/blogs/create" className="inline-flex min-h-11 items-center rounded-xl bg-elf px-5 py-3 text-sm font-semibold text-white transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20">ایجاد مقاله</Link>
      </div>
      <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جست‌وجوی عنوان یا نویسنده" className="min-h-11 w-full rounded-xl border border-border-default bg-surface-subtle p-3 text-content-primary placeholder:text-content-muted focus:border-elf focus:outline-none focus:ring-4 focus:ring-elf/10" />
      {loading ? (
        <p className="py-10 text-center">در حال دریافت مقالات...</p>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-content-muted">مقاله‌ای پیدا نشد.</p>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((blog) => (
              <article
                key={blog.id}
                className="min-w-0 rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm"
              >
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <h2 className="min-w-0 flex-1 break-words text-sm font-bold leading-6 text-content-primary">
                    {blog.title}
                  </h2>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[blog.status] ?? "bg-surface-muted text-content-muted"}`}>
                    {statusLabels[blog.status] ?? "نامشخص"}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-content-muted dark:text-gray-400">
                  <p className="break-words">نویسنده: {blog.firstName} {blog.lastName}</p>
                  <p>تاریخ ایجاد: {ShamsiDateOnly(blog.createdAt)}</p>
                </div>
                <Link
                  className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-elf px-4 py-2 text-sm font-semibold text-white transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20"
                  href={`/dashboard/blogs/${blog.id}`}
                >
                  مشاهده مقاله
                </Link>
              </article>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-xl border border-border-default md:block">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-surface-subtle">
                <tr>
                  <th className="p-3 text-right">عنوان</th>
                  <th className="p-3 text-right">نویسنده</th>
                  <th className="p-3 text-right">تاریخ ایجاد</th>
                  <th className="p-3 text-right">وضعیت</th>
                  <th className="p-3 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((blog) => (
                  <tr key={blog.id} className="border-t border-border-default">
                    <td className="max-w-[320px] break-words p-3 font-semibold">{blog.title}</td>
                    <td className="p-3">{blog.firstName} {blog.lastName}</td>
                    <td className="whitespace-nowrap p-3">{ShamsiDateOnly(blog.createdAt)}</td>
                    <td className="whitespace-nowrap p-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[blog.status] ?? "bg-surface-muted text-content-muted"}`}>{statusLabels[blog.status] ?? "نامشخص"}</span></td>
                    <td className="p-3 text-center">
                      <Link className="inline-flex min-h-9 items-center rounded-lg bg-elf px-3 py-2 text-white" href={`/dashboard/blogs/${blog.id}`}>
                        مشاهده
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
}
