"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, BookOpen, CheckCircle2, ClipboardList,
  CreditCard, GraduationCap, LoaderCircle, LockKeyhole, RefreshCw, ShieldCheck,
  UserRound, Users,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/apiFetch";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

type Profile = {
  id: string;
  firstName: string;
  lastName: string;
  mobile: string;
  profileImageUrl: string | null;
  student: { id: string } | null;
  parent: { id: string } | null;
};
type Invoice = {
  id: string;
  invoiceDate: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: number;
  description: string | null;
};
type Assignment = {
  id: string;
  instrumentName: string;
  bookTitle: string;
  teacherName: string;
  status: number;
  sessions: { id: string; sessionDate: string; status: number }[];
};
type EnrollmentRequest = {
  id: string;
  instrumentName: string;
  status: number;
  createdAt: string;
};
type ParentOverview = {
  children: {
    studentId: string;
    firstName: string;
    lastName: string;
    assignments: Assignment[];
  }[];
};

const invoiceStatus: Record<number, string> = {
  1: "پیش‌نویس", 2: "پرداخت‌نشده", 3: "پرداخت بخشی",
  4: "تسویه‌شده", 5: "لغوشده",
};
const assignmentStatus: Record<number, string> = {
  1: "فعال", 2: "معلق", 3: "تکمیل‌شده", 4: "لغوشده",
  5: "در انتظار تأیید مدرس", 6: "در انتظار تعیین شهریه",
  7: "در انتظار پرداخت جلسه اول", 8: "آماده رزرو جلسه اول", 9: "منقضی‌شده",
};
const requestStatus: Record<number, string> = {
  1: "در انتظار بررسی", 2: "در حال بررسی", 3: "تأییدشده",
  4: "ردشده", 5: "نیازمند اصلاح", 6: "تبدیل‌شده به تخصیص",
};

function money(value: number) {
  return Math.max(0, value || 0).toLocaleString("fa-IR");
}

function PortalLink({ href, icon, title, description }: {
  href: string; icon: React.ReactNode; title: string; description: string;
}) {
  return (
    <Link href={href} className="group flex min-h-28 items-center gap-4 rounded-2xl border border-border-default bg-surface-raised p-4 transition hover:border-elf/40 hover:bg-elf/5">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-content-primary">{title}</span>
        <span className="mt-1 block text-sm leading-6 text-content-muted">{description}</span>
      </span>
      <ArrowLeft size={17} className="shrink-0 text-content-muted transition group-hover:-translate-x-1 group-hover:text-elf"/>
    </Link>
  );
}

