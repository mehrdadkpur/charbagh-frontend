"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarDays, ChevronLeft, ClipboardCheck, GraduationCap, LayoutDashboard, UserRound, Users, Activity } from "lucide-react";

const items = [
  { href: "/teacher", title: "نمای کلی", description: "خلاصه فعالیت‌های آموزشی", icon: LayoutDashboard, exact: true },
  { href: "/teacher/assignments", title: "تخصیص‌های من", description: "پذیرش تخصیص‌های جدید", icon: ClipboardCheck },
  { href: "/teacher/placement-sessions", title: "جلسات تعیین سطح", description: "ثبت ارزیابی پذیرش هنرجو", icon: GraduationCap },
  { href: "/teacher/students", title: "هنرجویان من", description: "فهرست هنرجویان تخصیص‌یافته", icon: Users },
  { href: "/teacher/schedule", title: "تقویم جلسات", description: "برنامه پیش‌رو", icon: CalendarDays },
  { href: "/teacher/sessions", title: "جلسات آموزشی", description: "حضور و غیاب و تکمیل جلسه", icon: ClipboardCheck },
  { href: "/teacher/practices", title: "تمرین‌ها", description: "بررسی تمرین‌های ارسالی", icon: BookOpen },
  { href: "/teacher/evaluations", title: "ارزیابی‌ها", description: "ثبت بازخورد آموزشی", icon: Activity },
  { href: "/teacher/availability", title: "زمان‌های آزاد", description: "مدیریت زمان‌های قابل رزرو", icon: CalendarDays },
  { href: "/teacher/profile", title: "پروفایل حرفه‌ای", description: "مشخصات و سازهای تدریس", icon: UserRound },
];

function active(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export default function TeacherSidebar() {
  const pathname = usePathname();
  return <aside className="flex h-full w-[17.5rem] flex-col border-l border-border-default bg-surface-raised">
    <div className="border-b border-border-default p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-elf text-white"><GraduationCap size={23}/></span>
        <div><p className="text-sm font-extrabold text-content-primary">پنل مدرس چهارباغ</p><p className="mt-1 text-xs text-content-muted">فضای اختصاصی تدریس</p></div>
      </div>
    </div>
    <nav aria-label="منوی پنل مدرس" className="flex-1 space-y-1 overflow-y-auto p-3">
      <p className="mb-3 px-3 pt-2 text-[11px] font-bold text-content-muted">فضای آموزشی من</p>
      {items.map(item => {
        const Icon = item.icon;
        const selected = active(pathname, item.href, item.exact);
        return <Link key={item.href} href={item.href} aria-current={selected ? "page" : undefined}
          className={`group flex min-h-14 items-center gap-3 rounded-xl px-3 py-2.5 transition ${selected ? "bg-elf text-white shadow-sm" : "text-content-secondary hover:bg-surface-subtle hover:text-content-primary"}`}>
          <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-white/15" : "bg-surface-muted text-content-muted group-hover:text-elf"}`}><Icon size={18}/></span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{item.title}</span><span className={`mt-1 block truncate text-[11px] ${selected ? "text-white/75" : "text-content-muted"}`}>{item.description}</span></span>
          <ChevronLeft size={15} className={selected ? "text-white/70" : "text-content-muted opacity-0 group-hover:opacity-100"}/>
        </Link>;
      })}
    </nav>
    <div className="space-y-2 border-t border-border-default p-3">
      <Link href="/dashboard" className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-surface-muted px-3 text-xs font-semibold text-content-secondary hover:text-elf">ورود به پنل مدیریت <ChevronLeft size={15}/></Link>
      <Link href="/" className="flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold text-content-muted hover:bg-surface-subtle hover:text-content-primary">بازگشت به وب‌سایت</Link>
    </div>
  </aside>;
}
