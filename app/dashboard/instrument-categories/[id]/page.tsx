"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Swal from "sweetalert2";
import { AlertCircle, ArrowRight, CheckCircle2, Edit3, FolderTree, Music2, Power, RefreshCw, Save, X } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { useCurrentPermissions } from "@/lib/useCurrentPermissions";

type InstrumentCategory = {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
};

type CategoryInstrument = {
  id: string;
  name: string;
  englishName?: string | null;
  instrumentCategoryId: string;
};

function readArray(value: unknown): CategoryInstrument[] {
  if (Array.isArray(value)) return value as CategoryInstrument[];
  if (!value || typeof value !== "object") return [];
  const row = value as { data?: unknown; items?: unknown; $values?: unknown };
  for (const candidate of [row.data, row.items, row.$values]) {
    if (Array.isArray(candidate)) return candidate as CategoryInstrument[];
    if (candidate && typeof candidate === "object" && "$values" in candidate) {
      const values = (candidate as { $values?: unknown }).$values;
      if (Array.isArray(values)) return values as CategoryInstrument[];
    }
  }
  return [];
}

function unwrap(value: unknown): InstrumentCategory | null {
  if (!value || typeof value !== "object") return null;
  const row = value as { data?: unknown; item?: unknown };
  const candidate = row.data && typeof row.data === "object" ? row.data : row.item && typeof row.item === "object" ? row.item : value;
  const item = candidate as Record<string, unknown>;
  if (item.$values && Array.isArray(item.$values)) return null;
  if (item.id === undefined || item.name === undefined) return null;
  return { id: String(item.id), name: String(item.name), description: item.description == null ? "" : String(item.description), isActive: Boolean(item.isActive) };
}

