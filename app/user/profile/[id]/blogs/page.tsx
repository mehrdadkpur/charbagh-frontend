"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";
import type { CmsBlog } from "@/lib/contentTypes";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

const statusLabels: Record<number, string> = { 1: "پیش‌نویس", 2: "منتشرشده", 3: "بایگانی‌شده" };

export default function UserBlogsPage() {
  const [blogs, setBlogs] = useState<CmsBlog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<CmsBlog[]>("/api/Blogs/mine")
      .then((items) => { if (active) setBlogs(items); })
      .catch((error) => toast.error(error instanceof Error ? error.message : "دریافت مقاله‌های شما ناموفق بود."))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <main dir="rtl" className="mx-auto mt-6 w-full max-w-7xl space-y-5 px-4 pb-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">مقاله‌های من</h1>
          <p className="mt-1 text-sm text-content-muted">مقاله‌های ثبت‌شده با حساب کاربری شما</p>
        </div>
        <Link href="/dashboard/blogs/create" className="inline-flex min-h-11 items-center rounded-xl bg-elf px-5 py-3 text-sm font-semibold text-white">ایجاد مقاله</Link>
      </header>
      {loading ? <p className="py-10 text-center">در حال دریافت مقاله‌ها...</p> : blogs.length === 0 ? (
        <section className="rounded-2xl border border-border-default bg-surface-raised p-10 text-center text-content-muted">
          هنوز مقاله‌ای ایجاد نکرده‌اید.
        </section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {blogs.map((blog) => (
            <article key={blog.id} className="flex min-w-0 flex-col rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h2 className="break-words font-bold text-content-primary">{blog.title}</h2>
                <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-xs text-content-secondary">{statusLabels[blog.status] ?? "نامشخص"}</span>
              </div>
              <p className="mt-3 line-clamp-4 whitespace-pre-wrap text-sm leading-7 text-content-secondary">{blog.text}</p>
              <p className="mt-4 text-xs text-content-muted">ایجاد: {ShamsiDateOnly(blog.createdAt)}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <Link href={`/dashboard/blogs/${blog.id}`} className="rounded-lg bg-elf px-4 py-2 text-sm font-semibold text-white">مشاهده مقاله</Link>
                {blog.status === 1 && <Link href={`/dashboard/blogs/${blog.id}/edit`} className="rounded-lg bg-surface-muted px-4 py-2 text-sm text-content-primary">ویرایش</Link>}
              </div>
            </article>
          ))}
        </div>
      )}
      <div className="pt-3"><Link href="/user/profile" className="text-sm text-content-muted hover:text-content-primary">بازگشت به پروفایل</Link></div>
    </main>
  );
}
