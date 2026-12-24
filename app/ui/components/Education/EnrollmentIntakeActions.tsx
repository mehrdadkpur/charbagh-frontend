"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";

type Classroom = { id: string; name: string; capacity: number };
type Teacher = { id: string; firstName: string; lastName: string; experienceYears?: number | null };
type Nationality = { id: string; code: string; persianCountryName: string; status: number };
type Placement = {
  id: string; startAtUtc: string; endAtUtc: string; status: number; assessedLevel?: number | null;
  assessmentNotes?: string | null; reviewNotes?: string | null; classroomName: string; teacherName: string;
};
type Item = {
  id: string; studentId: string; instrumentId: string; teacherId?: string | null; status: number;
  lessonAssignmentId?: string | null; placementSession?: Placement | null; intakeCompletedAt?: string | null;
  studentBirthDate?: string | null; studentNationalIdentificationNumber?: string | null;
};
type Props = { item: Item; onChanged: () => void };

function minor(birth?: string | null) {
  if (!birth) return false;
  const d = new Date(birth + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return false;
  const p = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const y = Number(p.find(x => x.type === "year")?.value);
  const m = Number(p.find(x => x.type === "month")?.value);
  const day = Number(p.find(x => x.type === "day")?.value);
  let age = y - d.getUTCFullYear();
  if (m - 1 < d.getUTCMonth() || (m - 1 === d.getUTCMonth() && day < d.getUTCDate())) age--;
  return age < 18;
}
function placementStatus(value: number) {
  return ({ 1: "زمان‌بندی‌شده", 2: "در انتظار تأیید نتیجه مدرس", 3: "تأییدشده", 4: "نیازمند اصلاح", 5: "لغوشده", 6: "عدم حضور" } as Record<number, string>)[value] ?? "نامشخص";
}
function asUtc(value: string) { return new Date(/(Z|[+-]\d{2}:\d{2})$/.test(value) ? value : value + "Z"); }

export default function EnrollmentIntakeActions({ item, onChanged }: Props) {
  const [rooms, setRooms] = useState<Classroom[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [nationalities, setNationalities] = useState<Nationality[]>([]);
  const [teacherId, setTeacherId] = useState(item.teacherId ?? "");
  const [studentNationalityId, setStudentNationalityId] = useState("");
  const [guardianNationalityId, setGuardianNationalityId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [duration, setDuration] = useState("30");
  const [room, setRoom] = useState("");
  const [studentId, setStudentId] = useState(item.studentNationalIdentificationNumber?.startsWith("PENDING-") ? "" : item.studentNationalIdentificationNumber ?? "");
  const [address, setAddress] = useState("");
  const [guardianId, setGuardianId] = useState("");
  const [guardianAddress, setGuardianAddress] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const isUnder18 = minor(item.studentBirthDate);
  const placement = item.placementSession ?? null;

  useEffect(() => {
    const tasks: Promise<unknown>[] = [];
    if ((!placement || placement.status === 5 || placement.status === 6) && item.status !== 4 && item.status !== 6) {
      tasks.push(apiFetch<Classroom[]>("/api/TeacherAvailability/classrooms").then(data => { setRooms(data); setRoom(data[0]?.id ?? ""); }));
      tasks.push(apiFetch<Teacher[]>(`/api/Teachers/public/instrument/${item.instrumentId}`, { includeBranch: false }).then(data => {
        setTeachers(data);
        setTeacherId(current => current || item.teacherId || "");
      }));
    }
    if (placement?.status === 3 && !item.intakeCompletedAt) {
      tasks.push(apiFetch<Nationality[]>("/api/Nationalities", { includeBranch: false }).then(data => {
        const active = data.filter(n => n.status === 1);
        setNationalities(active);
        const fallback = active.find(n => n.code === "UNK")?.id ?? active[0]?.id ?? "";
        setStudentNationalityId(current => current || fallback);
        setGuardianNationalityId(current => current || fallback);
      }));
    }
    void Promise.all(tasks).catch(e => toast.error(e instanceof Error ? e.message : "دریافت اطلاعات پایه ناموفق بود."));
  }, [item.id, item.instrumentId, item.status, item.teacherId, item.intakeCompletedAt, placement?.id, placement?.status]);

  async function schedule(e: FormEvent) {
    e.preventDefault();
    if (!date || !room || !teacherId || busy) return;
    setBusy(true);
    try {
      const startAtUtc = new Date(date + "T" + time + ":00+03:30").toISOString();
      await apiFetch("/api/PlacementSessions", {
        method: "POST",
        body: JSON.stringify({ enrollmentRequestId: item.id, teacherId, classroomId: room, startAtUtc, durationMinutes: Number(duration) }),
      });
      toast.success("جلسه تعیین سطح زمان‌بندی شد.");
      onChanged();
    } catch (e) { toast.error(e instanceof Error ? e.message : "زمان‌بندی جلسه تعیین سطح ناموفق بود."); }
    finally { setBusy(false); }
  }

  async function review(approved: boolean) {
    if (!placement || busy) return;
    setBusy(true);
    try {
      await apiFetch(`/api/PlacementSessions/${placement.id}/review`, {
        method: "POST", body: JSON.stringify({ approved, reviewNotes: reviewNotes.trim() || null }),
      });
      toast.success(approved ? "نتیجه تعیین سطح تأیید شد." : "نتیجه برای اصلاح به مدرس بازگردانده شد.");
      onChanged();
    } catch (e) { toast.error(e instanceof Error ? e.message : "ثبت نتیجه ناموفق بود."); }
    finally { setBusy(false); }
  }

  async function cancelPlacement() {
    if (!placement || busy) return;
    setBusy(true);
    try {
      await apiFetch(`/api/PlacementSessions/${placement.id}/cancel`, { method: "POST" });
      toast.success("جلسه قبلی لغو شد؛ اکنون می‌توانید زمان جدید تعیین کنید.");
      onChanged();
    } catch (e) { toast.error(e instanceof Error ? e.message : "لغو جلسه ناموفق بود."); }
    finally { setBusy(false); }
  }

  async function complete(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch("/api/EnrollmentRequests/" + item.id + "/complete-intake", {
        method: "POST",
        body: JSON.stringify({
          studentNationalIdentificationNumber: studentId, studentNationalityId, studentAddress: address,
          guardianNationalIdentificationNumber: isUnder18 ? guardianId : null,
          guardianNationalityId: isUnder18 ? guardianNationalityId : null, guardianAddress: guardianAddress || null,
        }),
      });
      toast.success("پرونده هنرجو تکمیل شد و شماره هنرجویی صادر شد.");
      onChanged();
    } catch (e) { toast.error(e instanceof Error ? e.message : "تکمیل پرونده ناموفق بود."); }
    finally { setBusy(false); }
  }

  if (item.lessonAssignmentId) return <Link href={"/dashboard/lesson-assignments/" + item.lessonAssignmentId} className="mt-4 inline-flex rounded-xl border border-elf/30 px-4 py-2.5 text-sm font-bold text-elf">مشاهده تخصیص آموزشی</Link>;

  if (item.intakeCompletedAt) {
    const params = new URLSearchParams({ enrollmentRequestId: item.id, studentId: item.studentId, instrumentId: item.instrumentId });
    return <div className="mt-4 rounded-xl border border-elf/20 bg-elf/5 p-4"><p className="text-sm font-semibold text-elf">پرونده هنرجو تکمیل شده است.</p><Link href={"/dashboard/lesson-assignments?" + params.toString()} className="mt-3 inline-flex rounded-xl bg-elf px-4 py-2.5 text-sm font-bold text-white">ایجاد تخصیص آموزشی</Link></div>;
  }

  if (placement && placement.status === 3) return (
    <section className="mt-5 rounded-xl border border-elf/20 bg-elf/5 p-4">
      <h3 className="font-bold text-elf">تعیین سطح تأیید شده است</h3>
      <p className="mt-2 text-sm text-content-secondary">سطح: {placement.assessedLevel ? ({1:"مبتدی",2:"متوسط",3:"پیشرفته",4:"حرفه‌ای"} as Record<number,string>)[placement.assessedLevel] : "ثبت نشده"} · مدرس: {placement.teacherName}</p>
      <form onSubmit={complete} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">کد ملی هنرجو<input required maxLength={30} value={studentId} onChange={e=>setStudentId(e.target.value)} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"/></label>
        <label className="text-sm font-semibold">ملیت هنرجو<select required value={studentNationalityId} onChange={e=>setStudentNationalityId(e.target.value)} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"><option value="">انتخاب ملیت</option>{nationalities.map(n=><option key={n.id} value={n.id}>{n.persianCountryName}</option>)}</select></label>
        <label className="text-sm font-semibold sm:col-span-2">نشانی کامل هنرجو<input required maxLength={500} value={address} onChange={e=>setAddress(e.target.value)} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"/></label>
        {isUnder18 && <><label className="text-sm font-semibold">کد ملی والد تأییدشده<input required maxLength={30} value={guardianId} onChange={e=>setGuardianId(e.target.value)} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"/></label><label className="text-sm font-semibold">ملیت والد<select required value={guardianNationalityId} onChange={e=>setGuardianNationalityId(e.target.value)} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"><option value="">انتخاب ملیت</option>{nationalities.map(n=><option key={n.id} value={n.id}>{n.persianCountryName}</option>)}</select></label><label className="text-sm font-semibold sm:col-span-2">نشانی والد (اختیاری)<input maxLength={500} value={guardianAddress} onChange={e=>setGuardianAddress(e.target.value)} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"/></label></>}
        <div className="sm:col-span-2"><button disabled={busy || !nationalities.length} className="rounded-xl bg-elf px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "در حال ثبت..." : "تکمیل پرونده و صدور شماره هنرجویی"}</button></div>
      </form>
    </section>
  );

  if (placement && placement.status === 2) return (
    <section className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
      <h3 className="font-bold">نتیجه تعیین سطح در انتظار بررسی شما</h3>
      <p className="mt-2 text-sm text-content-secondary">مدرس: {placement.teacherName} · سطح پیشنهادی: {placement.assessedLevel ? ({1:"مبتدی",2:"متوسط",3:"پیشرفته",4:"حرفه‌ای"} as Record<number,string>)[placement.assessedLevel] : "ثبت نشده"}</p>
      {placement.assessmentNotes && <p className="mt-2 text-sm leading-7">{placement.assessmentNotes}</p>}
      <textarea rows={2} value={reviewNotes} onChange={e=>setReviewNotes(e.target.value)} maxLength={1000} placeholder="توضیح برای مدرس (اختیاری)" className="mt-3 w-full rounded-xl border border-border-default bg-surface-page p-3 text-sm"/>
      <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={()=>void review(true)} className="rounded-xl bg-elf px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">تأیید نتیجه و ادامه پذیرش</button><button type="button" disabled={busy} onClick={()=>void review(false)} className="rounded-xl border border-amber-500/30 px-4 py-2.5 text-sm font-bold text-amber-700 disabled:opacity-50">بازگشت برای اصلاح</button></div>
    </section>
  );

  if (placement && placement.status === 1) return (
    <section className="mt-5 rounded-xl border border-border-default p-4">
      <h3 className="font-bold">جلسه تعیین سطح زمان‌بندی شده</h3>
      <p className="mt-2 text-sm text-content-secondary">{new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",dateStyle:"full",timeStyle:"short"}).format(asUtc(placement.startAtUtc))} · {placement.classroomName}</p>
      <p className="mt-1 text-xs text-content-muted">مدرس: {placement.teacherName} · وضعیت: {placementStatus(placement.status)}</p>
    </section>
  );

  if (placement && placement.status === 4) return (
    <section className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
      <h3 className="font-bold">نتیجه تعیین سطح نیازمند اصلاح است</h3>
      <p className="mt-2 text-sm text-content-secondary">{placement.reviewNotes || "مدرس باید ارزیابی را اصلاح کند."}</p>
      <button type="button" disabled={busy} onClick={()=>void cancelPlacement()} className="mt-3 rounded-xl border border-border-default px-4 py-2 text-sm font-semibold">لغو نوبت قبلی و زمان‌بندی مجدد</button>
    </section>
  );

  if (item.status === 4 || item.status === 6) return null;

  return (
    <section className="mt-5 rounded-xl border border-elf/20 bg-elf/5 p-4">
      <h3 className="font-bold">زمان‌بندی جلسه تعیین سطح رایگان</h3>
      <p className="mt-1 text-xs leading-6 text-content-secondary">مدرس، اتاق و زمان را مسئول آموزش تعیین می‌کند. جلسه تعیین سطح رایگان است و فاکتور شهریه ایجاد نمی‌کند.</p>
      <form onSubmit={schedule} className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold sm:col-span-2">مدرس<select required value={teacherId} onChange={e=>setTeacherId(e.target.value)} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"><option value="">انتخاب مدرس</option>{teachers.map(t=><option key={t.id} value={t.id}>{t.firstName} {t.lastName}{t.experienceYears != null ? " · " + t.experienceYears.toLocaleString("fa-IR") + " سال تجربه" : ""}</option>)}</select></label>
        <label className="text-sm font-semibold">تاریخ شمسی<div className="mt-2"><ShamsiDatePicker initialDate={date||null} onChange={setDate}/></div></label>
        <label className="text-sm font-semibold">اتاق<select required value={room} onChange={e=>setRoom(e.target.value)} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"><option value="">انتخاب اتاق</option>{rooms.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        <label className="text-sm font-semibold">ساعت<input type="time" required value={time} onChange={e=>setTime(e.target.value)} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"/></label>
        <label className="text-sm font-semibold">مدت جلسه<select value={duration} onChange={e=>setDuration(e.target.value)} className="mt-2 w-full rounded-xl border border-border-default bg-surface-page p-3 font-normal"><option value="15">۱۵ دقیقه</option><option value="30">۳۰ دقیقه</option><option value="45">۴۵ دقیقه</option><option value="60">۶۰ دقیقه</option><option value="90">۹۰ دقیقه</option></select></label>
        <div className="sm:col-span-2"><button disabled={busy||!date||!room||!teacherId} className="rounded-xl bg-elf px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy?"در حال ثبت...":"ثبت زمان جلسه تعیین سطح"}</button></div>
      </form>
    </section>
  );
}
