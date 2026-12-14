"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ShamsiDateOnly, ShamsiDateTime } from "@/lib/shamsiDate";
import Link from "next/link";
import { AlertCircle, ArrowRight, Edit3, Power, RefreshCw, Save, X } from "lucide-react";
import Swal from "sweetalert2";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateOnly, ShamsiDateTime } from "@/lib/shamsiDate";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";
import ShamsiDateTimePicker from "@/app/ui/components/ShamsiDateTimePicker";
import { useCurrentPermissions } from "@/lib/useCurrentPermissions";
import type { EducationResourceConfig, EducationField } from "./EducationResourceManager";
import InstrumentPeople from "./InstrumentPeople";
import EducationRelatedRecords from "./EducationRelatedRecords";
import LessonAssignmentBilling from "./LessonAssignmentBilling";

type Row = Record<string, unknown>;
type Option = { value: string | number; label: string };

function record(value: unknown): Row {
  return value && typeof value === "object" ? value as Row : {};
}

function unwrap(value: unknown): Row | null {
  const root = record(value);
  const candidate = record(root.data ?? root.item ?? value);
  return candidate.id === undefined ? null : candidate;
}

function rows(value: unknown): Row[] {
  if (Array.isArray(value)) return value.map(record);
  const root = record(value);
  if (Array.isArray(root.$values)) return root.$values.map(record);
  if (Array.isArray(root.items)) return root.items.map(record);
  if (Array.isArray(root.data)) return root.data.map(record);
  return [];
}

function fieldLabel(config: EducationResourceConfig, key: string) {
  return config.fields.find(field => field.name.toLowerCase() === key.toLowerCase())?.label
    ?? config.columns.find(column => column.key.toLowerCase() === key.toLowerCase())?.label
    ?? key;
}

function displayValue(value: unknown, field: EducationField | undefined, options: Record<string, Option[]>) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (field?.type === "select") {
    const found = [...(field.options ?? []), ...(options[field.name] ?? [])]
      .find(option => String(option.value) === String(value));
    if (found) return found.label;
  }
  if (field?.type === "date" && typeof value === "string") {
    const formatted = ShamsiDateOnly(value);
    if (formatted !== "—") return formatted;
  }
  if (field?.type === "datetime-local" && typeof value === "string") {
    const formatted = ShamsiDateTime(value);
    if (formatted !== "—") return formatted;
  }
  if (typeof value === "object") return "—";
  return String(value);
}

function inputValue(field: EducationField, value: unknown) {
  if (value === null || value === undefined) return "";
  const raw = String(value);
  if (field.type === "date") return raw.slice(0, 10);
  if (field.type === "datetime-local") return raw.replace("Z", "").slice(0, 16);
  if (field.type === "time") return raw.slice(0, 5);
  return raw;
}