export default function InstrumentCategoryDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [category, setCategory] = useState<InstrumentCategory | null>(null);
  const [instruments, setInstruments] = useState<CategoryInstrument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);
  const { can, loading: permissionsLoading } = useCurrentPermissions();
  const canEdit = !permissionsLoading && can("InstrumentCategories", ["Update"]);
  const canChangeStatus = !permissionsLoading && can("InstrumentCategories", ["Manage"]);

  const load = useCallback(async () => {
    if (!id) { setError("شناسه دسته‌بندی معتبر نیست."); setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const result = await apiFetch<unknown>(`/api/InstrumentCategories/${id}`);
      const parsed = unwrap(result);
      if (!parsed) throw new Error("اطلاعات دسته‌بندی در پاسخ سرور معتبر نیست.");
      setCategory(parsed);
      const instrumentResult = await apiFetch<unknown>("/api/Instruments").catch(() => []);
      setInstruments(readArray(instrumentResult).filter(item => String(item.instrumentCategoryId ?? "").toLowerCase() === id.toLowerCase()));
      setName(parsed.name);
      setDescription(parsed.description ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت اطلاعات دسته‌بندی ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void load(); }, [load, retry]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!category || !canEdit || saving) return;
    if (!name.trim()) { setError("نام دسته‌بندی الزامی است."); return; }
    setSaving(true);
    setError(null);
    try {
      await apiFetch(`/api/InstrumentCategories/${category.id}`, {
        method: "PUT",
        body: JSON.stringify({ id: category.id, name: name.trim(), description: description.trim() || null }),
      });
      setEditing(false);
      await load();
      await Swal.fire({ title: "ذخیره شد", text: "اطلاعات دسته‌بندی به‌روزرسانی شد.", icon: "success", confirmButtonText: "متوجه شدم" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "ذخیره تغییرات ناموفق بود.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async () => {
    if (!category || !canChangeStatus || changingStatus) return;
    const action = category.isActive ? "deactivate" : "activate";
    const result = await Swal.fire({
      title: category.isActive ? "غیرفعال‌سازی دسته‌بندی" : "فعال‌سازی دسته‌بندی",
      text: `آیا از ${category.isActive ? "غیرفعال" : "فعال"} کردن «${category.name}» مطمئن هستید؟`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "بله، ادامه بده",
      cancelButtonText: "انصراف",
      reverseButtons: true,
    });
    if (!result.isConfirmed) return;
    setChangingStatus(true);
    try {
      await apiFetch(`/api/InstrumentCategories/${category.id}/${action}`, { method: "PATCH" });
      await load();
      await Swal.fire({ title: "انجام شد", text: "وضعیت دسته‌بندی تغییر کرد.", icon: "success", confirmButtonText: "متوجه شدم" });
    } catch (err) {
      await Swal.fire({ title: "عملیات ناموفق بود", text: err instanceof Error ? err.message : "تغییر وضعیت ناموفق بود.", icon: "error" });
    } finally {
      setChangingStatus(false);
    }
  };

  if (loading) return <main dir="rtl" className="mx-auto max-w-5xl space-y-4 px-4 py-10"><div className="h-8 w-56 animate-pulse rounded-lg bg-surface-muted"/><div className="h-52 animate-pulse rounded-2xl bg-surface-muted"/></main>;

  if (error && !category) return (
    <main dir="rtl" className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-border-default bg-surface-raised p-8 text-center shadow-sm dark:bg-surface-page">
        <AlertCircle size={30} className="mx-auto text-status-danger"/>
        <h1 className="mt-3 font-semibold text-content-primary dark:text-content-primary">دریافت جزئیات دسته‌بندی ناموفق بود</h1>
        <p className="mt-2 text-sm text-content-muted">{error}</p>
        <div className="mt-5 flex justify-center gap-2"><button type="button" onClick={() => setRetry((value) => value + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-elf px-4 text-sm text-white"><RefreshCw size={15}/>تلاش دوباره</button><Link href="/dashboard/instrument-categories" className="inline-flex min-h-11 items-center rounded-xl border border-border-default px-4 text-sm dark:border-border-default">بازگشت</Link></div>
      </div>
    </main>
  );

  if (!category) return null;

  return (
    <main dir="rtl" className="mx-auto w-full max-w-5xl space-y-6 px-3 py-6 sm:px-5 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-content-muted"><Link href="/dashboard/instrument-categories" className="hover:text-elf">دسته‌بندی سازها</Link><span>/</span><span className="text-content-primary dark:text-content-primary">جزئیات دسته‌بندی</span></div>
          <h1 className="text-2xl font-bold text-content-primary dark:text-content-primary sm:text-3xl">مشاهده دسته‌بندی ساز</h1>
          <p className="mt-1 text-sm text-content-muted">اطلاعات دسته‌بندی و عملیات مجاز برای حساب کاربری شما</p>
        </div>
        <Link href="/dashboard/instrument-categories" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default px-4 py-2 text-sm font-medium text-content-secondary transition hover:bg-surface-subtle dark:text-content-primary"><ArrowRight size={16}/>بازگشت به فهرست</Link>
      </header>

      {error && <div role="alert" className="flex items-center gap-2 rounded-xl bg-status-danger/10 p-3 text-sm text-status-danger"><AlertCircle size={17}/>{error}</div>}

      <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:bg-surface-page">
        <div className="flex flex-col gap-4 border-b border-border-default bg-surface-subtle/70 p-5 dark:bg-surface-raised sm:flex-row sm:items-center">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-elf/10 text-elf"><FolderTree size={27}/></span>
          <div className="min-w-0 flex-1 text-center sm:text-right">
            <h2 className="text-xl font-bold text-content-primary dark:text-content-primary">{category.name}</h2>
            <p className="mt-1 text-sm text-content-muted">دسته‌بندی سازها</p>
          </div>
          <span className={`inline-flex items-center justify-center gap-2 self-center rounded-full px-3 py-1.5 text-xs font-semibold sm:self-auto ${category.isActive ? "bg-status-success-bg text-status-success" : "bg-surface-muted text-content-secondary dark:bg-surface-page"}`}><span className={`size-1.5 rounded-full ${category.isActive ? "bg-status-success" : "bg-content-muted"}`}/>{category.isActive ? "فعال" : "غیرفعال"}</span>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="rounded-xl border border-border-default bg-surface-subtle p-4 dark:bg-surface-page">
            <p className="mb-2 text-xs font-medium text-content-muted">نام دسته‌بندی</p><p className="font-semibold text-content-primary dark:text-content-primary">{category.name}</p>
          </div>
          <div className="rounded-xl border border-border-default bg-surface-subtle p-4 dark:bg-surface-page">
            <p className="mb-2 text-xs font-medium text-content-muted">وضعیت</p><p className="font-semibold text-content-primary dark:text-content-primary">{category.isActive ? "فعال" : "غیرفعال"}</p>
          </div>
          <div className="rounded-xl border border-border-default bg-surface-subtle p-4 dark:bg-surface-page sm:col-span-2">
            <p className="mb-2 text-xs font-medium text-content-muted">توضیحات</p><p className="whitespace-pre-wrap text-sm leading-7 text-content-secondary dark:text-content-primary">{category.description?.trim() || "توضیحاتی برای این دسته‌بندی ثبت نشده است."}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border-default p-5 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!canEdit || permissionsLoading || saving || changingStatus} title={canEdit ? "ویرایش اطلاعات دسته‌بندی" : "مجوز ویرایش این بخش را ندارید"} onClick={() => setEditing(true)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-4 py-2 text-sm font-semibold text-white transition hover:bg-elf/90 disabled:cursor-not-allowed disabled:opacity-40"><Edit3 size={16}/>ویرایش دسته‌بندی</button>
            <button type="button" disabled={!canChangeStatus || permissionsLoading || changingStatus || saving} title={canChangeStatus ? "تغییر وضعیت دسته‌بندی" : "مجوز تغییر وضعیت این بخش را ندارید"} onClick={() => void toggleStatus()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default px-4 py-2 text-sm font-semibold text-content-secondary transition hover:border-elf/40 hover:bg-elf/5 disabled:cursor-not-allowed disabled:opacity-40 dark:text-content-primary"><Power size={16}/>{changingStatus ? "در حال تغییر..." : category.isActive ? "غیرفعال‌سازی" : "فعال‌سازی"}</button>
          </div>
          <p className="text-xs leading-6 text-content-muted sm:mr-auto">دکمه‌های عملیات بر اساس مجوزهای نقش فعال شما کنترل می‌شوند.</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:bg-surface-page">
        <div className="flex flex-col gap-2 border-b border-border-default p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-content-primary dark:text-content-primary">سازهای این دسته‌بندی</h2>
            <p className="mt-1 text-sm text-content-muted">فهرست سازهای مرتبط با این دسته‌بندی</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-elf/10 px-3 py-1.5 text-sm font-bold text-elf">
            <Music2 size={16}/>{instruments.length.toLocaleString("fa-IR")} ساز
          </span>
        </div>
        {instruments.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-content-muted">هنوز سازی در این دسته‌بندی ثبت نشده است.</p>
        ) : (
          <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {instruments.map(instrument => (
              <Link key={instrument.id} href={`/dashboard/instruments/${instrument.id}/View`} className="group flex min-h-16 items-center gap-3 rounded-xl border border-border-default p-3 transition hover:border-elf/40 hover:bg-elf/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/40 dark:hover:bg-elf/10">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf"><Music2 size={19}/></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-content-primary transition group-hover:text-elf dark:text-content-primary">{instrument.name}</span>
                  <span className="mt-1 block truncate text-xs text-content-muted">{instrument.englishName || "نام انگلیسی ثبت نشده"}</span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-content-muted transition group-hover:-translate-x-1 group-hover:text-elf"/>
              </Link>
            ))}
          </div>
        )}
      </section>

      {editing && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-950/60 p-3 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(false); }}>
        <form onSubmit={(event) => void save(event)} className="w-full max-w-xl rounded-2xl border border-border-default bg-surface-raised p-5 shadow-2xl dark:bg-surface-page sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-bold text-content-primary dark:text-content-primary">ویرایش دسته‌بندی</h2><p className="mt-1 text-sm text-content-muted">اطلاعات موردنظر را اصلاح کنید.</p></div><button type="button" onClick={() => setEditing(false)} aria-label="بستن" className="flex size-10 items-center justify-center rounded-xl text-content-muted hover:bg-surface-muted"><X size={18}/></button></div>
          <label className="block text-sm font-medium text-content-secondary dark:text-content-primary">نام دسته‌بندی<input autoFocus required value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border-default bg-white px-3 text-sm text-content-primary outline-none focus:border-elf focus:ring-4 focus:ring-elf/10 dark:bg-surface-page"/></label>
          <label className="mt-4 block text-sm font-medium text-content-secondary dark:text-content-primary">توضیحات<textarea rows={4} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-2 w-full resize-y rounded-xl border border-border-default bg-white p-3 text-sm text-content-primary outline-none focus:border-elf focus:ring-4 focus:ring-elf/10 dark:bg-surface-page"/></label>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setEditing(false)} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border-default px-4 text-sm text-content-secondary dark:text-content-primary">انصراف</button><button type="submit" disabled={saving || !canEdit} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-5 text-sm font-semibold text-white disabled:opacity-50"><Save size={16}/>{saving ? "در حال ذخیره..." : "ذخیره تغییرات"}</button></div>
        </form>
      </div>}
    </main>
  );
}
