"use client";

import { IPermission } from "@/lib/types";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FilePlus2,
  Filter,
  KeyRound,
  Layers3,
  LockKeyhole,
  Pencil,
  Eye,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

import { apiFetch } from "@/lib/apiFetch";


type PermissionTypeFilter = "all" | "system" | "custom";

// --------------------------------------------------
// Constants
// --------------------------------------------------

const PAGE_SIZE = 10;

const PERMISSIONS_ROUTE = "/dashboard/permissions";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "خطایی در دریافت اطلاعات رخ داده است.";
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").trim().toLocaleLowerCase("fa");
}

// --------------------------------------------------
// Page
// --------------------------------------------------

export default function PermissionsPage() {
  const [permissions, setPermissions] = useState<IPermission[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [typeFilter, setTypeFilter] =
    useState<PermissionTypeFilter>("all");

  const [currentPage, setCurrentPage] = useState(1);

  // --------------------------------------------------
  // Fetch
  // --------------------------------------------------

  const loadPermissions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await apiFetch<IPermission[]>("/api/permissions", {
        method: "GET",
      });

      setPermissions(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPermissions();
  }, [loadPermissions]);

  // --------------------------------------------------
  // Filters data
  // --------------------------------------------------

  const modules = useMemo(() => {
    return Array.from(
      new Set(
        permissions
          .map((permission) => permission.module)
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b, "fa"));
  }, [permissions]);

const actions = useMemo(() => {
  return Array.from(
    new Set(
      permissions
        .map((permission) => String(permission.action))
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));
}, [permissions]);

  // --------------------------------------------------
  // Statistics
  // --------------------------------------------------

  const statistics = useMemo(() => {
    const systemCount = permissions.filter(
      (permission) => permission.isSystem
    ).length;

    const customCount = permissions.length - systemCount;

    return {
      total: permissions.length,
      system: systemCount,
      custom: customCount,
      modules: modules.length,
    };
  }, [permissions, modules]);

  // --------------------------------------------------
  // Filtered permissions
  // --------------------------------------------------

  const filteredPermissions = useMemo(() => {
    const query = normalize(search);

    return permissions.filter((permission) => {
      const matchesSearch =
        !query ||
        normalize(permission.displayName).includes(query) ||
        normalize(permission.name).includes(query) ||
        normalize(permission.module).includes(query) ||
        normalize(permission.description).includes(query);

      const matchesModule =
        moduleFilter === "all" ||
        permission.module === moduleFilter;

      const matchesAction =
        actionFilter === "all" ||
        String(permission.action) === actionFilter;

      const matchesType =
        typeFilter === "all" ||
        (typeFilter === "system" && permission.isSystem) ||
        (typeFilter === "custom" && !permission.isSystem);

      return (
        matchesSearch &&
        matchesModule &&
        matchesAction&&
        matchesType
      );
    });
  }, [search, permissions, moduleFilter, actionFilter, typeFilter]);

  // --------------------------------------------------
  // Pagination
  // --------------------------------------------------

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPermissions.length / PAGE_SIZE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedPermissions = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;

    return filteredPermissions.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );
  }, [filteredPermissions, safeCurrentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, moduleFilter, actionFilter, typeFilter]);

  // --------------------------------------------------
  // Reset filters
  // --------------------------------------------------

  const resetFilters = () => {
    setSearch("");
    setModuleFilter("all");
    setActionFilter("all");
    setTypeFilter("all");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    moduleFilter !== "all" ||
    actionFilter !== "all" ||
    typeFilter !== "all";

  // --------------------------------------------------
  // Loading
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw
            size={30}
            className="animate-spin text-elf"
          />
          <p className="text-sm text-content-muted dark:text-content-muted">
            در حال دریافت مجوزها...
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // Error
  // --------------------------------------------------

  if (error) {
    return (
      <div className="mx-auto max-w-2xl py-16">
        <div className="rounded-2xl border border-status-danger/30 bg-status-danger-bg p-6 text-center dark:border-status-danger/30 dark:bg-status-danger-bg">
          <AlertCircle
            size={38}
            className="mx-auto mb-3 text-status-danger"
          />

          <h2 className="text-lg font-semibold text-status-danger dark:text-status-danger">
            دریافت مجوزها ناموفق بود
          </h2>

          <p className="mt-2 text-sm leading-7 text-status-danger dark:text-status-danger">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void loadPermissions()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-status-danger-solid px-4 py-2.5 text-sm font-medium text-white transition hover:brightness-95"
          >
            <RefreshCw size={16} />
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-8 sm:px-5 lg:px-8" dir="rtl">

      {/* Header */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-content-muted dark:text-content-muted">
            <Link
              href="/dashboard"
              className="transition hover:text-elf"
            >
              داشبورد
            </Link>

            <ChevronLeft size={15} />

            <span>مدیریت دسترسی‌ها</span>
          </div>

          <h1 className="text-2xl font-bold text-content-primary dark:text-content-primary">
            مدیریت مجوزها
          </h1>

          <p className="mt-1 text-sm leading-7 text-content-muted dark:text-content-muted">
            مشاهده و مدیریت مجوزهای دسترسی سیستم
          </p>
        </div>

        <Link
          href={`${PERMISSIONS_ROUTE}/add`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-elf/90"
        >
          <FilePlus2 size={17} />
          ایجاد مجوز جدید
        </Link>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="کل مجوزها"
          value={statistics.total}
          icon={<KeyRound size={21} />}
          color="indigo"
        />

        <StatCard
          title="مجوزهای سیستمی"
          value={statistics.system}
          icon={<ShieldCheck size={21} />}
          color="blue"
        />

        <StatCard
          title="مجوزهای سفارشی"
          value={statistics.custom}
          icon={<ClipboardList size={21} />}
          color="emerald"
        />

        <StatCard
          title="تعداد ماژول‌ها"
          value={statistics.modules}
          icon={<Layers3 size={21} />}
          color="amber"
        />
      </div>

      {/* Main Card */}

      <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm border-border-default dark:bg-surface-page">

        {/* Search and Filters */}

        <div className="space-y-4 border-b border-border-default p-4 border-border-default sm:p-5">

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="جستجو بر اساس عنوان، نام، ماژول یا توضیحات..."
                className="w-full rounded-xl border border-border-default bg-surface-subtle py-2.5 pr-10 pl-4 text-sm text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:bg-surface-raised focus:ring-2 focus:ring-elf/10 border-border-default dark:bg-surface-raised dark:text-content-primary dark:focus:border-elf dark:focus:bg-surface-raised dark:focus:ring-elf/10"
              />
            </div>

            <button
              type="button"
              onClick={() => void loadPermissions()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm text-content-secondary transition hover:bg-surface-subtle border-border-default dark:text-content-secondary dark:hover:bg-surface-muted"
            >
              <RefreshCw size={16} />
              بروزرسانی
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">

            <div className="flex items-center gap-2 text-sm text-content-muted dark:text-content-muted">
              <Filter size={16} />
              فیلترها:
            </div>

            {/* Module Filter */}

            <select
              value={moduleFilter}
              onChange={(event) => setModuleFilter(event.target.value)}
              className="rounded-xl border border-border-default bg-surface-raised px-3 py-2.5 text-sm text-content-secondary outline-none transition focus:border-elf border-border-default dark:bg-surface-raised dark:text-content-primary"
            >
              <option value="all">همه ماژول‌ها</option>

              {modules.map((module) => (
                <option key={module} value={module}>
                  {module}
                </option>
              ))}
            </select>

            {/* Action Filter */}

            <select
              value={actionFilter}
              onChange={(event) => setActionFilter(event.target.value)}
              className="rounded-xl border border-border-default bg-surface-raised px-3 py-2.5 text-sm text-content-secondary outline-none transition focus:border-elf border-border-default dark:bg-surface-raised dark:text-content-primary"
            >
              <option value="all">همه عملیات‌ها</option>

              {actions.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </select>

            {/* Permission Type Filter */}

            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as PermissionTypeFilter)
              }
              className="rounded-xl border border-border-default bg-surface-raised px-3 py-2.5 text-sm text-content-secondary outline-none transition focus:border-elf border-border-default dark:bg-surface-raised dark:text-content-primary"
            >
              <option value="all">همه مجوزها</option>
              <option value="system">سیستمی</option>
              <option value="custom">سفارشی</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-sm text-status-danger transition hover:text-status-danger"
              >
                <X size={15} />
                حذف فیلترها
              </button>
            )}
          </div>
        </div>

        {/* Desktop Table */}

        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[900px] text-right">
            <thead className="bg-surface-subtle text-xs font-semibold text-content-muted dark:bg-surface-raised dark:text-content-muted">
              <tr>
                <th className="px-5 py-4">مجوز</th>
                <th className="px-5 py-4">ماژول</th>
                <th className="px-5 py-4">نام فنی</th>
                <th className="px-5 py-4">عملیات</th>
                <th className="px-5 py-4">نوع</th>
                <th className="px-5 py-4 text-center">عملیات مدیریتی</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {paginatedPermissions.map((permission) => (
                <tr
                  key={permission.id}
                  className="transition hover:bg-surface-subtle/80 dark:hover:bg-surface-muted"
                >
                  <td className="px-5 py-4">
                    <div className="font-medium text-content-primary dark:text-content-primary">
                      {permission.displayName}
                    </div>

                    {permission.description && (
                      <p className="mt-1 max-w-xs truncate text-xs text-content-muted dark:text-content-muted">
                        {permission.description}
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <ModuleBadge module={permission.module} />
                  </td>

                  <td className="px-5 py-4">
                    <code
                      dir="ltr"
                      className="inline-block rounded-lg bg-surface-muted px-2.5 py-1.5 text-xs text-content-secondary dark:bg-surface-raised dark:text-content-secondary"
                    >
                      {permission.name}
                    </code>
                  </td>

                  <td className="px-5 py-4">
                    <ActionBadge action={permission.action} />
                  </td>

                  <td className="px-5 py-4">
                    <PermissionTypeBadge isSystem={permission.isSystem} />
                  </td>

                  <td className="px-5 py-4 text-center">
                    <PermissionActions permission={permission} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}

        <div className="grid grid-cols-1 gap-3 p-4 lg:hidden">
          {paginatedPermissions.map((permission) => (
            <div
              key={permission.id}
              className="rounded-xl border border-border-default p-4 border-border-default"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-content-primary dark:text-content-primary">
                    {permission.displayName}
                  </h3>

                  <code
                    dir="ltr"
                    className="mt-2 inline-block break-all rounded-md bg-surface-muted px-2 py-1 text-xs text-content-secondary dark:bg-surface-raised dark:text-content-secondary"
                  >
                    {permission.name}
                  </code>
                </div>

                <PermissionTypeBadge isSystem={permission.isSystem} />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <ModuleBadge module={permission.module} />
                <ActionBadge action={permission.action} />
              </div>

              {permission.description && (
                <p className="mt-3 text-sm leading-7 text-content-muted dark:text-content-muted">
                  {permission.description}
                </p>
              )}

              <div className="mt-4 flex justify-end border-t border-border-default pt-3 border-border-default">
                <PermissionActions permission={permission} />
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}

        {filteredPermissions.length === 0 && (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-muted text-content-muted dark:bg-surface-raised">
              <KeyRound size={25} />
            </div>

            <h3 className="font-semibold text-content-primary dark:text-content-primary">
              مجوزی پیدا نشد
            </h3>

            <p className="mt-2 text-sm text-content-muted dark:text-content-muted">
              {hasActiveFilters
                ? "با معیارهای انتخاب‌شده مجوزی وجود ندارد."
                : "هنوز هیچ مجوزی ثبت نشده است."}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 text-sm font-medium text-elf hover:text-elf dark:text-elf-400"
              >
                حذف فیلترها
              </button>
            )}
          </div>
        )}

        {/* Pagination */}

        {filteredPermissions.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-border-default px-4 py-4 border-border-default sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs text-content-muted dark:text-content-muted">
              نمایش{" "}
              <span className="font-semibold text-content-secondary dark:text-content-primary">
                {(safeCurrentPage - 1) * PAGE_SIZE + 1}
              </span>
              {" "}تا{" "}
              <span className="font-semibold text-content-secondary dark:text-content-primary">
                {Math.min(
                  safeCurrentPage * PAGE_SIZE,
                  filteredPermissions.length
                )}
              </span>
              {" "}از{" "}
              <span className="font-semibold text-content-secondary dark:text-content-primary">
                {filteredPermissions.length}
              </span>
              {" "}مجوز
            </p>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={safeCurrentPage <= 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="rounded-lg border border-border-default p-2 text-content-secondary transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 border-border-default dark:text-content-secondary dark:hover:bg-surface-muted"
                aria-label="صفحه قبلی"
              >
                <ChevronRight size={17} />
              </button>

              <span className="px-2 text-sm text-content-secondary dark:text-content-secondary">
                صفحه {safeCurrentPage} از {totalPages}
              </span>

              <button
                type="button"
                disabled={safeCurrentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                className="rounded-lg border border-border-default p-2 text-content-secondary transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 border-border-default dark:text-content-secondary dark:hover:bg-surface-muted"
                aria-label="صفحه بعدی"
              >
                <ChevronLeft size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --------------------------------------------------
// Statistics Card
// --------------------------------------------------

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: "indigo" | "blue" | "emerald" | "amber";
}) {
  const colorClasses = {
    indigo:
      "bg-elf/10 text-elf dark:bg-elf/100/10 dark:text-elf-400",
    blue:
      "bg-status-info-bg text-status-info dark:bg-status-info-bg0/10 dark:text-status-info",
    emerald:
      "bg-status-success-bg text-status-success dark:bg-status-success-bg0/10 dark:text-status-success",
    amber:
      "bg-status-warning-bg text-status-warning dark:bg-status-warning-bg0/10 dark:text-status-warning",
  };

  return (
    <div className="rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm border-border-default dark:bg-surface-page">
      <div className="flex items-center justify-between">
        <p className="text-sm text-content-muted dark:text-content-muted">
          {title}
        </p>

        <div className={`rounded-xl p-2.5 ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold text-content-primary dark:text-content-primary">
        {value.toLocaleString("fa-IR")}
      </p>
    </div>
  );
}

// --------------------------------------------------
// Module Badge
// --------------------------------------------------

function ModuleBadge({ module }: { module: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-elf/10 px-2.5 py-1.5 text-xs font-medium text-elf dark:bg-elf/100/10 dark:text-elf-400">
      <Layers3 size={13} />
      {module}
    </span>
  );
}

// --------------------------------------------------
// Action Badge
// --------------------------------------------------

function ActionBadge({
  action,
}: {
  action: string | number;
}) {
  return (
    <span className="inline-flex items-center rounded-lg bg-surface-muted px-2.5 py-1.5 text-xs font-medium text-content-secondary dark:bg-surface-raised dark:text-content-secondary">
      {String(action)}
    </span>
  );
}

// --------------------------------------------------
// Permission Type Badge
// --------------------------------------------------

function PermissionTypeBadge({
  isSystem,
}: {
  isSystem: boolean;
}) {
  return isSystem ? (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-status-info-bg px-2.5 py-1.5 text-xs font-medium text-status-info dark:bg-status-info-bg0/10 dark:text-status-info">
      <LockKeyhole size={13} />
      سیستمی
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-status-success-bg px-2.5 py-1.5 text-xs font-medium text-status-success dark:bg-status-success-bg0/10 dark:text-status-success">
      <ShieldCheck size={13} />
      سفارشی
    </span>
  );
}

// --------------------------------------------------
// Permission Actions
// --------------------------------------------------

function PermissionActions({
  permission,
}: {
  permission: IPermission;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Link
        href={`${PERMISSIONS_ROUTE}/${permission.id}`}
        className="inline-flex items-center gap-2 rounded-xl border border-border-default px-3 py-2 text-sm text-content-secondary transition hover:border-elf/30 hover:bg-elf/5 hover:text-elf border-border-default dark:text-content-primary dark:hover:bg-elf/10"
      >
        <Eye size={15} />
        مشاهده
      </Link>
      {!permission.isSystem && (
        <Link
          href={`${PERMISSIONS_ROUTE}/${permission.id}/edit`}
          className="inline-flex items-center gap-2 rounded-xl border border-border-default px-3 py-2 text-sm text-content-secondary transition hover:border-elf/30 hover:bg-elf/5 hover:text-elf border-border-default dark:text-content-primary dark:hover:bg-elf/10"
        >
          <Pencil size={15} />
          ویرایش
        </Link>
      )}
      {permission.isSystem && <span className="text-xs text-content-muted">سیستمی</span>}
    </div>
  );
}