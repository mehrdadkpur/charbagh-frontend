"use client";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { AdminProfileAvatar, AdminInfoItem, AdminDetailSection, AdminStatusBadge, adminPageContainerClassName, adminSecondaryButtonClassName, adminActionButtonBaseClassName } from "@/app/ui/components/AdminUI";
import Swal from "sweetalert2";
import {
  AlertCircle,
  Ban,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  LoaderCircle,
  Mail,
  MapPin,
  Pencil,
  PauseCircle,
  RefreshCw,
  RotateCcw,
  UserRound,
  UsersRound,
  Plus,
  Search,
  Unlink,
  X,
  Phone,
  ShieldCheck,
} from "lucide-react";

import { apiFetch } from "@/lib/apiFetch";
import EducationRelatedRecords from "@/app/ui/components/Admin/Education/EducationRelatedRecords";
import StudentLearningHistory from "@/app/ui/components/Admin/Education/StudentLearningHistory";
import { ApiError } from "@/helper/ApiError";
import { useCurrentPermissions } from "@/lib/useCurrentPermissions";
import type { IStudent, IStudentDetails } from "@/lib/types";

const STUDENT_STATUS = { Pending: 0, Active: 1, Suspended: 2, Blocked: 3 } as const;
type StudentAction = "activate" | "suspend" | "block" | "unblock";
type StudentParentRelationship = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 99;

type ParentSummary = {
  id: string;
  firstName: string;
  lastName: string;
  nationalIdentificationNumber?: string | null;
  mobile?: string | null;
  profileImageUrl?: string | null;
  status?: number;
};

type StudentParentItem = {
  id: string;
  parentId: string;
  relationship: StudentParentRelationship;
  parent: ParentSummary;
};


const parentApi = {
  search: (term: string) => `/api/parents?search=${encodeURIComponent(term)}`,
  connect: "/api/studentParents",
  disconnect: (id: string) => `/api/studentParents/${id}`,
};

const RELATIONSHIPS: { value: StudentParentRelationship; label: string }[] = [
  { value: 1, label: "پدر" },
  { value: 2, label: "مادر" },
  { value: 3, label: "قیم" },
  { value: 4, label: "پدربزرگ" },
  { value: 5, label: "مادربزرگ" },
  { value: 6, label: "برادر" },
  { value: 7, label: "خواهر" },
  { value: 99, label: "سایر" },
];



function formatDate(value?: string | null) {
  if (!value) return "ثبت نشده";
  const formatted = ShamsiDateOnly(value);
  return formatted === "—" ? "ثبت نشده" : formatted;
}

function calculateAge(value?: string | null): number | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  const birthDate = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);
  if (Number.isNaN(birthDate.getTime())) return null;
  if (match && (birthDate.getFullYear() !== Number(match[1]) || birthDate.getMonth() !== Number(match[2]) - 1 || birthDate.getDate() !== Number(match[3]))) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const birthdayHasPassed =
    today.getMonth() > birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
  if (!birthdayHasPassed) age -= 1;
  return age >= 0 ? age : null;
}

