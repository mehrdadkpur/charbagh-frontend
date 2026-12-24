"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Building2,
  CalendarDays,
  CreditCard,
  FileText,
  FileSearch,
  GraduationCap,
  Music2,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import StatCard from "@/app/ui/components/DashboardStats";
import EducationOverview from "@/app/ui/components/EducationOverview";
import { fetchStats } from "@/lib/requests";
import toast from "react-hot-toast";
import type { IStats } from "@/lib/types";
import { apiFetch } from "@/lib/apiFetch";
import {
  extractPermissions,
  hasPermission,
  toPermissionKeys,
  type PermissionResponse,
} from "@/lib/dashboardPermissions";

type DashboardUser = {
  firstName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
};

const shortcuts = [
  {
    title: "مدیریت کاربران",
    description: "مشاهده و مدیریت حساب‌های کاربری",
    href: "/dashboard/users",
    icon: Users,
    module: "Users",
    actions: ["View", "Manage"],
  },
  {
    title: "مدیریت مدرسان",
    description: "اطلاعات و پرونده مدرسان",
    href: "/dashboard/teachers",
    icon: GraduationCap,
    module: "Teachers",
    actions: ["View", "Manage"],
  },
  {
    title: "هنرجویان",
    description: "مشاهده فهرست و پرونده هنرجویان",
    href: "/dashboard/students",
    icon: Users,
    module: "Students",
    actions: ["View", "Manage"],
  },
  {
    title: "برنامه‌های آموزشی",
    description: "کلاس‌ها و برنامه‌ریزی آموزشی",
    href: "/dashboard/teaching-plans",
    icon: BookOpen,
    module: "TeachingPlans",
    actions: ["View", "Manage"],
  },
  {
    title: "درخواست‌های ثبت‌نام",
    description: "بررسی و تعیین تکلیف درخواست‌های هنرجویان",
    href: "/dashboard/enrollment-requests",
    icon: GraduationCap,
    module: "EnrollmentRequests",
    actions: ["View", "Approve"],
  },
  {
    title: "تخصیص‌های آموزشی",
    description: "مدیریت مسیر آموزشی و تخصیص هنرجویان",
    href: "/dashboard/lesson-assignments",
    icon: BookOpen,
    module: "LessonAssignments",
    actions: ["View", "Create", "Update"],
  },
  {
    title: "جلسات آموزشی",
    description: "برنامه‌ریزی و پیگیری جلسات کلاس‌ها",
    href: "/dashboard/lesson-sessions",
    icon: CalendarDays,
    module: "LessonSessions",
    actions: ["View", "Create", "Update"],
  },
  {
    title: "کارتکس‌های آموزشی",
    description: "مشاهده کارتکس جلسات و تاریخچه اصلاحات",
    href: "/dashboard/lesson-cardexes",
    icon: FileSearch,
    module: "LessonCardexes",
    actions: ["View"],
  },
  {
    title: "دریافت‌های مالی",
    description: "ثبت و پیگیری پرداخت‌های هنرجویان",
    href: "/dashboard/payments",
    icon: Wallet,
    module: "Payments",
    actions: ["View", "Create"],
  },
  {
    title: "تراکنش‌ها",
    description: "تأیید وصول، بازپرداخت و پیگیری تراکنش‌ها",
    href: "/dashboard/transactions",
    icon: CreditCard,
    module: "Transactions",
    actions: ["View", "Update"],
  },
  {
    title: "محتوای سایت",
    description: "مقالات، گالری‌ها و مطالب منتشرشده",
    href: "/dashboard/blogs",
    icon: FileText,
    module: "Blogs",
    actions: ["View", "Create", "Update", "Delete", "Approve"],
  },
  {
    title: "امور مالی",
    description: "فاکتورها، پرداخت‌ها و گزارش‌ها",
    href: "/dashboard/invoices",
    icon: Wallet,
    module: "Invoices",
    actions: ["View", "Manage"],
  },
];

