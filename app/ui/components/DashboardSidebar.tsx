"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { API_BASE_URL, resolveApiAssetUrl } from "@/lib/config";
import type { IUser } from "@/lib/types";
import { extractPermissions, hasPermission, toPermissionKeys, type PermissionResponse } from "@/lib/dashboardPermissions";
import {
  Activity,
  BookOpen,
  Building2,
  CalendarDays,
  CalendarClock,
  ChevronDown,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Music,
  Settings,
  Shield,
  ShieldCheck,
  Users,
  Wallet,
  Wrench,
  Image as ImageIcon,
  Video,
  Tags,
  History,
  UserCog,
  CreditCard,
  RefreshCw,
  CircleAlert,
  Music2,
  Megaphone,
  Palette,
} from "lucide-react";

type MenuItem = {
  title: string;
  href: string;
  icon: typeof LayoutDashboard;
  module?: string;
  actions?: string[];
  alwaysVisible?: boolean;
};

type MenuGroup = {
  title: string;
  icon: typeof LayoutDashboard;
  items: MenuItem[];
};


const MENU_GROUPS: MenuGroup[] = [
  {
    title: "نمای کلی",
    icon: LayoutDashboard,
    items: [
      {
        title: "داشبورد",
        href: "/dashboard",
        icon: LayoutDashboard,
        module: "Dashboard",
        actions: ["View", "Manage"],
      },
    ],
  },
  {
    title: "مدیریت کاربران",
    icon: Users,
    items: [
      {
        title: "کاربران",
        href: "/dashboard/users",
        icon: Users,
        module: "Users",
        actions: ["View", "Manage"],
      },
      {
        title: "مدرسان",
        href: "/dashboard/teachers",
        icon: GraduationCap,
        module: "Teachers",
        actions: ["View", "Manage"],
      },
      {
        title: "هنرجویان",
        href: "/dashboard/students",
        icon: Users,
        module: "Students",
        actions: ["View", "Manage"],
      },
      {
        title: "والدین",
        href: "/dashboard/parents",
        icon: Users,
        module: "Parents",
        actions: ["View", "Manage"],
      },
      {
        title: "کارکنان",
        href: "/dashboard/staffs",
        icon: UserCog,
        module: "Staffs",
        actions: ["View", "Manage"],
      },
      {
        title: "نقش‌ها",
        href: "/dashboard/roles",
        icon: Shield,
        module: "Roles",
        actions: ["View", "Manage"],
      },
      {
        title: "مجوزها",
        href: "/dashboard/permissions",
        icon: ShieldCheck,
        module: "Permissions",
        actions: ["View", "Manage"],
      },
      {
        title: "شعبه‌ها",
        href: "/dashboard/branches",
        icon: Building2,
        module: "Branches",
        actions: ["View", "Manage"],
      },
    ],
  },
  {
    title: "مدیریت آموزش",
    icon: BookOpen,
    items: [
      { title: "دسته‌بندی سازها", href: "/dashboard/instrument-categories", icon: Tags, module: "InstrumentCategories", actions: ["View", "Manage"] },
      { title: "سازهای موسیقی", href: "/dashboard/instruments", icon: Music, module: "Instruments", actions: ["View", "Manage"] },
      { title: "کتاب‌های آموزشی", href: "/dashboard/books", icon: BookOpen, module: "Books", actions: ["View", "Manage"] },
      { title: "تخصص سازهای مدرسان", href: "/dashboard/teacher-instruments", icon: GraduationCap, module: "TeacherInstruments", actions: ["View", "Manage"] },
      { title: "درخواست‌های ثبت‌نام", href: "/dashboard/enrollment-requests", icon: ClipboardCheck, module: "EnrollmentRequests", actions: ["View", "Approve"] },
      { title: "سرفصل‌های کتاب", href: "/dashboard/book-items", icon: FileText, module: "BookItems", actions: ["View", "Manage"] },
      { title: "کلاس‌های آموزشی", href: "/dashboard/classrooms", icon: Building2, module: "Classrooms", actions: ["View", "Manage"] },
      { title: "برنامه‌های آموزشی", href: "/dashboard/teaching-plans", icon: CalendarDays, module: "TeachingPlans", actions: ["View", "Manage"] },
      { title: "تخصیص‌های آموزشی", href: "/dashboard/lesson-assignments", icon: GraduationCap, module: "LessonAssignments", actions: ["View", "Manage"] },
      { title: "تعیین شهریه جلسه اول", href: "/dashboard/lesson-assignments/initial-pricing", icon: Wallet, module: "LessonAssignments", actions: ["View", "Update"] },
      { title: "گزارش پیشرفت هنرجویان", href: "/dashboard/student-progress", icon: Activity, module: "LessonAssignments", actions: ["View"] },
      { title: "گزارش عملکرد مدرسان", href: "/dashboard/teacher-performance", icon: GraduationCap, module: "LessonAssignments", actions: ["View"] },
      { title: "جلسات آموزشی", href: "/dashboard/lesson-sessions", icon: CalendarDays, module: "LessonSessions", actions: ["View", "Manage"] },
      { title: "زمان‌بندی جلسات", href: "/dashboard/lesson-scheduling", icon: CalendarClock, module: "LessonSessions", actions: ["View", "Create"] },
      { title: "محتوای جلسات", href: "/dashboard/lesson-contents", icon: FileText, module: "LessonContents", actions: ["View", "Manage"] },
      { title: "حضور و غیاب", href: "/dashboard/attendance", icon: ClipboardCheck, module: "Attendances", actions: ["View", "Manage"] },
      { title: "تکالیف تمرینی", href: "/dashboard/practice-assignments", icon: BookOpen, module: "PracticeAssignments", actions: ["View", "Manage"] },
      { title: "ارزیابی‌ها", href: "/dashboard/evaluations", icon: Activity, module: "Evaluations", actions: ["View", "Manage"] },
      { title: "خدمات آموزشی", href: "/dashboard/education-services", icon: Wrench, module: "EducationServices", actions: ["View", "Manage"] },
    ],
  },
  {
    title: "مدیریت مالی",
    icon: Wallet,
    items: [
      {
        title: "هزینه‌های آموزشگاه",
        href: "/dashboard/expenses",
        icon: Wallet,
        module: "Expenses",
        actions: ["View"],
      },
      {
        title: "فاکتورها",
        href: "/dashboard/invoices",
        icon: FileText,
        module: "Invoices",
        actions: ["View", "Manage"],
      },
      {
        title: "گزارش‌های مالی",
        href: "/dashboard/financial-reports",
        icon: Activity,
        module: "Reports",
        actions: ["View"],
      },
      {
        title: "گزارش یکپارچه مالی و آموزشی",
        href: "/dashboard/education-finance-report",
        icon: BookOpen,
        module: "Invoices",
        actions: ["View"],
      },
      {
        title: "پرداخت‌ها",
        href: "/dashboard/payments",
        icon: CreditCard,
        module: "Payments",
        actions: ["View", "Manage"],
      },
      {
        title: "روش‌های پرداخت",
        href: "/dashboard/payment-methods",
        icon: CreditCard,
        module: "PaymentMethods",
        actions: ["View", "Manage"],
      },
      {
        title: "بررسی رسیدهای پرداخت",
        href: "/dashboard/payment-reviews",
        icon: ClipboardCheck,
        module: "Transactions",
        actions: ["View", "Update"],
      },
      {
        title: "تراکنش‌ها",
        href: "/dashboard/transactions",
        icon: RefreshCw,
        module: "Transactions",
        actions: ["View", "Manage"],
      },
      {
        title: "انواع تخفیف",
        href: "/dashboard/discount-types",
        icon: Tags,
        module: "DiscountTypes",
        actions: ["View", "Manage"],
      },
      {
        title: "خدمات آموزشی",
        href: "/dashboard/education-services",
        icon: Wrench,
        module: "EducationServices",
        actions: ["View", "Manage"],
      },
      {
        title: "قیمت خدمات",
        href: "/dashboard/service-prices",
        icon: Wallet,
        module: "ServicePrices",
        actions: ["View", "Manage"],
      },
      {
        title: "تخفیف‌ها",
        href: "/dashboard/discounts",
        icon: Tags,
        module: "Discounts",
        actions: ["View", "Manage"],
      },
    ],
  },
  {
    title: "مدیریت محتوا",
    icon: FileText,
    items: [
      {
        title: "مقالات",
        href: "/dashboard/blogs",
        icon: FileText,
        module: "Blogs",
        actions: ["View", "Create", "Update", "Delete", "Approve"],
      },
      {
        title: "بنرهای اطلاع‌رسانی",
        href: "/dashboard/banners",
        icon: Megaphone,
        module: "Banners",
        actions: ["View", "Create", "Update", "Delete", "Approve"],
      },
      {
        title: "دسته‌بندی‌ها",
        href: "/dashboard/categories",
        icon: Tags,
        module: "Categories",
        actions: ["View", "Create", "Update"],
      },
      {
        title: "برچسب‌ها",
        href: "/dashboard/tags",
        icon: Tags,
        module: "Tags",
        actions: ["View", "Create", "Update"],
      },
      {
        title: "نظرات",
        href: "/dashboard/comments",
        icon: MessageSquare,
        module: "Comments",
        actions: ["View", "Create", "Update", "Approve"],
      },
      {
        title: "گالری‌ها",
        href: "/dashboard/galleries",
        icon: ImageIcon,
        module: "Galleries",
        actions: ["View", "Create", "Update", "Delete", "Approve"],
      },
      {
        title: "تصاویر",
        href: "/dashboard/galleries/photos",
        icon: ImageIcon,
        module: "GalleryItems",
        actions: ["View", "Create", "Update", "Delete"],
      },
      {
        title: "ویدئوها",
        href: "/dashboard/galleries/videos",
        icon: Video,
        module: "GalleryItems",
        actions: ["View", "Create", "Update", "Delete"],
      },
      {
        title: "راهنماها",
        href: "/dashboard/guidances",
        icon: BookOpen,
        module: "Contacts",
        actions: ["View", "Manage"],
      },
    ],
  },
  {
    title: "امنیت و گزارش‌ها",
    icon: ShieldCheck,
    items: [
      {
        title: "تاریخچه ورود",
        href: "/dashboard/login-histories",
        icon: History,
        module: "LoginHistories",
        actions: ["View", "Manage"],
      },
      {
        title: "گزارش‌های امنیتی",
        href: "/dashboard/security-audits",
        icon: ShieldCheck,
        module: "SecurityAudits",
        actions: ["View", "Manage"],
      },
    ],
  },
  {
    title: "تنظیمات حساب",
    icon: Settings,
    items: [
      {
        title: "پالت رنگی سایت",
        href: "/dashboard/settings/appearance",
        icon: Palette,
        module: "Appearance",
        actions: ["Manage"],
      },
      {
        title: "بازیابی رمز عبور",
        href: "/dashboard/reset-password",
        icon: Settings,
        alwaysVisible: true,
      },
    ],
  },
];