export default function EducationResourceDetails({ config, id }: { config: EducationResourceConfig; id: string }) {
  const moduleName = config.endpoint.split("/").filter(Boolean).pop() ?? "";
  const { can, loading: permissionsLoading } = useCurrentPermissions();
  const canEdit = !permissionsLoading && can(moduleName, ["Update"]) && !config.readOnly && !config.createOnly;
  const canManage = !permissionsLoading && (can(moduleName, ["Manage"]) || (moduleName === "Transactions" && can(moduleName, ["Update"])));
  const [item, setItem] = useState<Row | null>(null);
  const [options, setOptions] = useState<Record<string, Option[]>>({});
  const [dateValues, setDateValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [editing, setEditing] = useState(false);
  const [formValues, setFormValues] = useState<Row>({});
  const [saving, setSaving] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFetch<unknown>(`${config.endpoint}/${id}`);
      const parsed = unwrap(result);
      if (!parsed) throw new Error("اطلاعات این مورد در پاسخ سرور پیدا نشد.");
      setItem(parsed);
      setFormValues(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت جزئیات ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, id]);

  useEffect(() => { void load(); }, [load, retry]);

  useEffect(() => {
    let cancelled = false;
    async function loadOptions() {
      const next: Record<string, Option[]> = {};
      await Promise.all(config.fields.map(async field => {
        if (!field.optionsEndpoint) return;
        try {
          const values = rows(await apiFetch<unknown>(field.optionsEndpoint));
          next[field.name] = values.map(value => ({
            value: (value[field.optionValue ?? "id"] ?? "") as string | number,
            label: Array.isArray(field.optionLabel)
              ? field.optionLabel.map(key => String(value[key] ?? "")).filter(Boolean).join(" ")
              : String(value[field.optionLabel ?? "name"] ?? value.title ?? ""),
          }));
        } catch { next[field.name] = []; }
      }));
      if (!cancelled) setOptions(next);
    }
    void loadOptions();
    return () => { cancelled = true; };
  }, [config.fields]);

  const visibleFields = useMemo(
    () => config.fields.filter(field => field.visibleOnUpdate !== false),
    [config.fields],
  );

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!item || !canEdit || saving) return;
    const form = new FormData(event.currentTarget);
    const payload: Row = {};
    for (const field of config.fields) {
      if (field.visibleOnUpdate === false || field.editableOnUpdate === false) continue;
      const raw = field.type === "date" || field.type === "datetime-local"
        ? (Object.prototype.hasOwnProperty.call(dateValues, field.name) ? dateValues[field.name] : item[field.name] ?? null)
        : form.get(field.name);
      if (field.required && (raw === null || String(raw).trim() === "")) {
        setError(`تکمیل فیلد «${field.label}» الزامی است.`);
        return;
      }
      if (raw === null) continue;
      if (field.type === "number") payload[field.name] = String(raw).trim() === "" ? null : Number(raw);
      else if (field.type === "select") {
        const value = String(raw).trim();
        const option = [...(field.options ?? []), ...(options[field.name] ?? [])].find(x => String(x.value) === value);
        payload[field.name] = value === "" ? null : option?.value ?? value;
      } else payload[field.name] = String(raw).trim() || null;
    }
    if (config.endpoint === "/api/LessonAssignments") {
      if (Number(payload.paymentPlan) === 4) {
        const packageCount = Number(payload.packageSessionCount);
        if (!Number.isInteger(packageCount) || packageCount <= 0) {
          setError("برای طرح پرداخت بسته‌ای، تعداد جلسات هر بسته باید عددی بزرگ‌تر از صفر باشد.");
          return;
        }
      } else {
        payload.packageSessionCount = null;
      }
    }
    setSaving(true);
    setError(null);
    try {
      await apiFetch(`${config.endpoint}/${id}`, { method: "PUT", body: JSON.stringify({ id: item.id, ...payload }) });
      setEditing(false);
      await load();
      await Swal.fire({ title: "ذخیره شد", text: "اطلاعات با موفقیت به‌روزرسانی شد.", icon: "success", confirmButtonText: "متوجه شدم" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "ذخیره تغییرات ناموفق بود.");
    } finally { setSaving(false); }
  };

  const runAction = async (action: NonNullable<EducationResourceConfig["actions"]>[number]) => {
    if (!item || !canManage || busyAction) return;
    let query = "";
    let body: string | undefined;
    if (action.queryParam) {
      const value = window.prompt(`مقدار ${action.label} را وارد کنید:`);
      if (value === null || value.trim() === "") return;
      query = `?${action.queryParam}=${encodeURIComponent(value.trim())}`;
    }
    if (action.bodyPrompt) {
      const value = window.prompt(`توضیحات ${action.label} را وارد کنید:`);
      if (value === null) return;
      body = JSON.stringify(value);
    }
    const confirmation = await Swal.fire({
      title: action.label,
      text: `آیا از اجرای «${action.label}» برای این مورد مطمئن هستید؟`,
      icon: "warning", showCancelButton: true, confirmButtonText: "بله، ادامه بده", cancelButtonText: "انصراف", reverseButtons: true,
    });
    if (!confirmation.isConfirmed) return;
    setBusyAction(true);
    try {
      await apiFetch(`${config.endpoint}/${id}/${action.path}${query}`, { method: action.method ?? "PATCH", ...(body !== undefined ? { body } : {}) });
      await load();
      await Swal.fire({ title: "انجام شد", text: "عملیات با موفقیت انجام شد.", icon: "success" });
    } catch (err) {
      await Swal.fire({ title: "عملیات ناموفق بود", text: err instanceof Error ? err.message : "اجرای عملیات ناموفق بود.", icon: "error" });
    } finally { setBusyAction(false); }
  };

  const toggleStatus = async () => {
    if (!item || !config.statusField || !canManage || busyAction) return;
    const active = Boolean(item[config.statusField]);
    const path = active ? config.deactivatePath : config.activatePath;
    if (!path) return;
    const confirmation = await Swal.fire({
      title: active ? "غیرفعال‌سازی" : "فعال‌سازی",
      text: `آیا از ${active ? "غیرفعال" : "فعال"} کردن این مورد مطمئن هستید؟`,
      icon: "warning", showCancelButton: true, confirmButtonText: "بله، ادامه بده", cancelButtonText: "انصراف", reverseButtons: true,
    });
    if (!confirmation.isConfirmed) return;
    setBusyAction(true);
    try {
      await apiFetch(`${config.endpoint}/${id}/${path}`, { method: "PATCH" });
      await load();
    } catch (err) {
      await Swal.fire({ title: "عملیات ناموفق بود", text: err instanceof Error ? err.message : "تغییر وضعیت ناموفق بود.", icon: "error" });
    } finally { setBusyAction(false); }
  };

  if (loading) return <main dir="rtl" className="mx-auto max-w-5xl space-y-4 px-4 py-8"><div className="h-8 w-64 animate-pulse rounded-lg bg-surface-muted"/><div className="h-56 animate-pulse rounded-2xl bg-surface-muted"/></main>;
  const listPath = config.listPath ?? `/dashboard/${config.endpoint.split("/").pop()?.replace(/[A-Z]/g, (letter, index) => index ? `-${letter.toLowerCase()}` : letter.toLowerCase())}`;

  if (!item) return <main dir="rtl" className="flex min-h-[55vh] items-center justify-center px-4"><div className="w-full max-w-md rounded-2xl border border-border-default bg-surface-raised p-8 text-center dark:bg-surface-page"><AlertCircle size={30} className="mx-auto text-status-danger"/><h1 className="mt-3 font-semibold text-content-primary dark:text-content-primary">دریافت جزئیات ناموفق بود</h1><p className="mt-2 text-sm text-content-muted">{error ?? "مورد موردنظر پیدا نشد."}</p><div className="mt-5 flex justify-center gap-2"><button type="button" onClick={() => setRetry(value => value + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-elf px-4 text-sm text-white"><RefreshCw size={15}/>تلاش دوباره</button><Link href={listPath} className="inline-flex min-h-11 items-center rounded-xl border border-border-default px-4 text-sm">بازگشت</Link></div></div></main>;

  const titleField = config.columns[0]?.key;
  const title = titleField ? String(item[titleField] ?? config.singular) : config.singular;
  const statusValue = config.statusField ? Boolean(item[config.statusField]) : null;

  return (
    <main dir="rtl" className="mx-auto w-full max-w-5xl space-y-6 px-3 py-6 sm:px-5 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><div className="mb-2 flex items-center gap-2 text-sm text-content-muted"><Link href={listPath} className="hover:text-elf">{config.title}</Link><span>/</span><span className="text-content-primary dark:text-content-primary">جزئیات</span></div><h1 className="text-2xl font-bold text-content-primary dark:text-content-primary sm:text-3xl">مشاهده {config.singular}</h1><p className="mt-1 text-sm text-content-muted">اطلاعات کامل و عملیات مجاز برای این مورد</p></div>
        <Link href={listPath} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-default px-4 text-sm text-content-secondary dark:text-content-primary"><ArrowRight size={16}/>بازگشت به فهرست</Link>
      </header>

      {error && <div role="alert" className="flex items-center gap-2 rounded-xl bg-status-danger/10 p-3 text-sm text-status-danger"><AlertCircle size={17}/>{error}</div>}

      <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:bg-surface-page">
        <div className="flex flex-col gap-3 border-b border-border-default bg-surface-subtle/70 p-5 dark:bg-surface-raised sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1"><h2 className="text-xl font-bold text-content-primary dark:text-content-primary">{title}</h2><p className="mt-1 text-sm text-content-muted">{config.singular}</p></div>
          {statusValue !== null && <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusValue ? "bg-status-success-bg text-status-success" : "bg-surface-muted text-content-secondary"}`}>{statusValue ? "فعال" : "غیرفعال"}</span>}
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-2">
          {config.columns.map(column => {
            const field = config.fields.find(value => value.name.toLowerCase() === column.key.toLowerCase());
            return <div key={column.key} className="min-w-0 rounded-xl border border-border-default bg-surface-subtle p-4 dark:bg-surface-page">
              <p className="mb-2 text-xs font-medium text-content-muted">{column.label}</p>
              <p className="break-words text-sm font-medium leading-7 text-content-primary dark:text-content-primary">{displayValue(item[column.key], field, options)}</p>
            </div>;
          })}
          {config.fields.filter(field => !config.columns.some(column => column.key.toLowerCase() === field.name.toLowerCase())).map(field => <div key={field.name} className="min-w-0 rounded-xl border border-border-default bg-surface-subtle p-4 dark:bg-surface-page"><p className="mb-2 text-xs font-medium text-content-muted">{field.label}</p><p className="whitespace-pre-wrap break-words text-sm leading-7 text-content-primary dark:text-content-primary">{displayValue(item[field.name], field, options)}</p></div>)}
        </div>
        <div className="flex flex-col gap-3 border-t border-border-default p-5">
          <div className="flex flex-wrap gap-2">
            {!config.readOnly && !config.createOnly && <button type="button" disabled={!canEdit || permissionsLoading || busyAction || saving} title={canEdit ? "ویرایش اطلاعات" : "مجوز ویرایش این بخش را ندارید"} onClick={() => { setFormValues(item); setEditing(true); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-elf px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"><Edit3 size={16}/>ویرایش</button>}
            {config.statusField && <button type="button" disabled={!canManage || permissionsLoading || busyAction || saving} title={canManage ? "تغییر وضعیت" : "مجوز تغییر وضعیت این بخش را ندارید"} onClick={() => void toggleStatus()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-default px-4 text-sm font-semibold text-content-secondary hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 dark:text-content-primary"><Power size={16}/>{statusValue ? "غیرفعال‌سازی" : "فعال‌سازی"}</button>}
            {config.actions?.map(action => <button key={action.path} type="button" disabled={!canManage || permissionsLoading || busyAction || saving} title={canManage ? action.label : "مجوز مدیریت این بخش را ندارید"} onClick={() => void runAction(action)} className="inline-flex min-h-11 items-center rounded-xl border border-border-default px-4 text-sm text-content-secondary hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 dark:text-content-primary">{action.label}</button>)}
          </div>
          <p className="text-xs leading-6 text-content-muted">دسترسی ویرایش و عملیات مدیریتی بر اساس مجوزهای نقش فعال شما کنترل می‌شود.</p>
        </div>
      </section>

      {config.endpoint === "/api/Instruments" && <InstrumentPeople instrumentId={id} />}

      {config.endpoint === "/api/LessonAssignments" && can("Invoices", ["View"]) && can("Invoices", ["Create"]) && (
        <LessonAssignmentBilling
          id={id}
          paymentPlan={Number(item.paymentPlan ?? 0)}
          sessionFee={Number(item.sessionFee ?? 0)}
          packageSessionCount={item.packageSessionCount == null ? null : Number(item.packageSessionCount)}
          onCreated={() => void load()}
        />
      )}

      <EducationRelatedRecords resource={moduleName} item={item} />

      {editing && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-950/60 p-3 backdrop-blur-sm" onMouseDown={event => { if (event.target === event.currentTarget) setEditing(false); }}>
        <form onSubmit={event => void save(event)} className="w-full max-w-2xl space-y-4 rounded-2xl border border-border-default bg-surface-raised p-5 shadow-2xl dark:bg-surface-page sm:p-6">
          <div className="mb-2 flex items-center justify-between"><div><h2 className="text-lg font-bold text-content-primary dark:text-content-primary">ویرایش {config.singular}</h2><p className="mt-1 text-sm text-content-muted">فیلدهای قابل ویرایش را اصلاح کنید.</p></div><button type="button" onClick={() => setEditing(false)} aria-label="بستن" className="flex size-10 items-center justify-center rounded-xl text-content-muted hover:bg-surface-muted"><X size={18}/></button></div>
          {visibleFields.map(field => {
            if (field.editableOnUpdate === false) return null;
            const value = formValues[field.name];
            const common = { name: field.name, required: field.required ?? false, defaultValue: inputValue(field, value), className: "mt-2 min-h-11 w-full rounded-xl border border-border-default bg-white px-3 py-2 text-sm text-content-primary outline-none focus:border-elf focus:ring-4 focus:ring-elf/10 dark:bg-surface-page" };
            return <label key={field.name} className="block text-sm font-medium text-content-secondary dark:text-content-primary">{field.label}{field.required ? " *" : ""}{field.type === "textarea" ? <textarea {...common} rows={3}/> : field.type === "select" ? <select {...common}><option value="">انتخاب کنید</option>{[...(field.options ?? []), ...(options[field.name] ?? [])].map(option => <option key={String(option.value)} value={option.value}>{option.label}</option>)}</select> : field.type === "date" ? <ShamsiDatePicker initialDate={Object.prototype.hasOwnProperty.call(dateValues, field.name) ? dateValues[field.name] || null : inputValue(field, item[field.name]) || null} onChange={value => setDateValues(current => ({ ...current, [field.name]: value }))} /> : field.type === "datetime-local" ? <ShamsiDateTimePicker value={Object.prototype.hasOwnProperty.call(dateValues, field.name) ? dateValues[field.name] || null : String(item[field.name] ?? "") || null} onChange={value => setDateValues(current => ({ ...current, [field.name]: value ?? "" }))} /> : <input {...common} type={field.type === "number" ? "number" : field.type === "time" ? "time" : "text"} min={field.min} max={field.max}/>}</label>;
          })}
          <div className="flex flex-col-reverse gap-2 border-t border-border-default pt-4 sm:flex-row sm:justify-end"><button type="button" onClick={() => setEditing(false)} className="min-h-11 rounded-xl border border-border-default px-4 text-sm text-content-secondary dark:text-content-primary">انصراف</button><button type="submit" disabled={saving || !canEdit} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-5 text-sm font-semibold text-white disabled:opacity-50"><Save size={16}/>{saving ? "در حال ذخیره..." : "ذخیره تغییرات"}</button></div>
        </form>
      </div>}
    </main>
  );
}
