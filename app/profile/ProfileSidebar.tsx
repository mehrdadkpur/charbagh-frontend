"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen, ChevronLeft, CreditCard, FileText, GraduationCap,
  LayoutDashboard, LockKeyhole, Menu, UserRound, Users, X,
} from "lucide-react";

const items = [
  { href: "/profile", title: "نمای کلی", description: "خلاصه حساب و فعالیت‌ها", icon: LayoutDashboard, exact: true },
  { href: "/profile/details", title: "پروفایل و اطلاعات حساب", description: "مشخصات و اطلاعات تماس", icon: UserRound },
  { href: "/profile/invoices", title: "فاکتورها و پرداخت‌ها", description: "صورتحساب و رسیدها", icon: CreditCard },
  { href: "/profile/learning", title: "مسیر آموزشی من", description: "جلسات، تمرین و ارزیابی", icon: BookOpen },
  { href: "/profile/requests", title: "درخواست‌های ثبت‌نام", description: "پیگیری مراحل پذیرش", icon: FileText },
  { href: "/profile/children", title: "پرونده فرزندان", description: "گزارش آموزشی خانواده", icon: Users },
  { href: "/profile/security", title: "امنیت حساب", description: "رمز عبور و ورود", icon: LockKeyhole },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export default function ProfileSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [pathname]);

  const navigation = (
    <nav aria-label="بخش‌های پنل شخصی" className="space-y-1">
      {items.map(({ href, title, description, icon: Icon, exact }) => {
        const active = isActive(pathname, href, exact);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`group flex min-h-[3.65rem] items-center gap-3 rounded-xl px-3 py-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/50 ${
              active
                ? "bg-elf text-white shadow-md shadow-elf/15"
                : "text-content-secondary hover:bg-surface-muted hover:text-content-primary"
            }`}
          >
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
              active ? "bg-white/15 text-white" : "bg-surface-muted text-content-muted group-hover:text-elf"
            }`}>
              <Icon size={19} strokeWidth={active ? 2.2 : 1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">{title}</span>
              <span className={`mt-1 block truncate text-[11px] ${active ? "text-white/75" : "text-content-muted"}`}>{description}</span>
            </span>
            <ChevronLeft size={16} className={active ? "text-white/70" : "text-content-muted opacity-0 transition group-hover:opacity-100"} />
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="mb-4 flex items-center justify-between rounded-2xl border border-border-default bg-surface-raised p-3 shadow-sm md:hidden">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-elf/10 text-elf"><LayoutDashboard size={20}/></span>
          <div><p className="text-sm font-extrabold text-content-primary">پنل شخصی من</p><p className="mt-1 text-[11px] text-content-muted">دسترسی به بخش‌های حساب</p></div>
        </div>
        <button type="button" onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen} aria-controls="profile-mobile-sidebar" className="flex size-10 items-center justify-center rounded-xl bg-surface-muted text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/50"><Menu size={20}/><span className="sr-only">باز کردن منوی پنل شخصی</span></button>
      </div>

      <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm md:flex">
        <div className="border-b border-border-default p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-elf text-white shadow-sm"><UserRound size={22}/></span>
            <div><p className="text-sm font-extrabold text-content-primary">فضای شخصی چهارباغ</p><p className="mt-1 text-xs text-content-muted">مدیریت حساب کاربری</p></div>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <p className="mb-3 px-3 text-[11px] font-bold tracking-wide text-content-muted">منوی حساب کاربری</p>
          {navigation}
        </div>
        <div className="border-t border-border-default p-3">
          <Link href="/" className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-surface-muted px-3 text-xs font-semibold text-content-secondary transition hover:text-elf">بازگشت به وب‌سایت چهارباغ <ChevronLeft size={15}/></Link>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[110] md:hidden">
          <button type="button" aria-label="بستن منوی پنل شخصی" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"/>
          <aside id="profile-mobile-sidebar" role="dialog" aria-modal="true" aria-label="منوی پنل شخصی" className="absolute inset-y-0 right-0 z-10 flex h-full w-[min(21rem,88vw)] flex-col overflow-y-auto border-l border-border-default bg-surface-raised p-4 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-border-default pb-4">
              <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-elf text-white"><UserRound size={20}/></span><div><p className="text-sm font-extrabold text-content-primary">فضای شخصی چهارباغ</p><p className="mt-1 text-xs text-content-muted">مدیریت حساب کاربری</p></div></div>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="بستن منو" className="flex size-10 items-center justify-center rounded-xl bg-surface-muted text-content-secondary"><X size={19}/></button>
            </div>
            {navigation}
            <Link href="/" className="mt-auto flex min-h-11 items-center justify-center gap-2 rounded-xl bg-surface-muted px-3 text-xs font-semibold text-content-secondary">بازگشت به وب‌سایت <ChevronLeft size={15}/></Link>
          </aside>
        </div>
      )}
    </>
  );
}