function getAvailableActions(status: number) {
  switch (status) {
    case STUDENT_STATUS.Pending:
      return [
        { key: "activate" as const, label: "فعال‌سازی", icon: CheckCircle2, className: "border-status-success/30 text-status-success hover:bg-status-success-bg dark:border-status-success/30 dark:text-status-success dark:hover:bg-status-success-bg" },
        { key: "block" as const, label: "مسدودسازی", icon: Ban, className: "border-status-danger/30 text-status-danger hover:bg-status-danger/10 dark:border-status-danger/30 dark:hover:bg-status-danger/10" },
      ];
    case STUDENT_STATUS.Active:
      return [
        { key: "suspend" as const, label: "تعلیق هنرآموز", icon: PauseCircle, className: "border-status-warning/30 text-status-warning hover:bg-status-warning/10 dark:border-status-warning/30 dark:hover:bg-status-warning/10" },
        { key: "block" as const, label: "مسدودسازی", icon: Ban, className: "border-status-danger/30 text-status-danger hover:bg-status-danger/10 dark:border-status-danger/30 dark:hover:bg-status-danger/10" },
      ];
    case STUDENT_STATUS.Suspended:
      return [
        { key: "activate" as const, label: "فعال‌سازی مجدد", icon: CheckCircle2, className: "border-status-success/30 text-status-success hover:bg-status-success-bg dark:border-status-success/30 dark:text-status-success dark:hover:bg-status-success-bg" },
        { key: "block" as const, label: "مسدودسازی", icon: Ban, className: "border-status-danger/30 text-status-danger hover:bg-status-danger/10 dark:border-status-danger/30 dark:hover:bg-status-danger/10" },
      ];
    case STUDENT_STATUS.Blocked:
      return [{ key: "unblock" as const, label: "رفع مسدودی", icon: RotateCcw, className: "border-status-success/30 text-status-success hover:bg-status-success-bg dark:border-status-success/30 dark:text-status-success dark:hover:bg-status-success-bg" }];
    default:
      return [];
  }
}

function StudentAvatar({ student }: { student: IStudent }) {
  return (
    <AdminProfileAvatar
      firstName={student.firstName}
      lastName={student.lastName}
      imageUrl={student.profileImageUrl}
      size="lg"
      shape="rounded"
    />
  );
}

function ParentAvatar({ parent }: { parent: ParentSummary }) {
  return (
    <AdminProfileAvatar
      firstName={parent.firstName}
      lastName={parent.lastName}
      imageUrl={parent.profileImageUrl}
      size="md"
      shape="circle"
    />
  );
}

function InfoItem({ label, value, icon: Icon }: { label: string; value: string; icon: typeof UserRound }) {
  return <AdminInfoItem label={label} value={value} icon={Icon} />;
}

function DetailSection({ title, icon: Icon, children }: { title: string; icon: typeof UserRound; children: React.ReactNode }) {
  return <AdminDetailSection title={title} icon={Icon}>{children}</AdminDetailSection>;
}

function StudentDetailsSkeleton() {
  return <div className="animate-pulse space-y-5"><div className="h-40 rounded-2xl bg-surface-muted dark:bg-surface-raised" /><div className="h-56 rounded-2xl bg-surface-muted dark:bg-surface-raised" /><div className="h-48 rounded-2xl bg-surface-muted dark:bg-surface-raised" /></div>;
}

function relationshipLabel(value: StudentParentRelationship) {
  return RELATIONSHIPS.find((item) => item.value === value)?.label ?? "نامشخص";
}

function normalizeAvailableParents(data: unknown): ParentSummary[] {
  if (Array.isArray(data)) return data as ParentSummary[];
  if (data && typeof data === "object" && "items" in data && Array.isArray((data as { items: unknown }).items)) return (data as { items: ParentSummary[] }).items;
  return [];
}

