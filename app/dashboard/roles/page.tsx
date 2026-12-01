"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import {
  Search,
  Plus,
  Shield,
  ShieldCheck,
  ShieldOff,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Filter,
  RotateCcw,
} from "lucide-react";

import { fetchRoles } from "@/lib/requests";
import { apiFetch } from "@/lib/apiFetch";

interface IRole {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
  userCount?: number;
}

type RoleStatusFilter = "all" | "active" | "inactive";
type RoleTypeFilter = "all" | "system" | "custom";
type RoleAction = "activate" | "deactivate";

const PAGE_SIZE = 10;

const formatNumber = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "خطای نامشخصی رخ داده است.";
}

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  iconClassName,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  iconClassName: string;
}) {
  return (
    <div className="rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm border-border-default dark:bg-surface-page">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-content-muted dark:text-content-muted">
            {title}
          </p>

          <p className="mt-3 text-2xl font-MorabbaBold text-content-primary dark:text-content-primary">
            {value}
          </p>

          <p className="mt-2 text-xs text-content-muted dark:text-content-muted">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClassName}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ isActive }: { isActive: boolean }) {
  return isActive ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-status-success-bg px-3 py-1.5 text-xs font-DanaMedium text-status-success dark:bg-status-success-bg0/10 dark:text-status-success">
      <CheckCircle2 size={14} />
      فعال
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1.5 text-xs font-DanaMedium text-content-secondary dark:bg-surface-raised dark:text-content-muted">
      <XCircle size={14} />
      غیرفعال
    </span>
  );
}

function SystemBadge({ isSystem }: { isSystem: boolean }) {
  return isSystem ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-elf/10 px-3 py-1.5 text-xs font-DanaMedium text-elf dark:bg-elf/100/10 dark:text-elf-400">
      <ShieldCheck size={14} />
      سیستمی
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-status-info-bg px-3 py-1.5 text-xs font-DanaMedium text-status-info dark:bg-status-info-bg0/10 dark:text-status-info">
      <Shield size={14} />
      اختصاصی
    </span>
  );
}



function RoleSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl bg-surface-muted dark:bg-surface-raised"
          />
        ))}
      </div>

      <div className="h-16 rounded-2xl bg-surface-muted dark:bg-surface-raised" />

      <div className="space-y-3 rounded-2xl border border-border-default p-5 border-border-default">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-14 rounded-xl bg-surface-muted dark:bg-surface-raised"
          />
        ))}
      </div>
    </div>
  );
}

function EmptyState({
  hasFilter,
  onReset,
}: {
  hasFilter: boolean;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-muted text-content-muted dark:bg-surface-raised">
        <Shield size={30} />
      </div>

      <h3 className="mt-5 text-base font-DanaDemiBold text-content-primary dark:text-content-primary">
        {hasFilter ? "نقشی پیدا نشد" : "هنوز نقشی ثبت نشده است"}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-7 text-content-muted dark:text-content-muted">
        {hasFilter
          ? "با تغییر عبارت جست‌وجو یا فیلترها می‌توانید دوباره تلاش کنید."
          : "برای شروع، اولین نقش سیستم را ایجاد کنید."}
      </p>

      {hasFilter && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm text-content-secondary transition hover:bg-surface-subtle border-border-default dark:text-content-primary dark:hover:bg-surface-muted"
        >
          <RotateCcw size={15} />
          پاک کردن فیلترها
        </button>
      )}
    </div>
  );
}

