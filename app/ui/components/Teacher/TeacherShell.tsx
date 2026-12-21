"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Link from "next/link";
import { GraduationCap, Menu, X } from "lucide-react";
import ProfileNav from "@/app/ui/components/ProfileNav";
import TeacherSidebar from "./TeacherSidebar";

const TITLES: Array<[string, string]> = [
  ["/teacher/assignments", "تخصیص‌های من"],
  ["/teacher/students", "هنرجویان من"],
  ["/teacher/schedule", "تقویم جلسات"],
  ["/teacher/sessions", "جلسات آموزشی"],
  ["/teacher/practices", "تمرین‌های هنرجویان"],
  ["/teacher/evaluations", "ارزیابی‌ها"],
  ["/teacher/availability", "زمان‌های آزاد من"],
  ["/teacher/profile", "پروفایل حرفه‌ای"],
  ["/teacher", "نمای کلی مدرس"],
];

function titleFor(pathname: string) {
  return TITLES.find(([path]) => pathname === path || (path !== "/teacher" && pathname.startsWith(path + "/")))?.[1] ?? "پنل مدرس";
}

export default function TeacherShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = panelRef.current;
    const focusable = () => Array.from(panel?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])') ?? [])
      .filter(element => element.offsetParent !== null);
    (focusable()[0] ?? panel)?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setMobileOpen(false); triggerRef.current?.focus(); return; }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) { event.preventDefault(); panel?.focus(); return; }
      if (event.shiftKey && document.activeElement === elements[0]) { event.preventDefault(); elements[elements.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === elements[elements.length - 1]) { event.preventDefault(); elements[0].focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", onKeyDown); };
  }, [mobileOpen]);

  return <div dir="rtl" className="min-h-screen overflow-x-clip bg-surface-subtle text-content-primary">
    <div className="hidden min-h-screen md:flex">
      <aside className="sticky top-0 h-screen shrink-0"><TeacherSidebar/></aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex min-h-[4.5rem] items-center justify-between gap-4 border-b border-border-default bg-surface-raised/90 px-5 backdrop-blur-xl lg:px-8">
          <div><p className="text-[11px] font-medium text-content-muted">فضای اختصاصی مدرس</p><h1 className="mt-1 text-base font-extrabold text-content-primary">{titleFor(pathname)}</h1></div>
          <ProfileNav/>
        </header>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
    <div className="min-h-screen md:hidden">
      <header className="sticky top-0 z-40 flex min-h-16 items-center justify-between gap-2 border-b border-border-default bg-surface-raised/95 px-3 shadow-sm backdrop-blur-xl">
        <button ref={triggerRef} type="button" onClick={() => setMobileOpen(true)} aria-label="باز کردن منوی مدرس" aria-expanded={mobileOpen} aria-controls="teacher-mobile-sidebar" className="flex size-11 items-center justify-center rounded-xl text-content-secondary hover:bg-surface-muted"><Menu size={22}/></button>
        <Link href="/teacher" className="flex min-w-0 flex-1 items-center gap-2"><span className="flex size-9 items-center justify-center rounded-xl bg-elf text-white"><GraduationCap size={20}/></span><span className="truncate text-sm font-extrabold">{titleFor(pathname)}</span></Link>
        <div className="shrink-0"><ProfileNav/></div>
      </header>
      <main className="min-w-0">{children}</main>
    </div>
    {mobileOpen && <div className="fixed inset-0 z-[100] md:hidden">
      <button type="button" aria-label="بستن منوی مدرس" onClick={() => setMobileOpen(false)} tabIndex={-1} className="absolute inset-0 bg-gray-950/55 backdrop-blur-[2px]"/>
      <aside id="teacher-mobile-sidebar" ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="منوی پنل مدرس" className="absolute inset-y-0 right-0 z-10 h-full w-[min(18rem,88vw)] shadow-2xl">
        <button type="button" onClick={() => setMobileOpen(false)} aria-label="بستن منو" className="absolute left-3 top-3 z-20 flex size-10 items-center justify-center rounded-xl bg-surface-raised text-content-secondary shadow-sm"><X size={19}/></button>
        <TeacherSidebar/>
      </aside>
    </div>}
  </div>;
}
