"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, MessageCircle, Newspaper } from "lucide-react";
import toast from "react-hot-toast";
import { fetchPendingBlogs, fetchGuidances } from "@/lib/requests";
import { getStatusDisplayText } from "@/helper/notification-status";
import type { IContact } from "@/lib/types";
import type { CmsBlog } from "@/lib/contentTypes";
import { apiFetch } from "@/lib/apiFetch";
import { extractPermissions, hasPermission, toPermissionKeys, type PermissionResponse } from "@/lib/dashboardPermissions";

type SystemNotification = { id: string; type: string; title: string; message: string; targetUrl: string | null; isRead: boolean; createdAt: string };

const Notifications = () => {
  const [systemNotifications, setSystemNotifications] = useState<SystemNotification[]>([]);
  const [systemNotificationsLoaded, setSystemNotificationsLoaded] = useState(false);
  const [guidances, setGuidances] = useState<IContact[]>([]);
  const [blogs, setBlogs] = useState<CmsBlog[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [canViewGuidances, setCanViewGuidances] = useState(false);
  const [canManageGuidances, setCanManageGuidances] = useState(false);
  const [canViewBlogs, setCanViewBlogs] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const notificationRef = useRef<HTMLDivElement>(null);

  const unreadGuides = guidances.filter((guide) => Number(guide.status) === 1);
  const unconfirmedBlogs = blogs.filter((blog) => Number(blog.status) === 1);
  const totalNotifications = unreadGuides.length + unconfirmedBlogs.length + systemNotifications.filter(x => !x.isRead).length;

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      const token = localStorage.getItem("accessToken");
      const branchId = localStorage.getItem("currentBranchId");

      if (!token || !branchId) {
        setGuidances([]);
        setBlogs([]);
        setCanViewGuidances(false);
        setCanManageGuidances(false);
        setCanViewBlogs(false);
        setPermissionsLoaded(true);
        return;
      }

      setPermissionsLoaded(false);
      try {
        const permissionResponse = await apiFetch<PermissionResponse>("/api/Permissions/current");
        const permissionKeys = toPermissionKeys(extractPermissions(permissionResponse));
        const canViewContacts = hasPermission(permissionKeys, "Contacts", ["View"]);
        const canManageContacts = hasPermission(permissionKeys, "Contacts", ["Manage"]);
        const canViewPendingBlogs = hasPermission(permissionKeys, "Blogs", ["View"]);

        if (cancelled) return;
        setCanViewGuidances(canViewContacts);
        setCanManageGuidances(canManageContacts);
        setCanViewBlogs(canViewPendingBlogs);
        setPermissionsLoaded(true);

        const [guidanceResult, blogResult] = await Promise.allSettled([
          canViewContacts ? fetchGuidances() : Promise.resolve([] as IContact[]),
          canViewPendingBlogs ? fetchPendingBlogs() : Promise.resolve([] as CmsBlog[]),
        ]);

        if (cancelled) return;
        setGuidances(guidanceResult.status === "fulfilled" ? guidanceResult.value || [] : []);
        setBlogs(blogResult.status === "fulfilled" ? blogResult.value || [] : []);

        if (guidanceResult.status === "rejected" && (guidanceResult.reason as { status?: number })?.status !== 403) {
          console.error("Error loading guidance notifications:", guidanceResult.reason);
        }
        if (blogResult.status === "rejected" && (blogResult.reason as { status?: number })?.status !== 403) {
          console.error("Error loading blog notifications:", blogResult.reason);
        }
      } catch (error) {
        if (!cancelled) {
          setGuidances([]);
          setBlogs([]);
          setCanViewGuidances(false);
          setCanManageGuidances(false);
          setCanViewBlogs(false);
          setPermissionsLoaded(true);
        }
        console.error("Error loading notification permissions:", error);
      }
    };

    void loadData();
    const intervalId = window.setInterval(() => void loadData(), 60000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [reloadKey]);

  useEffect(() => {
    let cancelled = false;
    const loadSystemNotifications = async () => {
      if (!localStorage.getItem("accessToken")) {
        if (!cancelled) { setSystemNotifications([]); setSystemNotificationsLoaded(true); }
        return;
      }
      try {
        const items = await apiFetch<SystemNotification[]>("/api/Notifications/mine?limit=50", { includeBranch: false });
        if (!cancelled) setSystemNotifications(items);
      } catch (error) {
        if (!cancelled) setSystemNotifications([]);
        console.error("Error loading personal notifications:", error);
      } finally {
        if (!cancelled) setSystemNotificationsLoaded(true);
      }
    };
    void loadSystemNotifications();
    const intervalId = window.setInterval(() => void loadSystemNotifications(), 60000);
    return () => { cancelled = true; window.clearInterval(intervalId); };
  }, [reloadKey]);

  const markSystemNotificationRead = async (id: string) => {
    try {
      await apiFetch("/api/Notifications/" + id + "/read", { method: "POST", includeBranch: false });
      setSystemNotifications(items => items.map(item => item.id === id ? { ...item, isRead: true } : item));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "به‌روزرسانی اعلان ناموفق بود.");
    }
  };

  useEffect(() => {
    const refreshForActiveContext = () => {
      setGuidances([]);
      setBlogs([]);
      setIsOpen(false);
      setPermissionsLoaded(false);
      setReloadKey((current) => current + 1);
    };

    window.addEventListener("activeRoleChanged", refreshForActiveContext);
    window.addEventListener("currentBranchChanged", refreshForActiveContext);
    return () => {
      window.removeEventListener("activeRoleChanged", refreshForActiveContext);
      window.removeEventListener("currentBranchChanged", refreshForActiveContext);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const updateGuidanceStatus = async (id: string) => {
    if (!canManageGuidances) return;
    try {
      await apiFetch(`/api/Contacts/${id}/processing`, {
        method: "PATCH",
      });

      setGuidances((previous) =>
        previous.map((guide) =>
          guide.id === id ? { ...guide, status: 2 } : guide,
        ),
      );
      toast.success("وضعیت درخواست با موفقیت به‌روزرسانی شد");
    } catch (error) {
      console.error("Error updating guidance status:", error);
      toast.error(
        error instanceof Error ? error.message : "خطا در به‌روزرسانی وضعیت",
      );
    }
  };

  if ((!permissionsLoaded && !systemNotificationsLoaded) || (!canViewGuidances && !canViewBlogs && systemNotifications.length === 0)) return null;

  return (
    <div className="relative font-Dana" ref={notificationRef}>
      <button
        type="button"
        aria-label={totalNotifications > 0 ? `اعلان‌ها، ${totalNotifications} مورد جدید` : "اعلان‌ها"}
        aria-expanded={isOpen}
        aria-controls="notification-panel"
        onClick={() => setIsOpen((previous) => !previous)}
        className="relative flex size-10 shrink-0 items-center justify-center rounded-xl text-gray-600 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/50 dark:text-gray-300 dark:hover:bg-gray-800"
      >
        <Bell size={20} aria-hidden="true" />
        {totalNotifications > 0 && (
          <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-status-danger px-1 text-[10px] font-bold leading-none text-white dark:border-gray-950">
            {totalNotifications > 99 ? "۹۹+" : totalNotifications.toLocaleString("fa-IR")}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          id="notification-panel"
          aria-label="فهرست اعلان‌ها"
          className="fixed left-3 right-3 top-[4.5rem] z-[70] max-h-[min(70vh,34rem)] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3 text-gray-800 shadow-2xl shadow-gray-950/15 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100 sm:absolute sm:left-0 sm:right-auto sm:top-full sm:mt-3 sm:w-80 sm:max-w-[calc(100vw-2rem)]"
        >
          <div className="mb-3 flex items-center justify-between gap-3 px-1">
            <h3 className="text-sm font-bold">اعلان‌ها</h3>
            <span className="rounded-full bg-elf/10 px-2.5 py-1 text-xs font-semibold text-elf dark:bg-elf/20">
              {totalNotifications.toLocaleString("fa-IR")} مورد جدید
            </span>
          </div>

          {systemNotifications.length > 0 && (
            <div className="mb-3 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
              <h4 className="flex items-center justify-between gap-2 bg-elf/10 px-3 py-2.5 text-xs font-bold text-elf">
                <span className="flex items-center gap-2"><Bell size={15} />اعلان‌های شخصی و آموزشی</span>
                <span>{systemNotifications.filter(x => !x.isRead).length.toLocaleString("fa-IR")} خوانده‌نشده</span>
              </h4>
              <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                {systemNotifications.map(item => (
                  <li key={item.id}>
                    {item.targetUrl?.startsWith("/") ? (
                      <Link href={item.targetUrl} onClick={() => { if (!item.isRead) void markSystemNotificationRead(item.id); setIsOpen(false); }}
                        className={"block px-3 py-3 text-right transition-colors hover:bg-elf/5 " + (item.isRead ? "opacity-70" : "bg-elf/[0.03]")}>
                        <span className="flex items-center justify-between gap-2"><strong className="text-sm">{item.title}</strong>{!item.isRead && <i className="size-2 shrink-0 rounded-full bg-elf" />}</span>
                        <span className="mt-1 block text-xs leading-6 text-gray-600 dark:text-gray-300">{item.message}</span>
                        <time className="mt-1 block text-[10px] text-gray-400">{new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",dateStyle:"short",timeStyle:"short"}).format(new Date(item.createdAt))}</time>
                      </Link>
                    ) : (
                      <button type="button" onClick={() => { if (!item.isRead) void markSystemNotificationRead(item.id); }}
                        className={"block w-full px-3 py-3 text-right transition-colors hover:bg-elf/5 " + (item.isRead ? "opacity-70" : "bg-elf/[0.03]")}>
                        <span className="flex items-center justify-between gap-2"><strong className="text-sm">{item.title}</strong>{!item.isRead && <i className="size-2 shrink-0 rounded-full bg-elf" />}</span>
                        <span className="mt-1 block text-xs leading-6 text-gray-600 dark:text-gray-300">{item.message}</span>
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {canViewGuidances && (
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <h4 className="flex items-center gap-2 bg-status-success-bg px-3 py-2.5 text-xs font-bold text-status-success dark:bg-status-success-bg dark:text-status-success">
              <MessageCircle size={15} />
              درخواست‌های مشاوره
            </h4>
            {unreadGuides.length > 0 ? (
              <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                {unreadGuides.map((guide) => {
                  const mobile = (guide.mobile ?? "").replace(
                    /(\d{4})(\d{3})(\d{4})/,
                    "$1-$2-$3",
                  );
                  return (
                    <li key={guide.id}>
                      {canManageGuidances ? (
                      <button
                        type="button"
                        onClick={() => void updateGuidanceStatus(guide.id)}
                        className="w-full px-3 py-3 text-right transition-colors hover:bg-status-success-bg/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-elf dark:hover:bg-status-success-bg"
                      >
                        <span className="block text-sm font-semibold">{guide.fullName}</span>
                        {mobile && <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400" dir="ltr">{mobile}</span>}
                        <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
                          {getStatusDisplayText(guide.status)}
                        </span>
                      </button>
                      ) : (
                        <div className="px-3 py-3 text-right">
                          <span className="block text-sm font-semibold">{guide.fullName}</span>
                          {mobile && <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400" dir="ltr">{mobile}</span>}
                          <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">{getStatusDisplayText(guide.status)}</span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-3 py-4 text-center text-xs text-gray-500 dark:text-gray-400">
                درخواست مشاوره جدیدی وجود ندارد
              </p>
            )}
          </div>
          )}

          {canViewBlogs && (
          <div className="mt-3 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <h4 className="flex items-center gap-2 bg-sky-50 px-3 py-2.5 text-xs font-bold text-sky-800 dark:bg-sky-950/50 dark:text-sky-300">
              <Newspaper size={15} />
              مطالب تأییدنشده
            </h4>
            {unconfirmedBlogs.length > 0 ? (
              <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                {unconfirmedBlogs.map((blog) => (
                  <li key={blog.id}>
                    <Link
                      href={`/dashboard/blogs/${blog.id}`}
                      onClick={() => setIsOpen(false)}
                      className="block px-3 py-3 transition-colors hover:bg-sky-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-elf dark:hover:bg-sky-950/20"
                    >
                      <span className="block text-xs text-gray-500 dark:text-gray-400">
                        {`${blog.firstName} ${blog.lastName}`.trim() || "کاربر"}
                      </span>
                      <span className="mt-1 block text-sm font-semibold">{blog.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3 py-4 text-center text-xs text-gray-500 dark:text-gray-400">
                مطلب تأییدنشده‌ای وجود ندارد
              </p>
            )}
          </div>
          )}
        </section>
      )}
    </div>
  );
};

export default Notifications;
