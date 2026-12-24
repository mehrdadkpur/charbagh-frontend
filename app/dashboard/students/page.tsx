"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { AdminProfileAvatar, AdminStatusBadge, AdminSummaryCard, adminPageContainerClassName, adminPrimaryButtonClassName } from "@/app/ui/components/AdminUI";
import {
  AlertCircle,
  ChevronDown,
  Plus,
  RefreshCw,
  Search,
  UserCheck,
  UserLock,
  UsersRound,
  UserX,
  X,
} from "lucide-react";

import { apiFetch } from "@/lib/apiFetch";
import { ApiError } from "@/helper/ApiError";
import type { IStudent } from "@/lib/types";
import UsersPagination from "@/app/ui/components/UsersPagination";

const PAGE_SIZE = 10;

const STUDENT_STATUS = {
  Pending: 0,
  Active: 1,
  Suspended: 2,
  Blocked: 3,
} as const;

const STATUS_OPTIONS = [
  { value: "all", label: "همه وضعیت‌ها" },
  { value: "0", label: "در انتظار تأیید" },
  { value: "1", label: "فعال" },
  { value: "2", label: "تعلیق‌شده" },
  { value: "3", label: "مسدودشده" },
];

function formatNumber(value: number) {
  return value.toLocaleString("fa-IR");
}

function StudentAvatar({ student }: { student: IStudent }) {
  return (
    <AdminProfileAvatar
      firstName={student.firstName}
      lastName={student.lastName}
      imageUrl={student.profileImageUrl}
      size="md"
      shape="circle"
    />
  );
}

function SummaryCard(props: {
  title: string;
  value: number;
  description: string;
  icon: typeof UsersRound;
  accent?: boolean;
}) {
  return <AdminSummaryCard {...props} />;
}

function StudentStatusBadge({ status }: { status: number }) {
  return <AdminStatusBadge status={status} />;
}

