"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle, BadgeCheck, Building2, CalendarDays, CheckCircle2,
  Clock3, CreditCard, Mail, Phone, RefreshCw, Save,
  ShieldCheck, UserRound, Users, BriefcaseBusiness, GraduationCap,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch, ApiError } from "@/lib/apiFetch";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";
import { ShamsiDateTime } from "@/lib/shamsiDate";
import { AdminStatusBadge } from "@/app/ui/components/AdminUI";
import Loading from "@/app/loading";
import ProfileAvatarManager from "@/app/ui/components/ProfileAvatarManager";

type ProfileRole = { id: string; code: string; status: number; secondaryCode?: string | null };
type ProfileBranchRole = { id: string; name: string; displayName: string; isActive: boolean; assignedAt: string };
type ProfileBranch = {
  id: string; branchId: string; branchName: string; branchCode: string | null;
  isDefault: boolean; isActive: boolean; assignedAt: string; roles: ProfileBranchRole[];
};
type MyProfile = {
  id: string; firstName: string; lastName: string; fullName: string; mobile: string;
  email: string | null; nationalIdentificationNumber: string; birthDate: string | null;
  gender: number; address: string | null; bio: string | null; profileImageUrl: string | null;
  status: number; createdAt: string; nationality: {
    id: string; englishCountryName: string; persianCountryName: string;
  } | null;
  mobileConfirmed: boolean; emailConfirmed: boolean; lastLoginAt: string | null;
  student: ProfileRole | null; teacher: ProfileRole | null; parent: ProfileRole | null;
  staff: ProfileRole | null; branches: ProfileBranch[];
};
type ProfileForm = {
  firstName: string; lastName: string; birthDate: string; gender: number;
  address: string; bio: string;
};

const EMPTY = "ثبت نشده است";
const inputClass = "mt-2 h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-900 outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/10 dark:border-gray-700 dark:bg-gray-950 dark:text-white";
const readonlyClass = "min-w-0 rounded-xl border border-gray-100 bg-gray-50/80 p-4 dark:border-gray-800 dark:bg-gray-950/50";

function Section({ title, description, icon, children }: {
  title: string; description: string; icon: ReactNode; children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
      <div className="mb-5 flex items-start gap-3 border-b border-gray-100 pb-4 dark:border-gray-800">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf dark:text-emerald-300">{icon}</span>
        <div><h2 className="font-semibold text-gray-900 dark:text-white">{title}</h2><p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">{description}</p></div>
      </div>
      {children}
    </section>
  );
}

function ReadonlyItem({ label, value, icon, ltr = false }: {
  label: string; value: ReactNode; icon: ReactNode; ltr?: boolean;
}) {
  return (
    <div className={readonlyClass}>
      <div className="mb-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">{icon}{label}</div>
      <div dir={ltr ? "ltr" : undefined} className={`break-words text-sm font-medium leading-7 text-gray-900 dark:text-gray-100 ${ltr ? "text-right" : ""}`}>{value || EMPTY}</div>
    </div>
  );
}

function RoleCard({ title, role, icon }: { title: string; role: ProfileRole; icon: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf">{icon}</span>
      <div className="min-w-0 flex-1"><p className="font-semibold text-gray-900 dark:text-white">{title}</p><p className="mt-1 text-xs text-gray-500">کد: {role.code || "—"}</p></div>
      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">{role.status === 1 ? "فعال" : "وضعیت " + role.status}</span>
    </div>
  );
}

