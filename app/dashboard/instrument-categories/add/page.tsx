"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, FolderPlus, Save } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import { useCurrentPermissions } from "@/lib/useCurrentPermissions";

export default function AddInstrumentCategoryPage() {
  const router = useRouter();
  const { can, loading: permissionsLoading } = useCurrentPermissions();
  const allowed = !permissionsLoading && can("InstrumentCategories", ["Create"]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!allowed || saving) return;
    if (!name.trim()) { setError("نام دسته‌بندی الزامی است."); return; }
    setSaving(true);
    setError(null);
    try {
      await apiFetch("/api/InstrumentCategories", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), description: description.trim() || null }),
      });
      router.replace("/dashboard/instrument-categories");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ثبت دسته‌بندی ناموفق بود.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main dir="rtl" className="mx-auto w-full max-w-3xl space-y-6 px-3 py-6 sm:px-5">
      <header>
        <div className="mb-2 flex items-center gap-2 text-sm text-content-muted"><Link href="/dashboard/instrument-categories" className="hover:text-elf">دسته‌بندی سازها</Link><span>/</span><span className="text-content-primary dark:text-content-primary">افزودن</span></div>
        <div className="flex items-center gap-3"><span className="flex size-12 items-center justify-center rounded-2xl bg-elf/10 text-elf"><FolderPlus size={24}/></span><div><h1 className="text-2xl font-bold text-content-primary dark:text-content-primary">افزودن دسته‌بندی ساز</h1><p className="mt-1 text-sm text-content-muted">اطلاعات دسته‌بندی جدید را وارد کنید.</p></div></div>
      </header>
      {!allowed ? <section className="rounded-2xl border border-border-default bg-surface-raised p-6 text-sm text-content-muted dark:bg-surface-page">{permissionsLoading ? "در حال بررسی مجوزها..." : "شما مجوز افزودن دسته‌بندی را ندارید."}</section> : (
        <form onSubmit={(event) => void submit(event)} className="space-y-5 rounded-2xl border border-border-default bg-surface-raised p-5 shadow-sm dark:bg-surface-page sm:p-6">
          {error && <div role="alert" className="rounded-xl bg-status-danger/10 p-3 text-sm text-status-danger">{error}</div>}
          <label className="block text-sm font-medium text-content-secondary dark:text-content-primary">نام دسته‌بندی<input autoFocus required value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border-default bg-white px-3 text-sm text-content-primary outline-none focus:border-elf focus:ring-4 focus:ring-elf/10 dark:bg-surface-page"/></label>
          <label className="block text-sm font-medium text-content-secondary dark:text-content-primary">توضیحات<textarea rows={4} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-2 w-full resize-y rounded-xl border border-border-default bg-white p-3 text-sm text-content-primary outline-none focus:border-elf focus:ring-4 focus:ring-elf/10 dark:bg-surface-page"/></label>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Link href="/dashboard/instrument-categories" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default px-4 text-sm text-content-secondary dark:text-content-primary"><ArrowRight size={16}/>انصراف</Link><button type="submit" disabled={saving || !allowed} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-5 text-sm font-semibold text-white disabled:opacity-50"><Save size={16}/>{saving ? "در حال ثبت..." : "ثبت دسته‌بندی"}</button></div>
        </form>
      )}
    </main>
  );
}