function StudentSkeleton() {
  return (
    <div className="animate-pulse space-y-3 p-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-xl border border-border-default p-4 dark:border-border-default"
        >
          <div className="size-11 rounded-full bg-surface-muted dark:bg-surface-raised" />

          <div className="flex-1 space-y-2">
            <div className="h-3 w-36 rounded bg-surface-muted dark:bg-surface-raised" />
            <div className="h-3 w-24 rounded bg-surface-muted dark:bg-surface-raised" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function StudentsPage() {
  const [students, setStudents] = useState<IStudent[]>([]);
  const [query, setQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiFetch<IStudent[]>("/api/students");
      console.log(data);
      
      setStudents(data ?? []);
    } catch (error) {
      console.error("Error loading Students:", error);

      setError(
        error instanceof ApiError && error.status === 401
          ? "نشست شما منقضی شده است. دوباره وارد شوید."
          : error instanceof Error
            ? error.message
            : "دریافت فهرست هنرآموزان ناموفق بود."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const filteredStudents = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("fa");

    return students.filter((student) => {
      const matchesStatus =
        selectedStatus === "all" ||
        student.status === Number(selectedStatus);

      const searchableFields = [
        student.firstName,
        student.lastName,
        student.studentCode ?? "",
      ];

      const matchesQuery =
        !normalized ||
        searchableFields.some((field) =>
          String(field ?? "").toLocaleLowerCase("fa").includes(normalized)
        );

      return matchesStatus && matchesQuery;
    });
  }, [students, query, selectedStatus]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / PAGE_SIZE)
  );

  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, currentPage]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const activeCount = students.filter(
    (student) => student.status === STUDENT_STATUS.Active
  ).length;

  const pendingCount = students.filter(
    (student) => student.status === STUDENT_STATUS.Pending
  ).length;

  const unavailableCount = students.filter(
    (student) =>
      student.status === STUDENT_STATUS.Suspended ||
      student.status === STUDENT_STATUS.Blocked
  ).length;

  const resetFilters = () => {
    setQuery("");
    setSelectedStatus("all");
    setCurrentPage(1);
  };

  const hasFilters = query.trim() !== "" || selectedStatus !== "all";

  console.log(students);
  

  return (
    <section
      dir="rtl"
      className={adminPageContainerClassName}
    >
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-content-muted dark:text-content-muted">
            <Link href="/dashboard" className="hover:text-elf">
              داشبورد
            </Link>

            <span>/</span>

            <span className="text-content-secondary dark:text-content-primary">
              هنرآموزان
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-elf/10 text-elf dark:text-elf-400">
              <UsersRound size={24} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-content-primary dark:text-content-primary sm:text-2xl">
                مدیریت هنرآموزان
              </h1>

              <p className="mt-1 text-sm text-content-muted dark:text-content-muted">
                مدیریت اطلاعات حرفه‌ای و وضعیت همکاری هنرآموزان
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/dashboard/students/add"
          className={adminPrimaryButtonClassName}
        >
          <Plus size={18} />
          افزودن هنرآموز
        </Link>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="کل هنرآموزان"
          value={students.length}
          icon={UsersRound}
          description="تعداد پروفایل‌های هنرآموز"
          accent
        />

        <SummaryCard
          title="مدرس‌های فعال"
          value={activeCount}
          icon={UserCheck}
          description="مدرس‌های آماده تدریس"
        />

        <SummaryCard
          title="در انتظار تأیید"
          value={pendingCount}
          icon={UserLock}
          description="مدرس‌های تأییدنشده"
        />

        <SummaryCard
          title="تعلیق‌شده یا مسدود"
          value={unavailableCount}
          icon={UserX}
          description="مدرس‌های غیرفعال برای تدریس"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm dark:border-border-default dark:bg-surface-page sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_240px]">
          <div>
            <label
              htmlFor="student-search"
              className="mb-2 block text-sm font-medium text-content-secondary dark:text-content-secondary"
            >
              جست‌وجو
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-content-muted"
              />

              <input
                id="student-search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="نام، نام خانوادگی یا کد پرسنلی..."
                className="h-11 w-full rounded-xl border border-border-default bg-white pr-10 pl-4 text-sm text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:ring-4 focus:ring-elf/10 dark:border-border-default dark:bg-surface-page dark:text-content-primary"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="student-status"
              className="mb-2 block text-sm font-medium text-content-secondary dark:text-content-secondary"
            >
              وضعیت هنرآموز
            </label>

            <div className="relative">
              <select
                id="student-status"
                value={selectedStatus}
                onChange={(event) => {
                  setSelectedStatus(event.target.value);
                  setCurrentPage(1);
                }}
                className="h-11 w-full appearance-none rounded-xl border border-border-default bg-white px-3 pl-9 text-sm text-content-primary outline-none focus:border-elf focus:ring-4 focus:ring-elf/10 dark:border-border-default dark:bg-surface-page dark:text-content-primary"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-content-muted"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-default pt-4 dark:border-border-default">
          <p className="text-xs text-content-muted dark:text-content-muted">
            {loading
              ? "در حال دریافت اطلاعات..."
              : `${formatNumber(filteredStudents.length)} نتیجه از ${formatNumber(students.length)} هنرآموز`}
          </p>

          <div className="flex items-center gap-2">
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-content-secondary hover:bg-surface-muted dark:text-content-secondary dark:hover:bg-surface-muted"
              >
                <X size={14} />
                پاک کردن فیلترها
              </button>
            )}

            <button
              type="button"
              onClick={() => void loadStudents()}
              disabled={loading}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-default px-3 text-xs font-medium text-content-secondary hover:bg-elf/5 hover:text-elf disabled:opacity-50 dark:border-border-default dark:text-content-secondary"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />
              به‌روزرسانی
            </button>
          </div>
        </div>
      </div>

      {/* Students List */}
      <div className="overflow-hidden rounded-2xl border border-border-default bg-white shadow-sm dark:border-border-default dark:bg-surface-page">
        <div className="flex items-center justify-between border-b border-border-default px-4 py-4 dark:border-border-default sm:px-5">
          <h2 className="font-semibold text-content-primary dark:text-content-primary">
            فهرست هنرآموزان
          </h2>

          {!loading && !error && (
            <span className="text-xs text-content-muted dark:text-content-muted">
              صفحه {formatNumber(currentPage)} از {formatNumber(totalPages)}
            </span>
          )}
        </div>

        {loading ? (
          <StudentSkeleton />
        ) : error ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <AlertCircle size={28} className="text-status-danger" />

            <h3 className="mt-4 font-semibold text-content-primary dark:text-content-primary">
              دریافت هنرآموزان ناموفق بود
            </h3>

            <p className="mt-2 max-w-lg text-sm leading-6 text-content-muted dark:text-content-muted">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void loadStudents()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white"
            >
              <RefreshCw size={16} />
              تلاش مجدد
            </button>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <UsersRound size={28} className="text-content-muted" />

            <h3 className="mt-4 font-semibold text-content-primary dark:text-content-primary">
              {hasFilters
                ? "نتیجه‌ای پیدا نشد"
                : "هنوز هنرآموزی ثبت نشده است"}
            </h3>

            <p className="mt-2 text-sm text-content-muted dark:text-content-muted">
              {hasFilters
                ? "عبارت جست‌وجو یا فیلتر را تغییر بده."
                : "برای شروع، اولین هنرآموز را ثبت کن."}
            </p>

            {hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 text-sm font-medium text-elf"
              >
                پاک کردن فیلترها
              </button>
            ) : (
              <Link
                href="/dashboard/students/add"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Plus size={17} />
                افزودن هنرآموزان
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="space-y-3 p-3 md:hidden">
              {paginatedStudents.map((student) => (
                <article
                  key={student.id}
                  className="rounded-2xl border border-border-default p-4 dark:border-border-default"
                >
                  <div className="flex items-center gap-3">
                    <StudentAvatar student={student} />

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/dashboard/students/${student.id}`}
                        className="block truncate font-semibold text-content-primary transition hover:text-elf dark:text-content-primary dark:hover:text-elf-400"
                      >
                        {student.firstName} {student.lastName}
                      </Link>

                      <p className="mt-1 text-xs text-content-muted dark:text-content-muted">
                        کد پرسنلی: {student.studentCode}
                      </p>
                    </div>

                    <StudentStatusBadge status={student.status} />
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop Table */}
            <div role="region" aria-label="جدول فهرست هنرآموزان" tabIndex={0} className="hidden overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/30 md:block">
              <table className="w-full min-w-[650px] text-right text-sm">
                <thead className="bg-surface-subtle text-xs font-semibold text-content-muted dark:bg-surface-raised dark:text-content-muted">
                  <tr>
                    <th className="px-4 py-4">هنرآموز</th>
                    <th className="px-4 py-4">شماره هنرآموزی </th>
                    <th className="px-4 py-4">وضعیت</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="border-b border-border-default last:border-0 hover:bg-surface-subtle/80 dark:border-border-default dark:hover:bg-surface-muted"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <StudentAvatar student={student} />

                          <Link
                            href={`/dashboard/students/${student.id}`}
                            className="font-semibold text-content-primary transition hover:text-elf dark:text-content-primary dark:hover:text-elf-400"
                          >
                            {student.firstName} {student.lastName}
                          </Link>
                        </div>
                      </td>

                      <td className="px-4 py-4 font-medium text-content-secondary dark:text-content-secondary">
                        {student.studentCode}
                      </td>

                      <td className="px-4 py-4">
                        <StudentStatusBadge status={student.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <UsersPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredStudents.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
    </section>
  );
}