function RoleMobileCard({
  role,
  busy,
  onStatusChange,
}: {
  role: IRole;
  busy: boolean;
  onStatusChange: (role: IRole, action: RoleAction) => void;
}) {
  return (
    <div className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm border-border-default dark:bg-surface-page">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/dashboard/roles/${role.id}`}
            className="block truncate font-DanaDemiBold text-content-primary transition hover:text-elf dark:text-content-primary dark:hover:text-elf-400"
          >
            {role.displayName}
          </Link>
        </div>


      </div>

      {role.description && (
        <p className="mt-3 text-sm leading-7 text-content-muted dark:text-content-muted">
          {role.description}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StatusBadge isActive={role.isActive} />
        <SystemBadge isSystem={role.isSystem} />
      </div>
    </div>
  );
}

export default function Roles() {
  const [roles, setRoles] = useState<IRole[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<RoleStatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<RoleTypeFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyRoleId, setBusyRoleId] = useState<string | null>(null);

  const loadRoles = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await fetchRoles();

      if (!Array.isArray(data)) {
        throw new Error("ساختار اطلاعات دریافتی نقش‌ها معتبر نیست.");
      }

      setRoles(data);
    } catch (err) {
      console.error("Error loading roles:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  const filteredRoles = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("fa");

    return roles.filter((role) => {
      const matchesQuery =
        !normalizedQuery ||
        role.displayName
          ?.toLocaleLowerCase("fa")
          .includes(normalizedQuery) ||
        role.description
          ?.toLocaleLowerCase("fa")
          .includes(normalizedQuery);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && role.isActive) ||
        (statusFilter === "inactive" && !role.isActive);

      const matchesType =
        typeFilter === "all" ||
        (typeFilter === "system" && role.isSystem) ||
        (typeFilter === "custom" && !role.isSystem);

      return matchesQuery && matchesStatus && matchesType;
    });
  }, [roles, query, statusFilter, typeFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRoles.length / PAGE_SIZE)
  );

  const paginatedRoles = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;

    return filteredRoles.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );
  }, [filteredRoles, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, statusFilter, typeFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const stats = useMemo(() => {
    const total = roles.length;
    const active = roles.filter((role) => role.isActive).length;
    const inactive = total - active;
    const system = roles.filter((role) => role.isSystem).length;

    return {
      total,
      active,
      inactive,
      system,
    };
  }, [roles]);

  const resetFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setTypeFilter("all");
    setCurrentPage(1);
  };

  const handleStatusChange = async (
    role: IRole,
    action: RoleAction
  ) => {
    const isActivating = action === "activate";

    const result = await Swal.fire({
      title: isActivating
        ? "فعال‌سازی نقش"
        : "غیرفعال کردن نقش",
      html: isActivating
        ? `آیا از فعال‌سازی نقش <strong>${role.displayName}</strong> اطمینان دارید؟`
        : `آیا از غیرفعال کردن نقش <strong>${role.displayName}</strong> اطمینان دارید؟`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: isActivating
        ? "بله، فعال شود"
        : "بله، غیرفعال شود",
      cancelButtonText: "انصراف",
      confirmButtonColor: isActivating ? "var(--status-success-solid)" : "var(--status-warning-solid)",
      cancelButtonColor: "var(--surface-muted)",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      setBusyRoleId(role.id);

      await apiFetch<void>(
        `/api/roles/${role.id}/${action}`,
        { method: "PATCH" }
      );

      await Swal.fire({
        title: "عملیات موفق",
        text: isActivating
          ? "نقش با موفقیت فعال شد."
          : "نقش با موفقیت غیرفعال شد.",
        icon: "success",
        confirmButtonText: "متوجه شدم",
      });

      await loadRoles();
    } catch (err) {
      console.error("Error changing role status:", err);

      await Swal.fire({
        title: "خطا",
        text: getErrorMessage(err),
        icon: "error",
        confirmButtonText: "متوجه شدم",
      });
    } finally {
      setBusyRoleId(null);
    }
  };

  const hasFilter =
    query.trim().length > 0 ||
    statusFilter !== "all" ||
    typeFilter !== "all";

  return (
    <section
      dir="rtl"
      className="mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-8 sm:px-5 lg:px-8"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-MorabbaBold text-content-primary dark:text-content-primary">
            مدیریت نقش‌ها
          </h1>

          <p className="mt-2 text-sm text-content-muted dark:text-content-muted">
            مدیریت نقش‌ها و وضعیت دسترسی آن‌ها در شعبهٔ انتخاب‌شده
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadRoles()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-default bg-surface-raised px-4 py-3 text-sm text-content-secondary transition hover:bg-surface-subtle disabled:opacity-50 border-border-default dark:bg-surface-page dark:text-content-primary dark:hover:bg-surface-muted"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            بروزرسانی
          </button>

          <Link
            href="/dashboard/roles/add"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-elf-700 px-4 py-3 text-sm text-white shadow-sm transition hover:bg-elf-900"
          >
            <Plus size={18} />
            افزودن نقش
          </Link>
        </div>
      </div>

      {loading && roles.length === 0 ? (
        <RoleSkeleton />
      ) : error && roles.length === 0 ? (
        <div className="rounded-2xl border border-status-danger/30 bg-status-danger-bg p-6 dark:border-status-danger/30 dark:bg-status-danger-bg">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={22}
              className="mt-1 shrink-0 text-status-danger"
            />

            <div className="flex-1">
              <h3 className="font-DanaDemiBold text-status-danger dark:text-status-danger">
                دریافت اطلاعات نقش‌ها ناموفق بود
              </h3>

              <p className="mt-2 wrap-break-word text-sm leading-7 text-status-danger dark:text-status-danger">
                {error}
              </p>

              <button
                type="button"
                onClick={() => void loadRoles()}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-status-danger-solid px-4 py-2.5 text-sm text-white transition hover:brightness-95"
              >
                <RefreshCw size={15} />
                تلاش مجدد
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard
              title="کل نقش‌ها"
              value={formatNumber(stats.total)}
              description="تعداد نقش‌های تعریف‌شده"
              icon={Shield}
              iconClassName="bg-elf/10 text-elf dark:bg-elf/100/10 dark:text-elf-400"
            />

            <SummaryCard
              title="نقش‌های فعال"
              value={formatNumber(stats.active)}
              description="نقش‌های قابل استفاده"
              icon={ShieldCheck}
              iconClassName="bg-status-success-bg text-status-success dark:bg-status-success-bg0/10 dark:text-status-success"
            />

            <SummaryCard
              title="نقش‌های غیرفعال"
              value={formatNumber(stats.inactive)}
              description="نقش‌های غیرفعال در سیستم"
              icon={ShieldOff}
              iconClassName="bg-status-warning-bg text-status-warning dark:bg-status-warning-bg0/10 dark:text-status-warning"
            />
          </div>

          {/* Filters */}
          <div className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm border-border-default dark:bg-surface-page">
            <div className="mb-4 flex items-center gap-2 text-sm font-DanaDemiBold text-content-secondary dark:text-content-primary">
              <Filter size={17} />
              جست‌وجو و فیلتر نقش‌ها
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted"
                />

                <input
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="جست‌وجو بر اساس نام یا توضیحات..."
                  className="w-full rounded-xl border border-border-default bg-surface-subtle py-3 pr-10 pl-4 text-sm outline-none transition placeholder:text-content-muted focus:border-elf focus:bg-surface-raised border-border-default dark:bg-surface-raised dark:text-content-primary dark:focus:bg-surface-page"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as RoleStatusFilter
                  )
                }
                className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm text-content-secondary outline-none transition focus:border-elf border-border-default dark:bg-surface-raised dark:text-content-primary"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="active">فقط فعال</option>
                <option value="inactive">فقط غیرفعال</option>
              </select>

              <select
                value={typeFilter}
                onChange={(event) =>
                  setTypeFilter(
                    event.target.value as RoleTypeFilter
                  )
                }
                className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm text-content-secondary outline-none transition focus:border-elf border-border-default dark:bg-surface-raised dark:text-content-primary"
              >
                <option value="all">همه نوع نقش‌ها</option>
                <option value="system">نقش‌های سیستمی</option>
                <option value="custom">نقش‌های اختصاصی</option>
              </select>
            </div>

            {hasFilter && (
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-xs text-content-muted dark:text-content-muted">
                  {formatNumber(filteredRoles.length)} نقش پیدا شد.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-xs text-elf transition hover:text-elf dark:text-elf-400"
                >
                  <RotateCcw size={13} />
                  پاک کردن فیلترها
                </button>
              </div>
            )}
          </div>

          {/* Error while refreshing existing data */}
          {error && roles.length > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-status-warning/30 bg-status-warning-bg px-4 py-3 text-sm text-status-warning dark:border-status-warning/30 dark:bg-status-warning-bg dark:text-status-warning">
              <span>{error}</span>

              <button
                type="button"
                onClick={() => void loadRoles()}
                className="shrink-0 underline"
              >
                تلاش مجدد
              </button>
            </div>
          )}

          {/* Desktop Table */}
          <div className="hidden overflow-visible rounded-2xl border border-border-default bg-surface-raised shadow-sm border-border-default dark:bg-surface-page lg:block">
            <div className="flex items-center justify-between border-b border-border-default px-5 py-4 border-border-default">
              <h2 className="font-DanaDemiBold text-content-primary dark:text-content-primary">
                فهرست نقش‌ها
              </h2>

              <span className="text-xs text-content-muted dark:text-content-muted">
                {formatNumber(filteredRoles.length)} مورد
              </span>
            </div>

            {paginatedRoles.length === 0 ? (
              <EmptyState
                hasFilter={hasFilter}
                onReset={resetFilters}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-right text-sm">
                  <thead className="bg-surface-subtle text-xs text-content-muted dark:bg-surface-raised dark:text-content-muted">
                    <tr>
                      <th className="px-5 py-4 font-DanaMedium">
                        نام نقش
                      </th>

                      <th className="px-5 py-4 font-DanaMedium">
                        نوع نقش
                      </th>

                      <th className="px-5 py-4 font-DanaMedium">
                        وضعیت
                      </th>

                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border-default">
                    {paginatedRoles.map((role) => (
                      <tr
                        key={role.id}
                        className="transition hover:bg-surface-subtle/70 dark:hover:bg-surface-muted"
                      >
                        <td className="max-w-[360px] px-5 py-4">
                          <Link
                            href={`/dashboard/roles/${role.id}`}
                            className="font-DanaDemiBold text-content-primary transition hover:text-elf dark:text-content-primary dark:hover:text-elf-400"
                          >
                            {role.displayName}
                          </Link>

                          <p className="mt-1 truncate text-xs text-content-muted">
                            {role.description || "بدون توضیحات"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <SystemBadge isSystem={role.isSystem} />
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge isActive={role.isActive} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 lg:hidden">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-DanaDemiBold text-content-primary dark:text-content-primary">
                فهرست نقش‌ها
              </h2>

              <span className="text-xs text-content-muted dark:text-content-muted">
                {formatNumber(filteredRoles.length)} مورد
              </span>
            </div>

            {paginatedRoles.length === 0 ? (
              <div className="rounded-2xl border border-border-default bg-surface-raised border-border-default dark:bg-surface-page">
                <EmptyState
                  hasFilter={hasFilter}
                  onReset={resetFilters}
                />
              </div>
            ) : (
              paginatedRoles.map((role) => (
                <RoleMobileCard
                  key={role.id}
                  role={role}
                  busy={busyRoleId === role.id}
                  onStatusChange={handleStatusChange}
                />
              ))
            )}
          </div>

          {/* Pagination */}
          {filteredRoles.length > PAGE_SIZE && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-border-default bg-surface-raised px-4 py-3 border-border-default dark:bg-surface-page sm:flex-row">
              <p className="text-xs text-content-muted dark:text-content-muted">
                نمایش{" "}
                {formatNumber((currentPage - 1) * PAGE_SIZE + 1)}{" "}
                تا{" "}
                {formatNumber(
                  Math.min(
                    currentPage * PAGE_SIZE,
                    filteredRoles.length
                  )
                )}{" "}
                از {formatNumber(filteredRoles.length)} نقش
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-default text-content-secondary transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 border-border-default dark:text-content-secondary dark:hover:bg-surface-muted"
                  aria-label="صفحه قبلی"
                >
                  <ChevronRight size={17} />
                </button>

                <span className="min-w-20 text-center text-sm text-content-secondary dark:text-content-primary">
                  صفحه {formatNumber(currentPage)} از{" "}
                  {formatNumber(totalPages)}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-default text-content-secondary transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 border-border-default dark:text-content-secondary dark:hover:bg-surface-muted"
                  aria-label="صفحه بعدی"
                >
                  <ChevronLeft size={17} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}