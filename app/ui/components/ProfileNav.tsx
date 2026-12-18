
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Settings,
  LogIn,
  LogOut,
  LoaderCircle,
  UserRound,
  GraduationCap,
  Users,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";

import Notifications from "./Notifications";
import Theme from "./Theme";
import ActiveContextSwitcher from "./ActiveContextSwitcher";
import { useClickOutside } from "@/app/Hooks/useClickOutside";
import { IUser } from "@/lib/types";
import { API_BASE_URL } from "@/lib/config";

function clearAuthentication() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  localStorage.removeItem("currentBranchId");
  localStorage.removeItem("activeRoleId");
}

function getDisplayName(user: IUser): string {
  const fullName = user.fullName?.trim();

  if (fullName) {
    return fullName;
  }

  return `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || "کاربر";
}

export default function ProfileNav() {
  const router = useRouter();
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  useClickOutside(menuRef, () => setIsOpen(false));

  useEffect(() => {
    let cancelled = false;

    async function fetchUserData() {
      const token =
        localStorage.getItem("accessToken") ??
        localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/me`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          },
        );

        if (response.status === 401) {
          clearAuthentication();

          if (!cancelled) {
            setUser(null);
            router.replace("/login");
          }

          return;
        }

        if (!response.ok) {
          throw new Error("Failed to fetch current user");
        }

        const data: IUser = await response.json();

        if (!cancelled) {
          setUser(data);
          localStorage.setItem("user", JSON.stringify(data));
        }
      } catch {
        if (!cancelled) {
          toast.error("دریافت اطلاعات کاربر ناموفق بود.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchUserData();

    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!isOpen) return;

    const getMenuItems = () =>
      Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled]), [role="menuitemradio"]:not([disabled])') ?? []);
    const items = getMenuItems();
    items[0]?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        menuTriggerRef.current?.focus();
        return;
      }

      if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") return;
      const currentItems = getMenuItems();
      if (currentItems.length === 0) return;
      event.preventDefault();
      const currentIndex = currentItems.indexOf(document.activeElement as HTMLElement);
      if (event.key === "Home") currentItems[0].focus();
      else if (event.key === "End") currentItems[currentItems.length - 1].focus();
      else {
        const direction = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = currentIndex < 0
          ? 0
          : (currentIndex + direction + currentItems.length) % currentItems.length;
        currentItems[nextIndex].focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    const refreshToken = localStorage.getItem("refreshToken");
    const accessToken =
      localStorage.getItem("accessToken") ??
      localStorage.getItem("token");

    try {
      if (refreshToken && accessToken) {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/logout`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ refreshToken }),
          },
        );

        if (!response.ok && response.status !== 401) {
          toast.error(
            "خروج در سرور کامل نشد؛ اطلاعات محلی پاک می‌شود.",
          );
        }
      }
    } catch {
      toast.error(
        "ارتباط با سرور برقرار نشد؛ خروج محلی انجام می‌شود.",
      );
    } finally {
      clearAuthentication();

      setUser(null);
      setIsOpen(false);
      setLoggingOut(false);

      router.replace("/");
      router.refresh();
    }
  }

  if (loading) {
    return (
      <div
        className="flex items-center gap-3"
        aria-label="در حال دریافت اطلاعات کاربر"
      >
        <div className="size-9 animate-pulse rounded-xl bg-surface-muted dark:bg-surface-raised" />
        <div className="hidden space-y-2 sm:block">
          <div className="h-3 w-20 animate-pulse rounded bg-surface-muted dark:bg-surface-raised" />
          <div className="h-2.5 w-14 animate-pulse rounded bg-surface-muted dark:bg-surface-raised" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        dir="rtl"
        className="
          flex items-center gap-2 rounded-2xl
          border border-border-default bg-surface-raised p-1.5
          shadow-sm
          border-border-default dark:bg-surface-page
        "
      >
        <Link
          href="/login"
          className="
            inline-flex min-h-11 items-center gap-2
            rounded-xl bg-elf px-4 py-2
            text-sm font-semibold text-white
            transition-colors hover:bg-elf/90
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-elf/50 focus-visible:ring-offset-2
            dark:focus-visible:ring-offset-surface-page
          "
        >
          <LogIn size={17} />
          <span>ورود</span>
        </Link>

        <div className="flex size-11 items-center justify-center rounded-xl text-content-secondary transition-colors hover:bg-surface-muted dark:text-content-secondary dark:hover:bg-surface-muted">
          <Theme />
        </div>
      </div>
    );
  }

  const displayName = getDisplayName(user);
  const profileImageUrl = user.profileImageUrl?.trim();

  const showProfileImage =
    Boolean(profileImageUrl) && !imageFailed;

  return (
    <div
      dir="rtl"
      className="
        relative z-50 flex items-center gap-2
        rounded-2xl border border-border-default
        bg-surface-raised p-1.5 shadow-sm
        border-border-default dark:bg-surface-page
      "
    >
      {/* Profile menu */}
      <div ref={menuRef} className="relative">
        <div className="flex items-center gap-1">
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={() => setIsOpen((previous) => !previous)}
            aria-expanded={isOpen}
            aria-haspopup="menu"
            aria-controls="account-actions-menu"
            aria-label="باز کردن منوی حساب کاربری"
            className="group flex min-h-11 items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/50 dark:hover:bg-surface-muted"
          >
            <span className="min-w-0 max-w-36 truncate text-sm font-bold text-content-primary dark:text-content-primary sm:max-w-44">
              {displayName}
            </span>
            <ChevronDown
              size={15}
              className={isOpen ? "shrink-0 rotate-180 text-content-muted transition-transform duration-200" : "shrink-0 text-content-muted transition-transform duration-200"}
            />
          </button>
        </div>

        {isOpen && (
          <div
            id="account-actions-menu"
            role="menu"
            aria-label="گزینه‌های حساب کاربری"
            className="
              fixed left-3 right-3 top-[4.5rem] z-[70] max-h-[calc(100dvh-5.5rem)] w-auto
              overflow-y-auto overscroll-contain rounded-2xl
              sm:absolute sm:left-0 sm:right-auto sm:top-full sm:mt-3 sm:w-80
              border border-border-default bg-surface-raised
              shadow-xl shadow-gray-900/10
              ring-1 ring-black/2
              border-border-default dark:bg-surface-page
              dark:shadow-black/30
            "
          >
            {/* User summary */}
            <div className="border-b border-border-default bg-surface-subtle/80 p-4 border-border-default dark:bg-surface-page/60">
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-elf/10 text-elf dark:bg-elf/15">
                  {showProfileImage ? (
                    <Image
                      width={44}
                      height={44}
                      src={profileImageUrl!}
                      alt={displayName}
                      unoptimized
                      onError={() => setImageFailed(true)}
                      className="size-full object-cover"
                    />
                  ) : (
                    <UserRound size={24} />
                  )}
                </span>

                <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-content-primary dark:text-content-primary">
                      {displayName}
                    </p>
                    <p className="mt-1 text-xs text-content-muted dark:text-content-muted">
                      حساب کاربری چار باغ
                    </p>
                  </div>

                  <Link
                    href={isDashboard ? "/dashboard/profile" : "/user/profile"}
                    role="menuitem"
                    aria-label="رفتن به پروفایل کاربری"
                    title="پروفایل کاربری"
                    onClick={() => setIsOpen(false)}
                    className="
                      inline-flex size-10 shrink-0 items-center justify-center
                      rounded-xl border border-border-default bg-surface-raised
                      text-content-secondary transition-colors
                      hover:border-elf/30 hover:bg-elf/10 hover:text-elf
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/50
                      dark:bg-surface-page dark:hover:bg-elf/10 dark:hover:text-elf
                    "
                  >
                    <Settings size={18} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 text-[11px] text-content-muted dark:text-content-muted">
                <span className="size-1.5 rounded-full bg-elf" />
                حساب شما فعال است
              </div>
            </div>

            {/* Active roles and branches */}
            <ActiveContextSwitcher />

            <div className="space-y-1 border-b border-border-default p-2">
              <Link href="/user/profile" role="menuitem" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-content-secondary transition-colors hover:bg-surface-subtle hover:text-elf">
                <UserRound size={17} /> پروفایل من
              </Link>
              <Link href="/my-invoices" role="menuitem" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-content-secondary transition-colors hover:bg-surface-subtle hover:text-elf"><span>فاکتورها و پرداخت‌های من</span></Link>
              <Link href="/enrollment/requests" role="menuitem" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-content-secondary transition-colors hover:bg-surface-subtle hover:text-elf">
                <GraduationCap size={17} /> پیگیری درخواست‌های ثبت‌نام
              </Link>
              <Link href="/my-learning" role="menuitem" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-content-secondary transition-colors hover:bg-surface-subtle hover:text-elf">
                <GraduationCap size={17} /> مسیر آموزشی من
              </Link>
              <Link href="/my-children" role="menuitem" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-content-secondary transition-colors hover:bg-surface-subtle hover:text-elf">
                <Users size={17} /> گزارش آموزشی فرزندان
              </Link>
            </div>

            {/* Account action */}
            <div className="p-2">
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                disabled={loggingOut}
                className="
                  group flex min-h-11 w-full items-center
                  gap-3 rounded-xl px-3 py-2.5
                  text-sm text-status-danger transition-colors
                  hover:bg-status-danger-bg
                  focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-status-danger/40
                  disabled:cursor-not-allowed disabled:opacity-60
                  dark:text-status-danger dark:hover:bg-status-danger-bg
                "
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-status-danger-bg text-status-danger dark:bg-status-danger-bg dark:text-status-danger">
                  {loggingOut ? (
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                  ) : (
                    <LogOut size={17} />
                  )}
                </span>

                <span className="flex-1 text-right font-medium">
                  {loggingOut
                    ? "در حال خروج..."
                    : "خروج از حساب"}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Notifications */}
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl text-content-secondary transition-colors hover:bg-surface-muted dark:text-content-secondary dark:hover:bg-surface-muted">
        <Notifications />
      </div>

      {/* Theme */}
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl text-content-secondary transition-colors hover:bg-surface-muted dark:text-content-secondary dark:hover:bg-surface-muted">
        <Theme />
      </div>
    </div>
  );
}
