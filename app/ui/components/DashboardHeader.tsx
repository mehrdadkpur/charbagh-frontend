"use client";

import { usePathname } from "next/navigation";
import { LayoutDashboard } from "lucide-react";
import Profile from "./ProfileNav";

const PAGE_TITLES: Array<[string, string]> = [
  ["/dashboard/profile/security", "امنیت حساب"],
  ["/dashboard/profile", "پروفایل من"],
  ["/dashboard/users", "مدیریت کاربران"],
  ["/dashboard/teachers", "مدیریت مدرسان"],
  ["/dashboard/students", "مدیریت هنرجویان"],
  ["/dashboard/parents", "مدیریت والدین"],
  ["/dashboard/staffs", "مدیریت کارکنان"],
  ["/dashboard/roles", "مدیریت نقش‌ها"],
  ["/dashboard/permissions", "مدیریت مجوزها"],
  ["/dashboard/branches", "مدیریت شعبه‌ها"],
  ["/dashboard/banners", "بنرهای اطلاع‌رسانی"],
  ["/dashboard/blogs", "مدیریت مقالات"],
  ["/dashboard/galleries/photos", "مدیریت تصاویر گالری"],
  ["/dashboard/galleries/videos", "مدیریت ویدئوهای گالری"],
  ["/dashboard/galleries", "مدیریت گالری‌ها"],
  ["/dashboard/categories", "دسته‌بندی محتوا"],
  ["/dashboard/tags", "برچسب‌های محتوا"],
  ["/dashboard/comments", "مدیریت نظرات"],
  ["/dashboard/guidances", "درخواست‌های پشتیبانی و مشاوره"],
  ["/dashboard/instrument-categories", "دسته‌بندی سازها"],
  ["/dashboard/teacher-instruments", "تخصص سازهای مدرسان"],
  ["/dashboard/book-items", "سرفصل‌ها و محتوای کتاب"],
  ["/dashboard/lesson-assignments", "تخصیص‌های آموزشی"],
  ["/dashboard/lesson-contents", "محتوای جلسات آموزشی"],
  ["/dashboard/practice-assignments", "تکالیف تمرینی"],
  ["/dashboard/evaluations", "ارزیابی‌های آموزشی"],
  ["/dashboard/education-services", "خدمات آموزشی"],
  ["/dashboard/financial-reports", "گزارش‌های مالی"],
  ["/dashboard/payment-methods", "روش‌های پرداخت"],
  ["/dashboard/discount-types", "انواع تخفیف"],
  ["/dashboard/service-prices", "قیمت خدمات"],
  ["/dashboard/discounts", "مدیریت تخفیف‌ها"],
  ["/dashboard/login-histories", "تاریخچه ورود کاربران"],
  ["/dashboard/security-audits", "گزارش‌های امنیتی"],
  ["/dashboard/settings/appearance", "مدیریت پالت رنگی سایت"],
  ["/dashboard/invoices", "مدیریت فاکتورها"],
  ["/dashboard/payments", "مدیریت پرداخت‌ها"],
  ["/dashboard/transactions", "مدیریت تراکنش‌ها"],
  ["/dashboard/attendance", "حضور و غیاب"],
  ["/dashboard/lesson-sessions", "جلسات آموزشی"],
  ["/dashboard/teaching-plans", "برنامه‌های آموزشی"],
  ["/dashboard/classrooms", "کلاس‌های آموزشی"],
  ["/dashboard/books", "کتاب‌های آموزشی"],
  ["/dashboard/instruments", "سازهای موسیقی"],
  ["/dashboard/reset-password", "بازیابی رمز عبور"],
];

function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard") return "نمای کلی";

  const match = PAGE_TITLES.find(([path]) =>
    pathname === path || pathname.startsWith(`${path}/`),
  );

  return match?.[1] ?? "مدیریت سامانه";
}

const DashboardHeader = () => {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

  return (
    <section
      aria-label="سربرگ داشبورد"
      className="flex w-full min-w-0 items-center justify-between gap-4 py-2 md:py-3"
    >
      <div className="hidden min-w-0 items-center gap-3 md:flex">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-elf/15 bg-elf/5 text-elf dark:border-elf/20 dark:bg-elf/10">
          <LayoutDashboard size={19} strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-content-muted dark:text-content-muted">
            فضای مدیریت چهارباغ
          </p>
          <h1 className="mt-0.5 truncate text-base font-extrabold tracking-tight text-content-primary dark:text-content-primary lg:text-lg">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="min-w-0 shrink-0">
        <Profile />
      </div>
    </section>
  );
};

export default DashboardHeader;
