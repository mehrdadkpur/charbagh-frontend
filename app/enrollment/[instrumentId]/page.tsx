"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowRight, CheckCircle2, LoaderCircle, Music2, UserRound } from "lucide-react";
import { API_BASE_URL } from "@/lib/config";

type Instrument = { id: string; name: string };
type TeacherLink = { id: string; teacherId: string; instrumentId: string; isActive: boolean; teachingLevel: number };
type Teacher = { id: string; firstName: string; lastName: string; profileImageUrl?: string | null; education?: string | null; experienceYears?: number | null; biography?: string | null };
type ExistingRequest = { id: string; instrumentId: string; instrumentName: string; teacherName?: string | null; status: number; reviewNotes?: string | null; studentCode: string; createdAt: string };

const api = API_BASE_URL.replace(/\/+$/, "");
const statusLabels: Record<number, string> = {
  1: "در انتظار بررسی",
  2: "در حال بررسی",
  3: "تأیید شده",
  4: "رد شده",
  5: "نیازمند اصلاح اطلاعات",
};

export default function EnrollmentStartPage() {
  const { instrumentId } = useParams<{ instrumentId: string }>();
  const router = useRouter();
  const [instrument, setInstrument] = useState<Instrument | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [existing, setExisting] = useState<ExistingRequest | null>(null);
  const [teacherId, setTeacherId] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("بدون تجربه");
  const [preferredSchedule, setPreferredSchedule] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
  const selectedTeacher = useMemo(() => teachers.find((teacher) => teacher.id === teacherId), [teachers, teacherId]);

  useEffect(() => {
    if (!token) {
      const returnUrl = `/enrollment/${instrumentId}`;
      router.replace(`/login?returnUrl=${encodeURIComponent(returnUrl)}`);
      return;
    }

    let active = true;
    const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };

    async function load() {
      try {
        const [instrumentResponse, teacherLinksResponse, requestsResponse] = await Promise.all([
          fetch(`${api}/api/Instruments/${instrumentId}`, { headers }),
          fetch(`${api}/api/TeacherInstruments/instrument/${instrumentId}`, { headers }),
          fetch(`${api}/api/EnrollmentRequests/mine`, { headers }),
        ]);

        if (!instrumentResponse.ok) throw new Error("اطلاعات ساز دریافت نشد.");
        const instrumentData = await instrumentResponse.json();
        if (active) setInstrument(instrumentData);

        if (requestsResponse.ok) {
          const requests: ExistingRequest[] = await requestsResponse.json();
          const current = requests.find((request) => request.instrumentId === instrumentId && request.status !== 4);
          if (active && current) setExisting(current);
        }

        if (teacherLinksResponse.ok) {
          const links: TeacherLink[] = await teacherLinksResponse.json();
          const activeLinks = links.filter((link) => link.isActive);
          const teacherResults = await Promise.all(activeLinks.map(async (link) => {
            const response = await fetch(`${api}/api/Teachers/public/${link.teacherId}`);
            if (!response.ok) return null;
            return await response.json() as Teacher;
          }));
          if (active) {
            const unique = new Map<string, Teacher>();
            teacherResults.filter((teacher): teacher is Teacher => Boolean(teacher))
              .forEach((teacher) => unique.set(teacher.id, teacher));
            setTeachers(Array.from(unique.values()));
          }
        }
      } catch (exception) {
        if (active) setError(exception instanceof Error ? exception.message : "خطا در دریافت اطلاعات.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; };
  }, [instrumentId, router, token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !instrumentId || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${api}/api/EnrollmentRequests`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          instrumentId,
          teacherId: teacherId || null,
          experienceLevel,
          preferredSchedule: preferredSchedule.trim() || null,
          notes: notes.trim() || null,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "ثبت درخواست انجام نشد.");

      toast.success("درخواست شما با موفقیت ارسال شد.");
      router.replace("/dashboard/enrollment-requests/mine");
    } catch (exception) {
      const message = exception instanceof Error ? exception.message : "خطای غیرمنتظره‌ای رخ داد.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <main dir="rtl" className="container mx-auto flex min-h-[60vh] items-center justify-center px-4"><LoaderCircle className="animate-spin text-elf" size={30} /></main>;

  if (existing) return (
    <main dir="rtl" className="container mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-3xl border border-border-default bg-surface-raised p-7 shadow-sm sm:p-10">
        <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-elf/10 text-elf"><CheckCircle2 size={28} /></div>
        <h1 className="text-2xl font-bold">درخواست ثبت‌نام شما قبلاً ثبت شده است</h1>
        <p className="mt-3 leading-8 text-content-secondary">برای ساز {existing.instrumentName} یک درخواست با وضعیت «{statusLabels[existing.status] || "در حال بررسی"}» دارید. پس از بررسی آموزشگاه، نتیجه از همین بخش قابل پیگیری است.</p>
        <div className="mt-6 rounded-2xl bg-surface-subtle p-5 text-sm leading-8">
          <p>شماره هنرجویی: <strong>{existing.studentCode}</strong></p>
          <p>مدرس انتخابی: <strong>{existing.teacherName || "انتخاب نشده"}</strong></p>
          {existing.reviewNotes && <p>توضیح آموزشگاه: {existing.reviewNotes}</p>}
        </div>
        <Link href="/dashboard/enrollment-requests/mine" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-elf px-5 py-3 font-semibold text-white">پیگیری درخواست <ArrowRight size={17} /></Link>
      </div>
    </main>
  );

  if (error && !instrument) return <main dir="rtl" className="container mx-auto max-w-2xl px-4 py-16 text-center"><p className="text-status-danger">{error}</p><Link href="/instruments" className="mt-5 inline-block text-elf">بازگشت به سازها</Link></main>;

  return (
    <main dir="rtl" className="container mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <Link href={`/instruments/${instrumentId}`} className="mb-7 inline-flex items-center gap-2 text-sm text-content-muted hover:text-elf"><ArrowRight size={17} /> بازگشت به معرفی ساز</Link>
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold text-elf">شروع مسیر آموزشی</p>
        <h1 className="text-3xl font-extrabold">درخواست ثبت‌نام {instrument?.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-8 text-content-secondary">مدرس و شرایط اولیه موردنظرتان را مشخص کنید. درخواست شما برای بررسی به آموزشگاه ارسال می‌شود و ثبت‌نام نهایی پس از تأیید آموزشگاه انجام خواهد شد.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-7 rounded-3xl border border-border-default bg-surface-raised p-5 shadow-sm sm:p-8">
        <section>
          <div className="mb-4 flex items-center gap-2"><UserRound className="text-elf" size={20} /><h2 className="font-bold">انتخاب مدرس</h2></div>
          <p className="mb-4 text-sm leading-7 text-content-muted">فقط مدرسینی نمایش داده می‌شوند که در حال حاضر برای این ساز فعال هستند. انتخاب مدرس در این مرحله قطعی نیست.</p>
          {teachers.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {teachers.map((teacher) => (
                <button key={teacher.id} type="button" onClick={() => setTeacherId(teacher.id)} className={`flex items-center gap-3 rounded-2xl border p-4 text-right transition ${teacherId === teacher.id ? "border-elf bg-elf/5 ring-2 ring-elf/10" : "border-border-default hover:border-elf/50"}`}>
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-subtle">
                    {teacher.profileImageUrl ? <Image src={teacher.profileImageUrl} alt="" width={48} height={48} className="size-full object-cover" unoptimized /> : <UserRound className="text-content-muted" />}
                  </div>
                  <span className="min-w-0">
                    <span className="block font-bold">{teacher.firstName} {teacher.lastName}</span>
                    <span className="mt-1 block truncate text-xs text-content-muted">{teacher.education || "مدرس ساز"}</span>
                  </span>
                  <span className={`mr-auto size-4 rounded-full border ${teacherId === teacher.id ? "border-4 border-elf" : "border-border-strong"}`} />
                </button>
              ))}
            </div>
          ) : <div className="rounded-2xl bg-surface-subtle p-4 text-sm leading-7 text-content-muted">در حال حاضر مدرس فعالی برای انتخاب این ساز ثبت نشده است. می‌توانید درخواست خود را بدون انتخاب مدرس ارسال کنید تا آموزشگاه راهنمایی‌تان کند.</div>}
          {teacherId && selectedTeacher && <p className="mt-3 text-xs text-elf">مدرس انتخاب‌شده: {selectedTeacher.firstName} {selectedTeacher.lastName}</p>}
        </section>

        <div className="h-px bg-border-default" />
        <section className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="experience" className="mb-2 block text-sm font-semibold">سطح تجربه شما</label>
            <select id="experience" value={experienceLevel} onChange={(event) => setExperienceLevel(event.target.value)} className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm outline-none focus:border-elf">
              <option>بدون تجربه</option><option>مبتدی</option><option>متوسط</option><option>پیشرفته</option><option>قبلاً آموزش دیده‌ام</option>
            </select>
          </div>
          <div>
            <label htmlFor="schedule" className="mb-2 block text-sm font-semibold">زمان‌های مناسب شما</label>
            <input id="schedule" value={preferredSchedule} onChange={(event) => setPreferredSchedule(event.target.value)} maxLength={300} placeholder="مثلاً عصرهای شنبه و دوشنبه" className="w-full rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm outline-none focus:border-elf" />
          </div>
        </section>

        <section>
          <label htmlFor="notes" className="mb-2 block text-sm font-semibold">توضیحات تکمیلی <span className="font-normal text-content-muted">(اختیاری)</span></label>
          <textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} rows={4} placeholder="اگر نکته‌ای درباره هدف آموزشی، سابقه یا شرایط خود دارید بنویسید..." className="w-full resize-y rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-sm leading-7 outline-none focus:border-elf" />
        </section>

        {error && <p role="alert" className="rounded-xl bg-status-danger-bg p-3 text-sm text-status-danger">{error}</p>}
        <div className="rounded-2xl border border-elf/15 bg-elf/5 p-4 text-sm leading-7 text-content-secondary">
          <div className="mb-1 flex items-center gap-2 font-bold text-content-primary"><Music2 size={17} className="text-elf" /> بعد از ارسال چه اتفاقی می‌افتد؟</div>
          درخواست شما در وضعیت «در انتظار بررسی» قرار می‌گیرد. کارشناسان آموزشگاه با شما تماس می‌گیرند و پس از بررسی شرایط، نتیجه را در حساب کاربری‌تان ثبت می‌کنند. ارسال درخواست به‌تنهایی به معنی تأیید ثبت‌نام یا تعیین قطعی زمان کلاس نیست.
        </div>
        <button type="submit" disabled={submitting} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-elf px-5 py-3.5 font-bold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60">
          {submitting ? <><LoaderCircle size={18} className="animate-spin" /> در حال ارسال درخواست...</> : <>ارسال درخواست ثبت‌نام <ArrowRight size={18} /></>}
        </button>
      </form>
    </main>
  );
}