export default function MyProfilePage() {
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [form, setForm] = useState<ProfileForm>({
    firstName: "", lastName: "", birthDate: "", gender: 3, address: "", bio: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<MyProfile>("/api/Profile/me", { includeBranch: false });
      setProfile(data);
      setForm({
        firstName: data.firstName ?? "",
        lastName: data.lastName ?? "",
        birthDate: data.birthDate ?? "",
        gender: Number(data.gender ?? 3),
        address: data.address ?? "",
        bio: data.bio ?? "",
      });
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401
        ? "نشست شما منقضی شده است. لطفاً دوباره وارد شوید."
        : err instanceof Error ? err.message : "دریافت پروفایل ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadProfile(); }, [loadProfile, retry]);

  function updateField<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!form.firstName.trim() || !form.lastName.trim()) {
      toast.error("نام و نام خانوادگی الزامی هستند.");
      return;
    }
    setSaving(true);
    try {
      const updated = await apiFetch<MyProfile>("/api/Profile/me", {
        method: "PUT",
        includeBranch: false,
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          birthDate: form.birthDate || null,
          gender: form.gender,
          address: form.address.trim() || null,
          bio: form.bio.trim() || null,
        }),
      });
      setProfile(updated);
      setForm({
        firstName: updated.firstName ?? "",
        lastName: updated.lastName ?? "",
        birthDate: updated.birthDate ?? "",
        gender: Number(updated.gender ?? 3),
        address: updated.address ?? "",
        bio: updated.bio ?? "",
      });
      toast.success("اطلاعات پروفایل با موفقیت ذخیره شد.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ذخیره اطلاعات ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;
  if (error || !profile) {
    return (
      <main dir="rtl" className="flex min-h-[60vh] items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <AlertCircle size={32} className="mx-auto text-red-500" />
          <h1 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">دریافت پروفایل ناموفق بود</h1>
          <p className="mt-2 text-sm leading-6 text-gray-500">{error ?? "اطلاعات پروفایل در دسترس نیست."}</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white"><RefreshCw size={16} />تلاش دوباره</button>
        </div>
      </main>
    );
  }

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || "کاربر";
  const roles: { title: string; role: ProfileRole; icon: ReactNode }[] = [];
  if (profile.student) roles.push({ title: "هنرجو", role: profile.student, icon: <GraduationCap size={19} /> });
  if (profile.teacher) roles.push({ title: "مدرس", role: profile.teacher, icon: <BriefcaseBusiness size={19} /> });
  if (profile.parent) roles.push({ title: "والد / سرپرست", role: profile.parent, icon: <Users size={19} /> });
  if (profile.staff) roles.push({ title: "کارمند", role: profile.staff, icon: <ShieldCheck size={19} /> });

  return (
    <main dir="rtl" className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-gray-500"><Link href="/dashboard" className="hover:text-elf">داشبورد</Link><span>/</span><span>پروفایل من</span></div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">پروفایل من</h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">مشاهده و به‌روزرسانی اطلاعات شخصی حساب کاربری</p>
          </div>
          <Link href="/dashboard/profile/security" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"><ShieldCheck size={17} />امنیت و تغییر رمز</Link>
        </header>

        <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <ProfileAvatarManager
              imageUrl={profile.profileImageUrl}
              displayName={fullName}
              onUpdated={(imageUrl) => {
                setProfile((current) => current ? { ...current, profileImageUrl: imageUrl } : current);
                try {
                  const storedUser = localStorage.getItem("user");
                  if (storedUser) {
                    const user = JSON.parse(storedUser) as Record<string, unknown>;
                    localStorage.setItem("user", JSON.stringify({ ...user, profileImageUrl: imageUrl }));
                    window.dispatchEvent(new Event("charbagh:user-updated"));
                  }
                } catch {
                  // Profile data remains updated in the current page even if local cache is unavailable.
                }
              }}
            />
            <div className="min-w-0 flex-1 text-center sm:text-right">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{fullName}</h2>
              <p className="mt-1 text-sm text-gray-500" dir="ltr">{profile.mobile}</p>
              <p className="mt-2 text-xs text-gray-500">عضویت از {ShamsiDateTime(profile.createdAt)}</p>
            </div>
            <AdminStatusBadge status={profile.status} />
          </div>
        </section>

        <form onSubmit={handleSave} className="space-y-6">
          <Section title="اطلاعات قابل ویرایش" description="این اطلاعات مستقیماً در پروفایل شخصی شما ذخیره می‌شوند." icon={<UserRound size={20} />}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">نام<input required maxLength={100} value={form.firstName} onChange={(event) => updateField("firstName", event.target.value)} className={inputClass} /></label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">نام خانوادگی<input required maxLength={100} value={form.lastName} onChange={(event) => updateField("lastName", event.target.value)} className={inputClass} /></label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">تاریخ تولد<div className="mt-2"><ShamsiDatePicker initialDate={form.birthDate || null} onChange={(value) => updateField("birthDate", value)} maxDate={new Date()} /></div></label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">جنسیت<select value={form.gender} onChange={(event) => updateField("gender", Number(event.target.value))} className={inputClass}><option value={0}>خانم</option><option value={1}>آقا</option><option value={2}>سایر</option><option value={3}>نامشخص</option></select></label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 sm:col-span-2">نشانی<textarea maxLength={1000} rows={3} value={form.address} onChange={(event) => updateField("address", event.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900 outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/10 dark:border-gray-700 dark:bg-gray-950 dark:text-white" /></label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 sm:col-span-2">درباره من<textarea maxLength={2000} rows={4} value={form.bio} onChange={(event) => updateField("bio", event.target.value)} placeholder="چند جمله درباره خودتان بنویسید..." className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900 outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/10 dark:border-gray-700 dark:bg-gray-950 dark:text-white" /></label>
            </div>
            <div className="mt-5 flex justify-end border-t border-gray-100 pt-5 dark:border-gray-800">
              <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-elf/90 disabled:cursor-not-allowed disabled:opacity-60"><Save size={17} />{saving ? "در حال ذخیره..." : "ذخیره تغییرات"}</button>
            </div>
          </Section>
        </form>

        <Section title="اطلاعات هویتی و تماس" description="این موارد در این نسخه فقط قابل مشاهده هستند و تغییر آن‌ها نیازمند فرآیند مستقل تأیید هویت است." icon={<ShieldCheck size={20} />}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ReadonlyItem label="شماره موبایل" value={profile.mobile} icon={<Phone size={15} />} ltr />
            <ReadonlyItem label="وضعیت تأیید موبایل" value={profile.mobileConfirmed ? "تأیید شده" : "تأیید نشده"} icon={<CheckCircle2 size={15} />} />
            <ReadonlyItem label="ایمیل" value={profile.email} icon={<Mail size={15} />} ltr />
            <ReadonlyItem label="وضعیت تأیید ایمیل" value={profile.emailConfirmed ? "تأیید شده" : "تأیید نشده"} icon={<CheckCircle2 size={15} />} />
            <ReadonlyItem label="کد ملی" value={profile.nationalIdentificationNumber} icon={<CreditCard size={15} />} ltr />
            <ReadonlyItem label="ملیت" value={profile.nationality?.persianCountryName} icon={<BadgeCheck size={15} />} />
          </div>
        </Section>

        <Section title="نقش‌ها و شعبه‌های من" description="نقش‌های تخصصی و شعبه‌هایی که حساب شما به آن‌ها متصل است." icon={<Building2 size={20} />}>
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {roles.map((item) => <RoleCard key={item.role.id} {...item} />)}
              {roles.length === 0 && <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-950 sm:col-span-2">برای این حساب هنوز نقش تخصصی ثبت نشده است.</p>}
            </div>
            <div className="space-y-3">
              {profile.branches.length === 0 ? <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-950">این حساب هنوز به شعبه‌ای متصل نشده است.</p> : profile.branches.map((branch) => (
                <div key={branch.id} className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2"><Building2 size={17} className="text-elf" /><h3 className="font-semibold text-gray-900 dark:text-white">{branch.branchName}</h3>{branch.isDefault && <span className="rounded-full bg-elf/10 px-2 py-1 text-[11px] text-elf">پیش‌فرض</span>}</div>
                    <span className={`rounded-full px-2.5 py-1 text-xs ${branch.isActive ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300" : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"}`}>{branch.isActive ? "فعال" : "غیرفعال"}</span>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">کد شعبه: {branch.branchCode || "—"}</p>
                  <div className="mt-3 flex flex-wrap gap-2">{branch.roles.length ? branch.roles.map((role) => <span key={role.id} className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-200">{role.displayName}{!role.isActive ? " (غیرفعال)" : ""}</span>) : <span className="text-xs text-gray-500">نقشی برای این شعبه ثبت نشده است.</span>}</div>
                </div>
              ))}
            </div>
          </div>
        </Section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 text-xs text-gray-500 dark:border-gray-800 dark:bg-gray-900">
          <span className="inline-flex items-center gap-2"><Clock3 size={15} />آخرین ورود: {profile.lastLoginAt ? ShamsiDateTime(profile.lastLoginAt) : EMPTY}</span>
          <span className="inline-flex items-center gap-2"><CalendarDays size={15} />تاریخ ایجاد حساب: {ShamsiDateTime(profile.createdAt)}</span>
        </div>
      </div>
    </main>
  );
}
