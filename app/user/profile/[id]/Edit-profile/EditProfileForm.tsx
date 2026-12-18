"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import Loading from "@/app/loading";
import { apiFetch } from "@/lib/apiFetch";
import { API_BASE_URL } from "@/lib/config";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";

type MyProfile = {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string | null;
  nationalIdentificationNumber: string;
  birthDate: string | null;
  gender: number;
  address: string | null;
  bio: string | null;
  profileImageUrl: string | null;
};

export default function EditProfileForm() {
  const router = useRouter();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("3");
  const [address, setAddress] = useState("");
  const [bio, setBio] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<MyProfile>("/api/auth/profile", { includeBranch: false })
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setBirthDate(data.birthDate?.slice(0, 10) ?? "");
        setGender(String(data.gender ?? 3));
        setAddress(data.address ?? "");
        setBio(data.bio ?? "");
        setImagePreview(data.profileImageUrl ? `${API_BASE_URL}${data.profileImageUrl}` : `${API_BASE_URL}/uploads/images/profiles/avatar.jpg`);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "دریافت اطلاعات پروفایل ناموفق بود."))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const selectImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");
      event.target.value = "";
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;

    const wantsPasswordChange = currentPassword.length > 0 || newPassword.length > 0;
    if (wantsPasswordChange && (!currentPassword || !newPassword)) {
      toast.error("برای تغییر رمز عبور، رمز فعلی و رمز جدید را هر دو وارد کنید.");
      return;
    }
    if (wantsPasswordChange && (newPassword.length < 12 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword))) {
      toast.error("رمز جدید باید حداقل ۱۲ نویسه و شامل حروف بزرگ و کوچک، عدد و نماد باشد.");
      return;
    }

    setSaving(true);
    try {
      await apiFetch("/api/auth/profile", {
        method: "PUT",
        body: JSON.stringify({
          firstName: profile.firstName,
          lastName: profile.lastName,
          birthDate: birthDate || null,
          gender: Number(gender),
          address: address.trim() || null,
          bio: bio.trim() || null,
        }),
      });

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        const result = await apiFetch<{ profileImageUrl: string }>("/api/profile/me/image", {
          method: "POST",
          body: formData,
        });
        setProfile((current) => current ? { ...current, profileImageUrl: result.profileImageUrl } : current);
      }

      if (wantsPasswordChange) {
        await apiFetch("/api/Profile/change-password", {
          method: "POST",
          body: JSON.stringify({ currentPassword, newPassword }),
        });
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("currentBranchId");
        localStorage.removeItem("activeRoleId");
        toast.success("اطلاعات پروفایل ذخیره شد. برای ادامه با رمز جدید دوباره وارد شوید.");
        router.push("/login");
        return;
      }

      toast.success("پروفایل با موفقیت به‌روزرسانی شد.");
      router.push("/user/profile");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "ذخیره تغییرات ناموفق بود.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;
  if (!profile) return <p className="p-8 text-center text-status-danger">اطلاعات پروفایل در دسترس نیست.</p>;

  return (
    <main dir="rtl" className="mx-auto w-full max-w-4xl px-4 py-6">
      <form onSubmit={submit} className="space-y-6 rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm sm:p-7">
        <header>
          <h1 className="text-2xl font-bold text-content-primary">ویرایش پروفایل</h1>
          <p className="mt-1 text-sm text-content-muted">اطلاعات حساب خود را از طریق سرویس پروفایل به‌روزرسانی کنید.</p>
        </header>

        <section className="flex flex-col items-center gap-4 border-b border-border-default pb-6 sm:flex-row">
          <div className="relative size-28 overflow-hidden rounded-full border border-border-default bg-surface-muted">
            <Image src={imagePreview || `${API_BASE_URL}/uploads/images/profiles/avatar.jpg`} alt="تصویر پروفایل" fill unoptimized className="object-cover" />
          </div>
          <label className="cursor-pointer rounded-xl bg-surface-muted px-4 py-3 text-sm text-content-primary">
            انتخاب تصویر جدید
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={selectImage} />
          </label>
          <p className="text-xs text-content-muted">حداکثر ۵ مگابایت؛ تصویر در سرور به WebP تبدیل می‌شود.</p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm"><span className="font-semibold">نام</span><input value={profile.firstName} onChange={event=>setProfile(current=>current?{...current,firstName:event.target.value}:current)} required maxLength={100} className="w-full rounded-xl border border-border-default bg-surface-subtle p-3 text-content-primary"/></label>
          <label className="space-y-2 text-sm"><span className="font-semibold">نام خانوادگی</span><input value={profile.lastName} onChange={event=>setProfile(current=>current?{...current,lastName:event.target.value}:current)} required maxLength={100} className="w-full rounded-xl border border-border-default bg-surface-subtle p-3 text-content-primary"/></label>
          <ReadOnlyField label="موبایل" value={profile.mobile} />
          <ReadOnlyField label="ایمیل" value={profile.email ?? "ثبت نشده"} />
          <ReadOnlyField label="شماره ملی" value={profile.nationalIdentificationNumber?.startsWith("PENDING-") ? "در مراجعه حضوری تکمیل می‌شود" : profile.nationalIdentificationNumber} />
          <label className="space-y-2 text-sm"><span className="font-semibold">تاریخ تولد</span><ShamsiDatePicker initialDate={birthDate || null} disabled /> <p className="text-xs text-content-muted">برای اصلاح تاریخ تولد، هنگام مراجعه حضوری به آموزشگاه درخواست اصلاح ثبت کنید.</p></label>
          <label className="space-y-2 text-sm"><span className="font-semibold">جنسیت</span><select value={gender} onChange={(event) => setGender(event.target.value)} className="w-full rounded-xl border border-border-default bg-surface-subtle p-3 text-content-primary"><option value="0">خانم</option><option value="1">آقا</option><option value="2">سایر</option><option value="3">نامشخص</option></select></label>
          <label className="space-y-2 text-sm sm:col-span-2"><span className="font-semibold">آدرس</span><input value={address} onChange={(event) => setAddress(event.target.value)} className="w-full rounded-xl border border-border-default bg-surface-subtle p-3 text-content-primary" /></label>
          <label className="space-y-2 text-sm sm:col-span-2"><span className="font-semibold">بیوگرافی</span><textarea rows={5} value={bio} onChange={(event) => setBio(event.target.value)} className="w-full rounded-xl border border-border-default bg-surface-subtle p-3 text-content-primary" /></label>
        </section>

        <section className="space-y-4 rounded-xl border border-border-default p-4">
          <div><h2 className="font-bold">تغییر رمز عبور</h2><p className="mt-1 text-xs text-content-muted">در صورت خالی گذاشتن هر دو فیلد، رمز عبور تغییر نمی‌کند.</p></div>
          <label className="block space-y-2 text-sm"><span className="font-semibold">رمز فعلی</span><input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="w-full rounded-xl border border-border-default bg-surface-subtle p-3 text-content-primary" /></label>
          <label className="block space-y-2 text-sm"><span className="font-semibold">رمز جدید</span><input type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="w-full rounded-xl border border-border-default bg-surface-subtle p-3 text-content-primary" /></label>
        </section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button type="submit" disabled={saving} className="min-h-11 flex-1 rounded-xl bg-elf px-5 py-3 font-semibold text-white disabled:opacity-50">{saving ? "در حال ذخیره..." : "ذخیره تغییرات"}</button>
          <Link href="/user/profile" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-surface-muted px-5 py-3 text-content-primary">انصراف</Link>
        </div>
      </form>
    </main>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return <label className="space-y-2 text-sm"><span className="font-semibold">{label}</span><input readOnly value={value} className="w-full rounded-xl border border-border-default bg-surface-muted p-3 text-content-secondary" /></label>;
}
