"use client";

import { useEffect, useState } from "react";
import { Check, Palette, RefreshCw, Save } from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";
import { API_BASE_URL } from "@/lib/config";
import { SITE_PALETTES, applyPalette, type PaletteId } from "@/lib/palettes";

export default function AppearanceSettingsPage() {
  const [selected, setSelected] = useState<PaletteId>("charbagh-classic");
  const [saved, setSaved] = useState<PaletteId>("charbagh-classic");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/Appearance/active`, { cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("دریافت پالت فعال ناموفق بود.");
        return response.json() as Promise<{ paletteId: PaletteId }>;
      })
      .then(data => {
        if (cancelled) return;
        const id = SITE_PALETTES.some(item => item.id === data.paletteId) ? data.paletteId : "charbagh-classic";
        setSelected(id); setSaved(id); applyPalette(id);
      })
      .catch(error => toast.error(error instanceof Error ? error.message : "خطا در دریافت تنظیمات"))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const preview = (id: PaletteId) => {
    setSelected(id);
    applyPalette(id);
  };

  const save = async () => {
    setSaving(true);
    try {
      await apiFetch("/api/Appearance/active", {
        method: "PUT",
        includeBranch: true, // Permission authorization requires the active branch context.
        body: JSON.stringify({ paletteId: selected })
      });
      setSaved(selected);
      window.dispatchEvent(new CustomEvent("charbagh-palette-change", { detail: selected }));
      toast.success("پالت رنگی سراسری با موفقیت ذخیره شد.");
    } catch (error) {
      preview(saved);
      setSelected(saved);
      toast.error(error instanceof Error ? error.message : "ذخیره پالت ناموفق بود.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div dir="rtl" className="mx-auto w-full max-w-5xl space-y-6 px-3 pb-10 pt-5 sm:px-5 lg:px-8">
      <header className="flex items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-elf/10 text-elf"><Palette size={23}/></div>
        <div>
          <h1 className="text-xl font-bold text-content-primary sm:text-2xl">مدیریت پالت رنگی سایت</h1>
          <p className="mt-1 text-sm leading-7 text-content-muted">پالت انتخاب‌شده برای تمام بازدیدکنندگان و کاربران سایت اعمال می‌شود.</p>
        </div>
      </header>

      <section className="rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-content-primary">انتخاب هویت رنگی</h2>
            <p className="mt-1 text-xs text-content-muted">برای مشاهده پیش‌نمایش، یکی از پالت‌ها را انتخاب کنید.</p>
          </div>
          {loading && <RefreshCw className="animate-spin text-elf" size={18}/>}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {SITE_PALETTES.map(palette => (
            <button key={palette.id} type="button" onClick={() => preview(palette.id)} disabled={loading || saving}
              aria-pressed={selected === palette.id}
              className={`min-h-11 rounded-2xl border bg-surface-page p-3 text-right transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:opacity-60 ${selected === palette.id ? "border-elf ring-2 ring-elf/20" : "border-border-default"}`}>
              <div className="mb-3 flex h-24 overflow-hidden rounded-xl">
                {palette.colors.map(color => <span key={color} className="flex-1" style={{ backgroundColor: color }}/>)}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-content-primary">{palette.name}</span>
                {selected === palette.id && <Check size={18} className="text-elf"/>}
              </div>
              <p className="mt-2 min-h-10 text-xs leading-6 text-content-muted">{palette.description}</p>
              <div className="mt-3 flex gap-1.5">
                {palette.colors.slice(0,5).map(color => <span key={color} className="size-5 rounded-full border border-black/10" style={{ backgroundColor: color }}/>)}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border-default pt-5 border-border-default sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-6 text-content-muted">تغییر رنگ در این صفحه ابتدا به‌صورت پیش‌نمایش اعمال می‌شود؛ با ذخیره، برای همه کاربران فعال خواهد شد.</p>
          <button type="button" onClick={save} disabled={loading || saving || selected === saved}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-5 py-2.5 text-sm font-bold text-white transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50">
            <Save size={17}/>{saving ? "در حال ذخیره..." : "ذخیره پالت سراسری"}
          </button>
        </div>
      </section>
    </div>
  );
}