export default function StudentDetails({ studentId }: { studentId: string }) {
  const [student, setStudent] = useState<IStudentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { can } = useCurrentPermissions();

  const [parents, setParents] = useState<StudentParentItem[]>([]);
  const [parentsLoading, setParentsLoading] = useState(false);
  const [parentsError, setParentsError] = useState<string | null>(null);
  const [parentModalOpen, setParentModalOpen] = useState(false);
  const [parentSearch, setParentSearch] = useState("");
  const [availableParents, setAvailableParents] = useState<ParentSummary[]>([]);
  const [searchingParents, setSearchingParents] = useState(false);
  const [selectedParentId, setSelectedParentId] = useState("");
  const [selectedRelationship, setSelectedRelationship] = useState<StudentParentRelationship>(1);
  const [parentBusy, setParentBusy] = useState(false);

  const age = useMemo(() => calculateAge(student?.birthDate), [student?.birthDate]);
  const canHaveParent = age !== null && age < 18;
  const filteredAvailableParents = availableParents.filter((parent) => {
    const term = parentSearch.trim().toLocaleLowerCase();
    if (!term) return true;
    return [parent.firstName, parent.lastName, parent.nationalIdentificationNumber, parent.mobile]
      .some((value) => value?.toLocaleLowerCase().includes(term));
  });

  const loadStudent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<IStudentDetails>(`/api/students/${studentId}`);
      setStudent(data);
    } catch (err) {
      console.error("Error loading student:", err);
      setError(err instanceof ApiError && err.status === 401 ? "نشست شما منقضی شده است. دوباره وارد شوید." : err instanceof Error ? err.message : "دریافت اطلاعات هنرآموز ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  const loadParents = useCallback(async () => {
    if (!student) return;
    setParentsLoading(true);
    setParentsError(null);
    try {
      const items: StudentParentItem[] = (student.parents ?? []).map((item) => ({
        id: item.id,
        parentId: item.parentId,
        relationship: item.relationship as StudentParentRelationship,
        parent: {
          id: item.parentId,
          firstName: item.firstName,
          lastName: item.lastName,
          nationalIdentificationNumber: item.nationalIdentificationNumber,
          mobile: item.mobile,
          profileImageUrl: item.profileImageUrl,
        },
      }));
      setParents(items);
    } catch (err) {
      console.error("Error loading student parents:", err);
      setParentsError(err instanceof Error ? err.message : "دریافت فهرست والدین ناموفق بود.");
    } finally {
      setParentsLoading(false);
    }
  }, [student]);

  useEffect(() => { void loadStudent(); }, [loadStudent]);
  useEffect(() => {
    if (student && calculateAge(student.birthDate) !== null && calculateAge(student.birthDate)! < 18) void loadParents();
    else { setParents([]); setParentsLoading(false); setParentsError(null); }
  }, [student, loadParents]);

  useEffect(() => {
    if (!parentModalOpen) return;
    let cancelled = false;
    const search = async () => {
      setSearchingParents(true);
      try {
        const data = await apiFetch<unknown>(parentApi.search(parentSearch.trim()));
        if (!cancelled) setAvailableParents(normalizeAvailableParents(data));
      } catch (err) {
        if (!cancelled) {
          setAvailableParents([]);
          setParentsError(err instanceof Error ? err.message : "جست‌وجوی والدین ناموفق بود.");
        }
      } finally {
        if (!cancelled) setSearchingParents(false);
      }
    };
    const timer = window.setTimeout(() => { void search(); }, 300);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [parentModalOpen, parentSearch]);

  const handleAction = async (action: StudentAction) => {
    if (!student || busy) return;
    const actionConfig: Record<StudentAction, { endpoint: string; title: string; message: string; success: string }> = {
      activate: { endpoint: "activate", title: "فعال‌سازی هنرآموز", message: "وضعیت این هنرآموز فعال شود؟", success: "هنرآموز با موفقیت فعال شد." },
      suspend: { endpoint: "suspend", title: "تعلیق هنرآموز", message: "آیا از تعلیق این هنرآموز مطمئن هستید؟", success: "هنرآموز با موفقیت تعلیق شد." },
      block: { endpoint: "block", title: "مسدودسازی هنرآموز", message: "آیا از مسدودسازی این هنرآموز مطمئن هستید؟", success: "هنرآموز با موفقیت مسدود شد." },
      unblock: { endpoint: "unblock", title: "رفع مسدودی هنرآموز", message: "آیا از رفع مسدودی این هنرآموز مطمئن هستید؟", success: "مسدودی هنرآموز با موفقیت برداشته شد." },
    };
    const config = actionConfig[action];
    const result = await Swal.fire({
      title: config.title, text: `${student.firstName} ${student.lastName} — ${config.message}`, icon: "warning", showCancelButton: true,
      confirmButtonText: "تأیید", cancelButtonText: "انصراف", reverseButtons: true, buttonsStyling: false,
      customClass: { popup: "rounded-2xl border border-border-default dark:border-border-default dark:bg-surface-page", title: "text-lg font-semibold dark:text-content-primary", htmlContainer: "text-sm dark:text-content-secondary", actions: "gap-2", confirmButton: "rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white", cancelButton: "rounded-xl bg-surface-muted px-4 py-2.5 text-sm font-semibold text-content-secondary dark:bg-surface-raised dark:text-content-primary" },
    });
    if (!result.isConfirmed) return;
    setBusy(true);
    try {
      await apiFetch<unknown>(`/api/students/${student.id}/${config.endpoint}`, { method: "PATCH" });
      await loadStudent();
      await Swal.fire({ title: "انجام شد", text: config.success, icon: "success", confirmButtonText: "متوجه شدم", buttonsStyling: false, customClass: { popup: "rounded-2xl border border-border-default dark:border-border-default dark:bg-surface-page", title: "text-lg font-semibold dark:text-content-primary", htmlContainer: "text-sm dark:text-content-secondary", confirmButton: "rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white" } });
    } catch (err) {
      await Swal.fire({ title: "عملیات ناموفق بود", text: err instanceof ApiError && err.status === 401 ? "نشست شما منقضی شده است. دوباره وارد شوید." : err instanceof Error ? err.message : "اجرای عملیات با خطا مواجه شد.", icon: "error", confirmButtonText: "متوجه شدم" });
    } finally { setBusy(false); }
  };

  const connectParent = async () => {
    if (!student || !selectedParentId || !canHaveParent || !can("StudentParents", ["Create"]) || !can("Parents", ["View"]) || parentBusy) return;
    setParentBusy(true);
    try {
      await apiFetch<unknown>(parentApi.connect, {
        method: "POST",
        body: JSON.stringify({ studentId: student.id, parentId: selectedParentId, relationship: selectedRelationship }),
      });
      setParentModalOpen(false);
      setParentSearch("");
      setSelectedParentId("");
      await loadStudent();
      await Swal.fire({ title: "انجام شد", text: "والد با موفقیت به هنرآموز متصل شد.", icon: "success", confirmButtonText: "متوجه شدم" });
    } catch (err) {
      await Swal.fire({ title: "اتصال والد ناموفق بود", text: err instanceof Error ? err.message : "امکان اتصال والد وجود ندارد.", icon: "error", confirmButtonText: "متوجه شدم" });
    } finally { setParentBusy(false); }
  };

  const disconnectParent = async (item: StudentParentItem) => {
    if (!can("StudentParents", ["Delete"])) return;
    const result = await Swal.fire({ title: "قطع ارتباط والد", text: `ارتباط ${item.parent.firstName} ${item.parent.lastName} با این هنرآموز قطع شود؟`, icon: "warning", showCancelButton: true, confirmButtonText: "قطع ارتباط", cancelButtonText: "انصراف", reverseButtons: true });
    if (!result.isConfirmed || parentBusy) return;
    setParentBusy(true);
    try {
      await apiFetch<unknown>(parentApi.disconnect(item.id), { method: "DELETE" });
      await loadStudent();
    } catch (err) {
      await Swal.fire({ title: "عملیات ناموفق بود", text: err instanceof Error ? err.message : "قطع ارتباط والد ناموفق بود.", icon: "error", confirmButtonText: "متوجه شدم" });
    } finally { setParentBusy(false); }
  };

  const availableActions = student ? getAvailableActions(student.status) : [];

  return (
    <section dir="rtl" className={adminPageContainerClassName}>
      <div className="flex items-center gap-2 text-sm text-content-muted dark:text-content-muted">
        <Link href="/dashboard" className="transition hover:text-elf">داشبورد</Link><span>/</span>
        <Link href="/dashboard/students" className="transition hover:text-elf">هنرآموزان</Link><span>/</span>
        <span className="text-content-secondary dark:text-content-primary">جزئیات هنرآموز</span>
      </div>

      {loading ? <StudentDetailsSkeleton /> : error || !student ? (
        <div className="rounded-2xl border border-border-default bg-surface-raised px-5 py-14 text-center dark:border-border-default dark:bg-surface-page">
          <AlertCircle className="mx-auto text-status-danger" size={30} />
          <h2 className="mt-4 font-semibold text-content-primary dark:text-content-primary">دریافت اطلاعات هنرآموز ناموفق بود</h2>
          <p className="mt-2 text-sm text-content-muted dark:text-content-muted">{error ?? "هنرآموز موردنظر پیدا نشد."}</p>
          <button type="button" onClick={() => void loadStudent()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20"><RefreshCw size={16} />تلاش مجدد</button>
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm dark:border-border-default dark:bg-surface-page sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4"><StudentAvatar student={student} /><div className="min-w-0">
                <h1 className="text-lg font-bold text-content-primary dark:text-content-primary sm:text-2xl">{student.firstName} {student.lastName}</h1>
                <p className="mt-1 text-sm text-content-muted dark:text-content-muted">کد هنرآموزی: {student.studentCode || "پس از تکمیل پذیرش صادر می‌شود"}</p>
                <div className="mt-3"><AdminStatusBadge status={student.status} /></div>
              </div></div>
              <div className="flex flex-wrap items-center gap-2">
                {can("Students", ["Update"]) && <Link href={`/dashboard/students/${student.id}/edit`} className={adminSecondaryButtonClassName}><Pencil size={16} />ویرایش اطلاعات</Link>}
                {can("Students", ["Manage"]) && availableActions.map((action) => { const Icon = action.icon; return <button key={action.key} type="button" disabled={busy} onClick={() => void handleAction(action.key)} className={`${adminActionButtonBaseClassName} ${action.className}`}><Icon size={16} />{action.label}</button>; })}
              </div>
            </div>
          </section>

          <DetailSection title="اطلاعات فردی" icon={UserRound}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <InfoItem label="نام" value={student.firstName || "ثبت نشده"} icon={UserRound} />
              <InfoItem label="نام خانوادگی" value={student.lastName || "ثبت نشده"} icon={UserRound} />
              <InfoItem label="کد ملی" value={student.nationalIdentificationNumber || "ثبت نشده"} icon={ShieldCheck} />
              <InfoItem label="تاریخ تولد" value={formatDate(student.birthDate)} icon={CalendarDays} />
              <InfoItem label="سن" value={age === null ? "نامشخص" : `${age} سال`} icon={CalendarDays} />
              <InfoItem label="جنسیت" value={student.gender === 0 ? "زن" : student.gender === 1 ? "مرد" : student.gender === 2 ? "سایر" : "نامشخص"} icon={UserRound} />
              <InfoItem label="شماره همراه" value={student.mobile || "ثبت نشده"} icon={Phone} />
              <InfoItem label="ایمیل" value={student.email || "ثبت نشده"} icon={Mail} />
              <InfoItem label="ملیت" value={student.nationality || "ثبت نشده"} icon={MapPin} />
              <InfoItem label="نشانی" value={student.address || "ثبت نشده"} icon={MapPin} />
            </div>
          </DetailSection>

          <DetailSection title="اطلاعات آموزشی" icon={GraduationCap}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <InfoItem label="شماره هنرآموزی" value={student.studentCode || "ثبت نشده"} icon={UserRound} />
              <InfoItem label="تاریخ ثبت‌نام" value={formatDate(student.registrationDate)} icon={CalendarDays} />
            </div>
            <div className="mt-6 border-t border-border-default pt-5 dark:border-border-default"><p className="text-xs text-content-muted dark:text-content-muted">بیوگرافی</p><p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-content-secondary dark:text-content-secondary">{student.biography || "بیوگرافی ثبت نشده است."}</p></div>
          </DetailSection>

          <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:border-border-default dark:bg-surface-page">
            <div className="flex flex-col gap-3 border-b border-border-default px-4 py-4 dark:border-border-default sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-center gap-2"><div className="flex size-9 items-center justify-center rounded-xl bg-elf/10 text-elf dark:text-elf-400"><UsersRound size={19} /></div><div><h2 className="font-semibold text-content-primary dark:text-content-primary">والدین و سرپرستان</h2><p className="mt-1 text-xs text-content-muted dark:text-content-muted">{age === null ? "سن هنرآموز مشخص نیست" : `سن هنرآموز: ${age} سال`}</p></div></div>
              {canHaveParent && can("StudentParents", ["Create"]) && can("Parents", ["View"]) && <button type="button" onClick={() => { setParentModalOpen(true); setParentsError(null); }} className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-elf px-4 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20"><Plus size={17} />اتصال والد</button>}
            </div>
            {!canHaveParent ? (
              <div className="px-5 py-10 text-center"><ShieldCheck size={28} className="mx-auto text-content-muted" /><p className="mt-3 text-sm font-medium text-content-secondary dark:text-content-primary">{age === null ? "برای تعیین امکان اتصال والد، تاریخ تولد معتبر لازم است." : "هنرآموز ۱۸ سال یا بیشتر دارد؛ اتصال والد از این بخش امکان‌پذیر نیست."}</p></div>
            ) : parentsLoading ? (
              <div className="animate-pulse space-y-3 p-5"><div className="h-16 rounded-xl bg-surface-muted dark:bg-surface-raised" /><div className="h-16 rounded-xl bg-surface-muted dark:bg-surface-raised" /></div>
            ) : parentsError ? (
              <div className="px-5 py-12 text-center"><AlertCircle size={27} className="mx-auto text-status-danger" /><p className="mt-3 text-sm text-content-secondary dark:text-content-secondary">{parentsError}</p><button type="button" onClick={() => void loadParents()} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white"><RefreshCw size={15} />تلاش مجدد</button></div>
            ) : parents.length === 0 ? (
              <div className="px-5 py-12 text-center"><UsersRound size={28} className="mx-auto text-content-muted" /><h3 className="mt-3 font-semibold text-content-primary dark:text-content-primary">هنوز والدی متصل نشده است</h3><p className="mt-2 text-sm text-content-muted dark:text-content-muted">برای ثبت ارتباط، از گزینه اتصال والد استفاده کنید.</p></div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {parents.map((item) => <article key={item.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <div className="flex min-w-0 items-center gap-3"><ParentAvatar parent={item.parent} /><div className="min-w-0"><Link href={`/dashboard/parents/${item.parent.id}`} className="block truncate font-semibold text-content-primary transition hover:text-elf dark:text-content-primary dark:hover:text-elf-400">{item.parent.firstName} {item.parent.lastName}</Link><div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-content-muted dark:text-content-muted"><span>کد ملی: {item.parent.nationalIdentificationNumber || "ثبت نشده"}</span>{item.parent.mobile && <span className="inline-flex items-center gap-1"><Phone size={12} />{item.parent.mobile}</span>}</div></div></div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end"><span className="rounded-full bg-elf/10 px-3 py-1.5 text-xs font-medium text-elf dark:text-elf-400">{relationshipLabel(item.relationship)}</span>{can("StudentParents", ["Delete"]) && <button type="button" disabled={parentBusy} onClick={() => void disconnectParent(item)} title="قطع ارتباط" className="inline-flex size-9 items-center justify-center rounded-lg border border-status-danger/30 text-status-danger transition hover:bg-status-danger/10 disabled:opacity-50 dark:border-status-danger/30 dark:hover:bg-status-danger/10"><Unlink size={16} /></button>}</div>
                </article>)}
              </div>
            )}
          </section>
          <StudentLearningHistory studentId={student.id} />
          <EducationRelatedRecords resource="Students" item={student as unknown as Record<string, unknown>} />

        </>
      )}

      {parentModalOpen && canHaveParent && can("StudentParents", ["Create"]) && can("Parents", ["View"]) && (
        <div className="fixed inset-0 z-100 flex items-start justify-center overflow-y-auto overscroll-contain bg-black/50 p-3 sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-labelledby="connect-parent-title">
          <div className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-border-default bg-surface-raised shadow-xl dark:border-border-default dark:bg-surface-page sm:max-h-[calc(100dvh-2.5rem)]">
            <div className="flex items-center justify-between border-b border-border-default px-5 py-4 dark:border-border-default"><div><h2 id="connect-parent-title" className="font-semibold text-content-primary dark:text-content-primary">اتصال والد به هنرآموز</h2><p className="mt-1 text-xs text-content-muted dark:text-content-muted">ابتدا والد را جست‌وجو و سپس نسبت را مشخص کنید.</p></div><button type="button" onClick={() => setParentModalOpen(false)} className="flex size-11 shrink-0 items-center justify-center rounded-lg text-content-muted transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf dark:hover:bg-surface-muted" aria-label="بستن"><X size={18} /></button></div>
            <div className="space-y-5 p-5">
              <div><label htmlFor="parent-search" className="mb-2 block text-sm font-medium text-content-secondary dark:text-content-primary">جست‌وجوی والد</label><div className="relative"><Search size={17} className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted" /><input id="parent-search" value={parentSearch} onChange={(event) => setParentSearch(event.target.value)} placeholder="نام، نام خانوادگی یا کد ملی" className="min-h-11 w-full rounded-xl border border-border-default bg-surface-raised pr-10 pl-3 text-sm text-content-primary outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/15 dark:border-border-default dark:bg-surface-raised dark:text-content-primary" /></div></div>
              <div className="max-h-64 space-y-2 overflow-y-auto rounded-xl border border-border-default p-2 dark:border-border-default">
                {searchingParents ? <div className="flex items-center justify-center gap-2 py-8 text-sm text-content-muted"><LoaderCircle size={17} className="animate-spin" />در حال جست‌وجو...</div> : filteredAvailableParents.length === 0 ? <p className="py-8 text-center text-sm text-content-muted">والدی با این مشخصات پیدا نشد.</p> : filteredAvailableParents.map((parent) => <button type="button" key={parent.id} onClick={() => setSelectedParentId(parent.id)} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-right transition ${selectedParentId === parent.id ? "border-elf bg-elf/5 dark:bg-elf/10" : "border-transparent hover:bg-surface-subtle dark:hover:bg-surface-muted"}`}><ParentAvatar parent={parent} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-content-primary dark:text-content-primary">{parent.firstName} {parent.lastName}</span><span className="mt-1 block text-xs text-content-muted dark:text-content-muted">کد ملی: {parent.nationalIdentificationNumber || "ثبت نشده"}</span></span>{selectedParentId === parent.id && <CheckCircle2 size={19} className="text-elf" />}</button>)}
              </div>
              <div><label htmlFor="parent-relationship" className="mb-2 block text-sm font-medium text-content-secondary dark:text-content-primary">نسبت با هنرآموز</label><select id="parent-relationship" value={selectedRelationship} onChange={(event) => setSelectedRelationship(Number(event.target.value) as StudentParentRelationship)} className="min-h-11 w-full rounded-xl border border-border-default bg-surface-raised px-3 text-sm text-content-primary outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/15 dark:border-border-default dark:bg-surface-raised dark:text-content-primary">{RELATIONSHIPS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>
              <div className="flex flex-col-reverse gap-2 border-t border-border-default pt-4 dark:border-border-default sm:flex-row sm:justify-end"><button type="button" onClick={() => setParentModalOpen(false)} className="min-h-11 rounded-xl border border-border-default px-4 text-sm font-medium text-content-secondary transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf dark:border-border-default dark:text-content-primary">انصراف</button><button type="button" disabled={!selectedParentId || parentBusy} onClick={() => void connectParent()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-5 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50">{parentBusy && <LoaderCircle size={16} className="animate-spin" />}اتصال والد</button></div>
            </div>
          </div>
        </div>
      )}

      {busy && <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-xl border border-border-default bg-surface-raised px-4 py-3 text-sm text-content-secondary shadow-lg dark:border-border-default dark:bg-surface-page dark:text-content-primary"><LoaderCircle size={17} className="animate-spin text-elf" />در حال اجرای عملیات...</div>}
    </section>
  );
}