function readDashboardUser(): DashboardUser | null {
  try {
    const rawUser = localStorage.getItem("user");
    if (!rawUser) return null;

    const parsed = JSON.parse(rawUser) as DashboardUser;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function getTodayLabel(): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

export default function DashboardContent() {
  const [stats, setStats] = useState<IStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [permissionKeys, setPermissionKeys] = useState<Set<string>>(() => new Set());
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [todayLabel, setTodayLabel] = useState("");

  useEffect(() => {
    setUser(readDashboardUser());
    setTodayLabel(getTodayLabel());

    const syncUser = () => setUser(readDashboardUser());
    window.addEventListener("storage", syncUser);
    window.addEventListener("charbagh:user-updated", syncUser);

    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("charbagh:user-updated", syncUser);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboardData() {
      const [statsResult, permissionsResult] = await Promise.allSettled([
        fetchStats(),
        apiFetch<PermissionResponse>("/api/Permissions/current"),
      ]);

      if (cancelled) return;

      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value);
      } else {
        toast.error("دریافت آمار داشبورد ناموفق بود.");
      }

      if (permissionsResult.status === "fulfilled") {
        setPermissionKeys(
          toPermissionKeys(extractPermissions(permissionsResult.value)),
        );
      } else {
        setPermissionKeys(new Set());
        toast.error("دریافت مجوزهای دسترسی سریع ناموفق بود.");
      }

      setLoading(false);
    }

    void loadDashboardData();
    return () => {
      cancelled = true;
    };
  }, []);

  const firstName = user?.firstName?.trim();
  const displayName =
    firstName ||
    user?.fullName?.trim()?.split(/\s+/)[0] ||
    "کاربر";

  const statCards = [
    { title: "شعبه‌ها", count: stats?.totalBranches, icon: <Building2 size={22} /> },
    { title: "کاربران", count: stats?.totalUsers, icon: <Users size={22} /> },
    { title: "مدرسان", count: stats?.totalTeachers, icon: <GraduationCap size={22} /> },
    { title: "هنرجویان", count: stats?.totalStudents, icon: <Users size={22} /> },
    { title: "کارکنان", count: stats?.totalStaffs, icon: <Users size={22} /> },
    { title: "کتاب‌ها", count: stats?.totalBooks, icon: <BookOpen size={22} /> },
    { title: "مقالات", count: stats?.totalBlogs, icon: <FileText size={22} /> },
    { title: "سازها", count: stats?.totalInstruments, icon: <Music2 size={22} /> },
  ];

  const availableShortcuts = shortcuts.filter((item) =>
    hasPermission(permissionKeys, item.module, item.actions),
  );

  return (
    <div
      dir="rtl"
      className="mx-auto w-full max-w-[1600px] space-y-7 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8"
    >
      <section className="relative isolate overflow-hidden rounded-[1.75rem] border border-elf/20 bg-gradient-to-l from-elf via-[var(--brand-primary-hover)] to-[var(--brand-primary-active)] px-5 py-7 text-white shadow-xl shadow-elf/10 sm:px-8 sm:py-9 lg:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-24 size-72 rounded-full border-[36px] border-white/[0.06]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 size-64 rounded-full bg-white/[0.04] blur-2xl"
        />
        <Music2
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-9 -left-3 size-44 -rotate-12 text-white/[0.08] sm:-bottom-12 sm:left-8 sm:size-60"
        />

        <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-sm">
              <Activity size={14} />
              فضای مدیریت چهارباغ
            </span>
            <h1 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
              سلام {displayName}، خوش آمدید
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              نمایی یکپارچه از وضعیت آموزشگاه و دسترسی سریع به بخش‌های مدیریتی در اختیار شماست.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm font-medium text-white/95 backdrop-blur-sm">
              <CalendarDays size={17} />
              <span>{todayLabel || "امروز"}</span>
            </div>
            <Link
              href="/dashboard/profile"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-elf shadow-sm transition hover:-translate-y-0.5 hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-elf"
            >
              <UserRound size={17} />
              پروفایل من
              <ArrowLeft size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="dashboard-stats-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-elf" />
              <p className="text-xs font-semibold text-elf dark:text-elf">گزارش مدیریتی</p>
            </div>
            <h2
              id="dashboard-stats-title"
              className="mt-1.5 text-lg font-extrabold text-content-primary dark:text-white sm:text-xl"
            >
              خلاصه وضعیت سامانه
            </h2>
            <p className="mt-1 text-xs leading-6 text-content-muted dark:text-content-muted">
              آخرین آمار ثبت‌شده در سامانه چهارباغ
            </p>
          </div>
          <span className="rounded-full border border-border-default bg-white px-3 py-1.5 text-xs font-medium text-content-muted border-border-default dark:bg-surface-page dark:text-content-muted">
            آمار کلی
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {statCards.map((item) => (
            <StatCard
              key={item.title}
              title={item.title}
              count={item.count}
              icon={item.icon}
              loading={loading}
            />
          ))}
        </div>
      </section>

      <EducationOverview />

      <section aria-labelledby="dashboard-shortcuts-title">
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-elf" />
            <p className="text-xs font-semibold text-elf dark:text-elf">میانبرهای کاربردی</p>
          </div>
          <h2
            id="dashboard-shortcuts-title"
            className="mt-1.5 text-lg font-extrabold text-content-primary dark:text-white sm:text-xl"
          >
            دسترسی سریع
          </h2>
          <p className="mt-1 text-xs leading-6 text-content-muted dark:text-content-muted">
            ورود مستقیم به بخش‌هایی که مجوز استفاده از آن‌ها را دارید
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[88px] animate-pulse rounded-2xl border border-border-default bg-white border-border-default dark:bg-surface-page"
              />
            ))}
          </div>
        ) : availableShortcuts.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {availableShortcuts.map(({ title, description, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex min-w-0 items-center gap-4 rounded-2xl border border-border-default bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-elf/40 hover:shadow-lg hover:shadow-elf/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/50 border-border-default dark:bg-surface-page dark:hover:border-elf/50 sm:p-5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf transition-all duration-200 group-hover:bg-elf group-hover:text-white dark:bg-elf/15">
                  <Icon size={21} strokeWidth={1.9} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-content-primary dark:text-content-primary">
                    {title}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-content-muted dark:text-content-muted">
                    {description}
                  </span>
                </span>
                <ArrowLeft
                  size={17}
                  className="shrink-0 text-content-muted transition-all group-hover:-translate-x-1 group-hover:text-elf"
                />
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border-default bg-white/60 px-4 py-8 text-center border-border-default dark:bg-surface-page">
            <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-surface-muted text-content-muted dark:bg-surface-page">
              <Activity size={20} />
            </span>
            <p className="mt-3 text-sm font-semibold text-content-secondary dark:text-content-primary">
              میانبر فعالی برای حساب شما وجود ندارد
            </p>
            <p className="mt-1 text-xs text-content-muted dark:text-content-muted">
              برای دسترسی به این بخش‌ها با مدیر سامانه تماس بگیرید.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