function isItemActive(
  pathname: string,
  href: string,
): boolean {

  if (href === "/dashboard") {
    return pathname === href;
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

function getInitialOpenGroups(
  pathname: string,
): Set<string> {
  const result = new Set<string>(["نمای کلی"]);

  for (const group of MENU_GROUPS) {    
    if (
      group.items.some((item) =>
        isItemActive(pathname, item.href),
      )
    ) {
      result.add(group.title);
    }
  }

  return result;
}

function SidebarSkeleton() {
  return (
    <div
      className="space-y-5 px-3 py-5"
      aria-label="در حال بارگذاری منو"
    >
      {Array.from({ length: 5 }).map((_, groupIndex) => (
        <div key={groupIndex} className="space-y-3">
          <div className="h-4 w-32 animate-pulse rounded bg-surface-muted dark:bg-surface-muted" />

          {Array.from({
            length: groupIndex === 1 ? 4 : 2,
          }).map((__, itemIndex) => (
            <div
              key={itemIndex}
              className="flex items-center gap-3 px-3 py-2"
            >
              <div className="size-8 animate-pulse rounded-xl bg-surface-muted dark:bg-surface-muted" />
              <div className="h-3 w-28 animate-pulse rounded bg-surface-muted dark:bg-surface-muted" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function DashboardSidebar() {
  const pathname = usePathname();

  const [permissionKeys, setPermissionKeys] = useState<Set<string>>(
    new Set(),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [openGroups, setOpenGroups] = useState<Set<string>>(
    () => getInitialOpenGroups(pathname),
  );
  const [currentUser, setCurrentUser] = useState<IUser | null>(null);
  const [profileImageFailed, setProfileImageFailed] = useState(false);

  useEffect(() => {
    const syncCurrentUser = () => {
      try {
        const storedUser = localStorage.getItem("user");
        setCurrentUser(storedUser ? (JSON.parse(storedUser) as IUser) : null);
      } catch {
        setCurrentUser(null);
      }
    };

    syncCurrentUser();
    window.addEventListener("charbagh:user-updated", syncCurrentUser);
    return () => window.removeEventListener("charbagh:user-updated", syncCurrentUser);
  }, []);

  useEffect(() => {
    setProfileImageFailed(false);
  }, [currentUser?.profileImageUrl]);

  useEffect(() => {
    let cancelled = false;

    async function loadPermissions() {
      setLoading(true);
      setError(null);

      try {
        const accessToken =
          localStorage.getItem("accessToken");
        const branchId =
          localStorage.getItem("currentBranchId");

        if (!accessToken) {
          throw new Error(
            "توکن ورود پیدا نشد. لطفاً دوباره وارد شوید.",
          );
        }

        if (!branchId) {
          throw new Error(
            "ابتدا شعبه فعال را انتخاب کنید.",
          );
        }

        const response = await fetch(
          `${API_BASE_URL}/api/Permissions/current`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "X-Branch-Id": branchId,
              Accept: "application/json",
            },
            cache: "no-store",
          },
        );        

        if (!response.ok) {
          throw new Error(
            `دریافت مجوزها ناموفق بود. کد پاسخ: ${response.status}`,
          );
        }

        const body =(await response.json()) as PermissionResponse;
        const permissions = extractPermissions(body);        

        if (!cancelled) {
          setPermissionKeys(
            toPermissionKeys(permissions),
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "دریافت مجوزهای کاربر ناموفق بود.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadPermissions();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // با تغییر نقش یا شعبه، مجوزهای قبلی را فوراً کنار بگذار و از سرور دوباره بخوان.
  useEffect(() => {
    const refreshPermissions = () => {
      setPermissionKeys(new Set());
      setError(null);
      setLoading(true);
      setReloadKey((current) => current + 1);
    };

    window.addEventListener("activeRoleChanged", refreshPermissions);
    window.addEventListener("currentBranchChanged", refreshPermissions);
    return () => {
      window.removeEventListener("activeRoleChanged", refreshPermissions);
      window.removeEventListener("currentBranchChanged", refreshPermissions);
    };
  }, []);

  // با تغییر صفحه، گروه مربوط به مسیر فعال باز می‌شود.
  useEffect(() => {
    const activeGroup = MENU_GROUPS.find((group) =>
      group.items.some((item) =>
        isItemActive(pathname, item.href),
      ),
    );

    if (!activeGroup) return;

    setOpenGroups((current) => {
      if (current.has(activeGroup.title)) {
        return current;
      }

      const next = new Set(current);
      next.add(activeGroup.title);
      return next;
    });
  }, [pathname]);

  const visibleGroups = useMemo(
    () =>
      MENU_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          if (item.alwaysVisible) return true;

          if (!item.module || !item.actions) {
            return false;
          }

          return hasPermission(
            permissionKeys,
            item.module,
            item.actions,
          );
        }),
      })).filter((group) => group.items.length > 0),
    [permissionKeys],
  );

  const toggleGroup = useCallback(
    (groupTitle: string) => {
      setOpenGroups((current) => {
        const next = new Set(current);

        if (next.has(groupTitle)) {
          next.delete(groupTitle);
        } else {
          next.add(groupTitle);
        }

        return next;
      });
    },
    [],
  );

  return (
    <aside
      dir="rtl"
      aria-label="منوی اصلی مدیریت"
      className="
        flex h-full w-72 shrink-0 flex-col overflow-hidden
        border-l border-border-default bg-surface-raised
        shadow-sm
        dark:border-border-default dark:bg-surface-page
      "
    >
      {/* Brand */}
      <div className="shrink-0 border-b border-border-default p-4 dark:border-border-default">
        <Link
          href="/dashboard"
          className="
            group flex items-center gap-3 rounded-2xl p-2
            transition-colors hover:bg-surface-subtle
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-elf/50
            dark:hover:bg-surface-muted
          "
        >
          <span
            className="
              flex size-12 shrink-0 items-center justify-center
              rounded-2xl bg-elf text-white
              shadow-lg shadow-elf/20
              transition-transform duration-200
              group-hover:scale-105
            "
          >
            <Music2 size={25} strokeWidth={2.2} />
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold tracking-tight text-content-primary dark:text-white">
              چار باغ
            </span>
            <span className="mt-1 block text-xs text-content-muted">
              پنل مدیریت آموزشگاه
            </span>
          </span>
        </Link>

        <div
          className="
            mt-4 flex items-center gap-2 rounded-xl
            border border-elf/15 bg-elf/5 px-3 py-2.5
            dark:border-elf/20 dark:bg-elf/10
          "
        >
          <span className="flex size-7 items-center justify-center rounded-lg bg-elf/10 text-elf dark:bg-elf/20">
            <LayoutDashboard size={15} />
          </span>

          <span className="text-xs font-medium text-content-secondary dark:text-content-secondary">
            فضای مدیریت
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="بخش‌های داشبورد"
        aria-busy={loading}
        className="
          min-h-0 flex-1 overflow-y-auto overscroll-contain
          px-3 py-4
          [scrollbar-color:var(--color-gray-300)_transparent]
          [scrollbar-width:thin]
          dark:[scrollbar-color:var(--color-gray-700)_transparent]
        "
      >
        {loading ? (
          <SidebarSkeleton />
        ) : error ? (
          <div
            role="alert"
            className="
              mx-1 rounded-2xl border border-status-danger/30
              bg-status-danger-bg p-4
              dark:border-status-danger/30 dark:bg-status-danger-bg
            "
          >
            <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-status-danger-bg text-status-danger dark:bg-status-danger-bg dark:text-status-danger">
              <CircleAlert size={20} />
            </span>

            <p className="text-sm font-semibold text-status-danger dark:text-status-danger">
              دریافت مجوزها ناموفق بود
            </p>

            <p className="mt-2 wrap-break-word text-xs leading-6 text-status-danger dark:text-status-danger">
              {error}
            </p>

            <button
              type="button"
              onClick={() =>
                setReloadKey((current) => current + 1)
              }
              className="
                mt-4 inline-flex w-full items-center
                justify-center gap-2 rounded-xl
                bg-status-danger-solid px-3 py-2.5 text-sm
                font-semibold text-white
                transition-colors hover:brightness-95
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-status-danger focus-visible:ring-offset-2
                dark:focus-visible:ring-offset-surface-page
              "
            >
              <RefreshCw size={15} />
              تلاش مجدد
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <p className="px-3 text-[11px] font-bold tracking-wider text-content-muted dark:text-content-muted">
              منوی اصلی
            </p>

            {visibleGroups.map((group) => {
              const GroupIcon = group.icon;
              const isOpen = openGroups.has(group.title);
              const activeItemExists = group.items.some(
                (item) =>
                  isItemActive(pathname, item.href),
              );

              return (
                <section
                  key={group.title}
                  className="space-y-1"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.title)}
                    aria-expanded={isOpen}
                    className={`
                      group flex w-full items-center gap-3
                      rounded-xl px-3 py-3 text-right
                      transition-colors duration-150
                      focus-visible:outline-none
                      focus-visible:ring-2 focus-visible:ring-elf/50
                      ${
                        activeItemExists
                          ? "text-elf dark:text-elf"
                          : "text-content-secondary hover:bg-surface-subtle dark:text-content-muted dark:hover:bg-surface-muted"
                      }
                    `}
                  >
                    <span
                      className={`
                        flex size-9 shrink-0 items-center
                        justify-center rounded-xl transition-colors
                        ${
                          activeItemExists
                            ? "bg-elf/10 text-elf dark:bg-elf/15"
                            : "bg-surface-muted text-content-muted group-hover:bg-surface-muted dark:bg-surface-muted dark:text-content-muted dark:group-hover:bg-surface-muted"
                        }
                      `}
                    >
                      <GroupIcon size={18} strokeWidth={1.9} />
                    </span>

                    <span className="min-w-0 flex-1 text-sm font-semibold">
                      {group.title}
                    </span>

                    <span
                      className="
                        flex size-6 shrink-0 items-center
                        justify-center rounded-md
                        text-content-muted transition-colors
                        group-hover:text-content-secondary
                        dark:text-content-muted dark:group-hover:text-content-secondary
                      "
                    >
                      <ChevronDown
                        size={16}
                        className={`
                          transition-transform duration-200
                          ${isOpen ? "rotate-180" : ""}
                        `}
                      />
                    </span>
                  </button>

                  <div
                    className={`
                      grid transition-[grid-template-rows,opacity]
                      duration-200 ease-in-out
                      ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-70"
                      }
                    `}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <ul className="relative mr-[29px] space-y-1 border-r border-border-default pr-3 pt-1 dark:border-border-default">
                        {group.items.map((item) => {
                          const ItemIcon = item.icon;
                          const isActive = isItemActive(
                            pathname,
                            item.href,
                          );

                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                aria-current={
                                  isActive ? "page" : undefined
                                }
                                className={`
                                  group/item relative flex
                                  min-h-11 items-center gap-3
                                  rounded-xl px-3 py-2.5
                                  text-sm transition-all duration-150
                                  focus-visible:outline-none
                                  focus-visible:ring-2
                                  focus-visible:ring-elf/50
                                  ${
                                    isActive
                                      ? "bg-elf/10 font-semibold text-elf dark:bg-elf/15 dark:text-elf"
                                      : "text-content-secondary hover:bg-surface-muted hover:text-content-primary dark:text-content-muted dark:hover:bg-surface-muted dark:hover:text-content-primary"
                                  }
                                `}
                              >
                                {isActive && (
                                  <span
                                    aria-hidden="true"
                                    className="
                                      absolute -right-[17px] top-1/2
                                      h-6 w-[3px] -translate-y-1/2
                                      rounded-l-full bg-elf
                                    "
                                  />
                                )}

                                <ItemIcon
                                  size={17}
                                  strokeWidth={isActive ? 2.2 : 1.8}
                                  className={`
                                    shrink-0 transition-colors
                                    ${
                                      isActive
                                        ? "text-elf"
                                        : "text-content-muted group-hover/item:text-content-primary dark:text-content-muted dark:group-hover/item:text-content-secondary"
                                    }
                                  `}
                                />

                                <span className="min-w-0 flex-1 truncate">
                                  {item.title}
                                </span>

                                {isActive && (
                                  <span
                                    aria-hidden="true"
                                    className="size-1.5 shrink-0 rounded-full bg-elf"
                                  />
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </nav>

      {/* Signed-in user: fixed sidebar footer */}
      <div className="shrink-0 border-t border-border-default bg-surface-raised/95 p-3 dark:border-border-default dark:bg-surface-page">
        <div className="flex items-center gap-3 rounded-2xl border border-border-default bg-surface-subtle/90 p-3 shadow-sm dark:border-border-default dark:bg-surface-raised/70">
          <Link
            href="/dashboard/profile"
            aria-label="رفتن به صفحه پروفایل"
            title="پروفایل کاربر"
            className="group relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-elf/10 text-elf ring-1 ring-elf/20 transition duration-200 hover:-translate-y-0.5 hover:ring-2 hover:ring-elf/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf focus-visible:ring-offset-2 dark:bg-elf/15 dark:focus-visible:ring-offset-surface-page"
          >
            {currentUser?.profileImageUrl && !profileImageFailed ? (
              <img
                src={resolveApiAssetUrl(currentUser.profileImageUrl) ?? undefined}
                alt=""
                className="size-full object-cover"
                onError={() => setProfileImageFailed(true)}
              />
            ) : (
              <span className="text-sm font-bold" aria-hidden="true">
                {String(currentUser?.firstName?.trim().charAt(0) ?? "") + String(currentUser?.lastName?.trim().charAt(0) ?? "") || "؟"}
              </span>
            )}
            <span className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-black/5 dark:ring-white/10" />
          </Link>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-content-primary">
              {currentUser?.fullName?.trim() ||
                (String(currentUser?.firstName ?? "") + " " + String(currentUser?.lastName ?? "")).trim() ||
                "کاربر چار باغ"}
            </p>
            <p className="mt-1 truncate text-[11px] text-content-muted">
              حساب کاربری
            </p>
          </div>

          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full bg-status-success ring-4 ring-status-success/15"
          />
        </div>
      </div>
    </aside>
  );
}