export default function PersonalPortalPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [requests, setRequests] = useState<EnrollmentRequest[]>([]);
  const [parentOverview, setParentOverview] = useState<ParentOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const me = await apiFetch<Profile>("/api/Profile/me", { includeBranch: false });
      setProfile(me);

      const [myInvoices, myAssignments, myRequests, children] = await Promise.all([
        apiFetch<Invoice[]>("/api/Invoices/mine", { includeBranch: false }).catch(() => []),
        me.student
          ? apiFetch<Assignment[]>("/api/LessonAssignments/mine", { includeBranch: false }).catch(() => [])
          : Promise.resolve([] as Assignment[]),
        me.student
          ? apiFetch<EnrollmentRequest[]>("/api/EnrollmentRequests/mine", { includeBranch: false }).catch(() => [])
          : Promise.resolve([] as EnrollmentRequest[]),
        me.parent
          ? apiFetch<ParentOverview>("/api/Parents/mine/children", { includeBranch: false }).catch(() => null)
          : Promise.resolve(null),
      ]);

      setInvoices(Array.isArray(myInvoices) ? myInvoices : []);
      setAssignments(Array.isArray(myAssignments) ? myAssignments : []);
      setRequests(Array.isArray(myRequests) ? myRequests : []);
      setParentOverview(children);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        router.replace("/login?returnUrl=%2Fprofile");
        return;
      }
      setError(e instanceof Error ? e.message : "دریافت اطلاعات پنل شخصی ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { void load(); }, [load, refresh]);

  if (loading) {
    return <main dir="rtl" className="flex min-h-[55vh] items-center justify-center gap-3 text-sm text-content-muted"><LoaderCircle className="animate-spin" size={20}/>در حال بارگذاری پنل شخصی...</main>;
  }

  if (error || !profile) {
    return <main dir="rtl" className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <ShieldCheck size={36} className="text-status-danger"/>
      <h1 className="mt-4 text-xl font-bold text-content-primary">پنل شخصی در دسترس نیست</h1>
      <p className="mt-2 text-sm leading-7 text-content-muted">{error || "اطلاعات حساب کاربری دریافت نشد."}</p>
      <button onClick={() => setRefresh(x => x + 1)} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-elf px-5 py-2.5 text-sm font-bold text-white"><RefreshCw size={16}/>تلاش دوباره</button>
    </main>;
  }

  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ") || "کاربر چهارباغ";
  const validInvoices = invoices.filter(x => x.status !== 1 && x.status !== 5);
  const totalRemaining = validInvoices.reduce((sum, x) => sum + x.remainingAmount, 0);
  const pendingInvoices = validInvoices.filter(x => x.remainingAmount > 0 && [2, 3].includes(x.status)).length;
  const upcomingSessions = assignments.flatMap(x => x.sessions ?? []).filter(x => x.status === 1).length;
  const children = parentOverview?.children ?? [];
  const childAssignmentCount = children.reduce((sum, child) => sum + (child.assignments?.length ?? 0), 0);

  return (
    <main dir="rtl" className="mx-auto w-full max-w-6xl space-y-7 px-4 py-8 sm:px-6 lg:py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-elf">چهارباغ · فضای شخصی</p>
          <h1 className="mt-2 text-3xl font-extrabold text-content-primary">سلام {fullName}</h1>
          <p className="mt-2 text-sm leading-7 text-content-secondary">اطلاعات حساب، امور مالی و فعالیت‌های آموزشی خود را از یکجا مدیریت کنید.</p>
        </div>
        <button type="button" onClick={() => setRefresh(x => x + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-default bg-surface-raised px-4 py-2.5 text-sm font-semibold text-content-secondary hover:bg-surface-subtle"><RefreshCw size={16}/>تازه‌سازی</button>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><p className="text-xs text-content-muted">فاکتورهای قابل پرداخت</p><p className="mt-2 text-2xl font-extrabold text-content-primary">{pendingInvoices.toLocaleString("fa-IR")}</p><p className="mt-1 text-xs text-content-muted">مانده: {money(totalRemaining)}</p></div>
        {profile.student && <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><p className="text-xs text-content-muted">تخصیص‌های آموزشی</p><p className="mt-2 text-2xl font-extrabold text-content-primary">{assignments.length.toLocaleString("fa-IR")}</p><p className="mt-1 text-xs text-content-muted">{upcomingSessions.toLocaleString("fa-IR")} جلسه برنامه‌ریزی‌شده</p></div>}
        {profile.student && <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><p className="text-xs text-content-muted">درخواست‌های ثبت‌نام</p><p className="mt-2 text-2xl font-extrabold text-content-primary">{requests.length.toLocaleString("fa-IR")}</p><p className="mt-1 text-xs text-content-muted">{requests.filter(x => [1,2,5].includes(x.status)).length.toLocaleString("fa-IR")} مورد نیازمند پیگیری</p></div>}
        {profile.parent && <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><p className="text-xs text-content-muted">فرزندان متصل</p><p className="mt-2 text-2xl font-extrabold text-content-primary">{children.length.toLocaleString("fa-IR")}</p><p className="mt-1 text-xs text-content-muted">{childAssignmentCount.toLocaleString("fa-IR")} تخصیص آموزشی</p></div>}
        <div className="rounded-2xl border border-border-default bg-surface-raised p-4"><p className="text-xs text-content-muted">شماره همراه</p><p dir="ltr" className="mt-2 text-lg font-bold text-content-primary text-right">{profile.mobile}</p><p className="mt-1 text-xs text-content-muted">حساب کاربری چهارباغ</p></div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-extrabold text-content-primary">دسترسی‌های من</h2><span className="text-xs text-content-muted">مدیریت بخش‌های شخصی</span></div>
        <div className="grid gap-3 md:grid-cols-2">
          <PortalLink href="/profile/details" icon={<UserRound size={22}/>} title="پروفایل و اطلاعات حساب" description="مشاهده و ویرایش مشخصات، اطلاعات تماس و نقش‌های کاربری"/>
          <PortalLink href="/profile/invoices" icon={<CreditCard size={22}/>} title="فاکتورها و پرداخت‌ها" description="مشاهده فاکتورها، مانده حساب و ثبت رسید پرداخت"/>
          {profile.student && <PortalLink href="/profile/learning" icon={<BookOpen size={22}/>} title="مسیر آموزشی من" description="مدرس، ساز، جلسات، تمرین‌ها، ارزیابی‌ها و برنامه آموزشی"/>}
          {profile.student && <PortalLink href="/profile/requests" icon={<ClipboardList size={22}/>} title="درخواست‌های ثبت‌نام" description="پیگیری وضعیت درخواست سازها و مراحل پذیرش"/>}
          {profile.parent && <PortalLink href="/profile/children" icon={<Users size={22}/>} title="گزارش آموزشی فرزندان" description="مشاهده جلسات، تمرین‌ها و بازخوردهای فرزندان متصل به حساب والد"/>}
          <PortalLink href="/profile/security" icon={<LockKeyhole size={22}/>} title="امنیت حساب" description="تغییر رمز عبور و مدیریت امنیت ورود"/>
        </div>
      </section>

      {profile.student && (
        <section className="rounded-2xl border border-border-default bg-surface-raised p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><h2 className="font-extrabold text-content-primary">آخرین وضعیت آموزشی</h2><p className="mt-1 text-sm text-content-muted">خلاصه‌ای از تخصیص‌ها و درخواست‌های شما</p></div><GraduationCap className="text-elf" size={22}/></div>
          {assignments.length === 0 && requests.length === 0
            ? <p className="mt-4 rounded-xl bg-surface-subtle p-4 text-sm text-content-muted">هنوز درخواست یا تخصیص آموزشی برای این حساب ثبت نشده است.</p>
            : <div className="mt-4 space-y-2">
              {assignments.slice(0,3).map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-default p-3"><div><p className="font-semibold text-content-primary">{item.instrumentName} · {item.bookTitle}</p><p className="mt-1 text-xs text-content-muted">مدرس: {item.teacherName}</p></div><span className="rounded-full bg-elf/10 px-3 py-1 text-xs font-semibold text-elf">{assignmentStatus[item.status] ?? "نامشخص"}</span></div>)}
              {requests.slice(0,3).map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-default p-3"><div><p className="font-semibold text-content-primary">درخواست {item.instrumentName}</p><p className="mt-1 text-xs text-content-muted">{ShamsiDateOnly(item.createdAt)}</p></div><span className="rounded-full bg-surface-subtle px-3 py-1 text-xs text-content-secondary">{requestStatus[item.status] ?? "نامشخص"}</span></div>)}
            </div>}
          <Link href={profile.student ? "/my-learning" : "/enrollment/requests"} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-elf">مشاهده جزئیات آموزشی <ArrowLeft size={16}/></Link>
        </section>
      )}

      {profile.parent && (
        <section className="rounded-2xl border border-border-default bg-surface-raised p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><h2 className="font-extrabold text-content-primary">خانواده من</h2><p className="mt-1 text-sm text-content-muted">نمای کلی پرونده‌های آموزشی فرزندان</p></div><Users className="text-elf" size={22}/></div>
          {children.length === 0
            ? <p className="mt-4 rounded-xl bg-surface-subtle p-4 text-sm text-content-muted">هنرجویی به پرونده والد متصل نیست یا اطلاعات آن در دسترس نیست.</p>
            : <div className="mt-4 grid gap-3 sm:grid-cols-2">{children.map(child=><div key={child.studentId} className="rounded-xl border border-border-default p-4"><p className="font-bold text-content-primary">{child.firstName} {child.lastName}</p><p className="mt-1 text-xs text-content-muted">{(child.assignments ?? []).length.toLocaleString("fa-IR")} تخصیص آموزشی</p></div>)}</div>}
          <Link href="/profile/children" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-elf">مشاهده گزارش کامل فرزندان <ArrowLeft size={16}/></Link>
        </section>
      )}

      <section className="rounded-2xl border border-border-default bg-surface-raised p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3"><div><h2 className="font-extrabold text-content-primary">خلاصه امور مالی</h2><p className="mt-1 text-sm text-content-muted">فاکتورهای صادرشده برای شما و فرزندان متصل به حساب والد</p></div><CreditCard size={22} className="text-elf"/></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">مجموع فاکتورهای معتبر</p><p className="mt-1 font-bold text-content-primary">{money(validInvoices.reduce((sum,x)=>sum+x.totalAmount,0))}</p></div>
          <div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">پرداخت‌شده</p><p className="mt-1 font-bold text-status-success">{money(validInvoices.reduce((sum,x)=>sum+x.paidAmount,0))}</p></div>
          <div className="rounded-xl bg-surface-subtle p-3"><p className="text-xs text-content-muted">مانده</p><p className="mt-1 font-bold text-content-primary">{money(totalRemaining)}</p></div>
        </div>
        {invoices.length > 0 && <div className="mt-4 space-y-2">{invoices.slice(0,3).map(invoice=><div key={invoice.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-default p-3"><div><p className="text-sm font-semibold text-content-primary">{invoice.description?.replace(/\s*\|\s*CB-INITIAL-ASSIGNMENT:.*/, "") || "فاکتور آموزشی"}</p><p className="mt-1 text-xs text-content-muted">{ShamsiDateOnly(invoice.invoiceDate)}</p></div><div className="text-left"><p className="text-sm font-bold text-content-primary">{money(invoice.totalAmount)}</p><p className="mt-1 text-xs text-content-muted">{invoiceStatus[invoice.status] ?? "نامشخص"}</p></div></div>)}</div>}
        <Link href="/profile/invoices" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-elf">رفتن به فاکتورها و پرداخت‌ها <ArrowLeft size={16}/></Link>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border-default pt-5 text-xs text-content-muted">
        <span className="inline-flex items-center gap-2"><CheckCircle2 size={14}/>اطلاعات بر اساس دسترسی حساب فعلی نمایش داده می‌شود.</span>
        <Link href="/" className="hover:text-elf">بازگشت به وب‌سایت چهارباغ</Link>
      </footer>
    </main>
  );
}
