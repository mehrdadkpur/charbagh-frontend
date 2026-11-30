"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Music2, X } from "lucide-react";
import Link from "next/link";
import DashboardSidebar from "./DashboardSidebar";
import DashboardHeader from "./DashboardHeader";

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuPanelRef = useRef<HTMLElement | null>(null);
  const wasMobileMenuOpen = useRef(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      if (wasMobileMenuOpen.current) mobileMenuTriggerRef.current?.focus();
      wasMobileMenuOpen.current = false;
      return;
    }

    wasMobileMenuOpen.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = mobileMenuPanelRef.current;
    const getFocusable = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.offsetParent !== null);

    const focusable = getFocusable();
    (focusable[0] ?? panel)?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const current = getFocusable();
      if (current.length === 0) {
        event.preventDefault();
        panel?.focus();
        return;
      }
      const first = current[0];
      const last = current[current.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panel?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <div dir="rtl" className="min-h-screen overflow-x-clip bg-surface-subtle text-content-primary dark:bg-surface-page dark:text-content-primary">
      <div className="hidden min-h-screen md:flex">
        <aside className="sticky top-0 h-screen shrink-0">
          <DashboardSidebar />
        </aside>
        <div className="min-w-0 flex-1">
          <div className="sticky top-0 z-40 border-b border-border-default bg-surface-raised/90 px-5 backdrop-blur-xl dark:bg-surface-page lg:px-8">
            <DashboardHeader />
          </div>
          <main className="min-w-0">{children}</main>
        </div>
      </div>

      <div className="min-h-screen md:hidden">
        <header className="sticky top-0 z-40 flex min-h-16 items-center justify-between gap-2 border-b border-border-default bg-surface-raised/95 px-2 shadow-sm backdrop-blur-xl sm:gap-3 sm:px-5">
          <button
            ref={mobileMenuTriggerRef}
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="باز کردن منوی مدیریت"
            aria-expanded={mobileMenuOpen}
            aria-controls="dashboard-mobile-sidebar"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl text-content-secondary transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf dark:text-content-primary dark:hover:bg-surface-muted"
          >
            <Menu size={23} aria-hidden="true" />
          </button>
          <Link href="/dashboard" aria-label="صفحه اصلی داشبورد" className="flex min-w-0 flex-1 items-center gap-2">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-elf text-white">
              <Music2 size={20} aria-hidden="true" />
            </span>
            <span className="truncate text-sm font-extrabold text-content-primary dark:text-white">داشبورد چهارباغ</span>
          </Link>
          <div className="min-w-0 shrink-0 [&>section]:!pt-0 [&>section]:!pl-0 [&>section]:!justify-end [&>section>div]:!gap-1">
            <DashboardHeader />
          </div>
        </header>
        <main className="min-w-0">{children}</main>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <button
            type="button"
            aria-label="بستن منوی مدیریت"
            onClick={() => setMobileMenuOpen(false)}
            tabIndex={-1}
            className="absolute inset-0 bg-gray-950/55 backdrop-blur-[2px]"
          />
          <aside
            id="dashboard-mobile-sidebar"
            ref={mobileMenuPanelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="منوی مدیریت"
            className="absolute inset-y-0 right-0 z-10 h-full w-[min(18rem,88vw)] overflow-y-auto overscroll-contain shadow-2xl [&>aside]:!w-full"
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="بستن منو"
              className="absolute left-3 top-3 z-20 flex size-11 items-center justify-center rounded-xl bg-surface-raised text-content-secondary shadow-sm transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf dark:text-content-primary"
            >
              <X size={19} aria-hidden="true" />
            </button>
            <DashboardSidebar />
          </aside>
        </div>
      )}
    </div>
  );
}
