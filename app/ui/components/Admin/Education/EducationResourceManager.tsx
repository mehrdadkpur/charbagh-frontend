"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ShamsiDateOnly, ShamsiDateTime } from "@/lib/shamsiDate";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";
import ShamsiDateTimePicker from "@/app/ui/components/ShamsiDateTimePicker";
import Link from "next/link";
import { AlertCircle, CircleCheck, CircleX, ListFilter, Plus, RefreshCw, Search, X } from "lucide-react";
import { AdminSummaryCard } from "@/app/ui/components/AdminUI";
import { apiFetch } from "@/lib/apiFetch";
import { useCurrentPermissions } from "@/lib/useCurrentPermissions";

export type EducationField = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "datetime-local" | "textarea" | "select" | "time";
  required?: boolean;
  editableOnUpdate?: boolean;
  readOnlyOnCreate?: boolean;
  visibleOnCreate?: boolean;
  visibleOnUpdate?: boolean;
  min?: number;
  max?: number;
  options?: { value: string | number; label: string }[];
  optionsEndpoint?: string;
  optionValue?: string;
  optionLabel?: string | string[];
};

export type EducationResourceConfig = {
  title: string;
  singular: string;
  endpoint: string;
  fields: EducationField[];
  columns: { key: string; label: string; lookupField?: string; enumLabels?: Record<number, string> }[];
  statusField?: string;
  activatePath?: string;
  deactivatePath?: string;
  mapFromApi?: (record: Record<string, unknown>) => Record<string, unknown>;
  actions?: { label: string; path: string; queryParam?: string; bodyPrompt?: boolean; method?: "PATCH" | "POST" }[];
  detailsPath?: string;
  listPath?: string;
  readOnly?: boolean;
  createOnly?: boolean;
  createFromQueryOnly?: boolean;
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? value as Record<string, unknown> : {};

const asArray = (value: unknown): Record<string, unknown>[] => {
  if (Array.isArray(value)) return value.map(asRecord);
  const record = asRecord(value);
  if (Array.isArray(record.$values)) return record.$values.map(asRecord);
  if (Array.isArray(record.items)) return record.items.map(asRecord);
  if (Array.isArray(record.data)) return record.data.map(asRecord);
  return [];
};

const display = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (typeof value === "object") return "—";
  return String(value);
};

const dateDisplay = (value: unknown, type?: EducationField["type"]) => {
  if (value === null || value === undefined || value === "") return "—";
  if (type === "date") {
    const formatted = ShamsiDateOnly(String(value));
    return formatted === "—" ? display(value) : formatted;
  }
  if (type === "datetime-local") {
    const formatted = ShamsiDateTime(String(value));
    return formatted === "—" ? display(value) : formatted;
  }
  return display(value);
};

const displayWithLookup = (
  value: unknown,
  lookupField: string | undefined,
  options: Record<string, { value: string | number; label: string }[]>,
  enumLabels?: Record<number, string>,
  fieldType?: EducationField["type"],
  fieldKey?: string,
) => {
  if (enumLabels && value !== null && value !== undefined && enumLabels[Number(value)] !== undefined) return enumLabels[Number(value)];
  if (lookupField && value !== null && value !== undefined) {
    const found = options[lookupField]?.find(option => String(option.value) === String(value));
    if (found) return found.label;
  }
  return dateDisplay(value, fieldType ?? (fieldKey && /(date|at)$/i.test(fieldKey) ? "date" : undefined));
};

export default function EducationResourceManager({ config }: { config: EducationResourceConfig }) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [options, setOptions] = useState<Record<string, { value: string | number; label: string }[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [createDefaults, setCreateDefaults] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const { can, loading: permissionsLoading } = useCurrentPermissions();
  const resourceKey = config.endpoint.split("/").filter(Boolean).pop() ?? "";
  const canCreate = !permissionsLoading && can(resourceKey, ["Create"]);
  const activeCount = config.statusField ? items.filter(item => Boolean(item[config.statusField!])).length : 0;
  const inactiveCount = config.statusField ? items.length - activeCount : 0;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(asArray(await apiFetch<unknown>(config.endpoint)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت اطلاعات ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [config.endpoint]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const enrollmentRequestId = params.get("enrollmentRequestId");
    if (!enrollmentRequestId || !config.createFromQueryOnly) return;

    const preferredSchedule = params.get("preferredSchedule");
    const experienceLevel = params.get("experienceLevel");
    const requestNotes = params.get("requestNotes");
    const notes = [
      experienceLevel ? `سطح تجربه هنرجو: ${experienceLevel}` : "",
      preferredSchedule ? `زمان‌های ترجیحی: ${preferredSchedule}` : "",
      requestNotes ? `توضیحات درخواست: ${requestNotes}` : "",
    ].filter(Boolean).join("\n");

    setCreateDefaults({
      studentId: params.get("studentId") ?? "",
      teacherId: params.get("teacherId") ?? "",
      instrumentId: params.get("instrumentId") ?? "",
      notes,
    });
    setCreating(true);
  }, [config.createFromQueryOnly]);

  useEffect(() => {
    let cancelled = false;
    async function loadOptions() {
      const next: Record<string, { value: string | number; label: string }[]> = {};
      await Promise.all(config.fields.map(async field => {
        if (!field.optionsEndpoint) return;
        try {
          let values = asArray(await apiFetch<unknown>(field.optionsEndpoint));
          if (field.name === "teacherId" && createDefaults.instrumentId) {
            const mappings = asArray(await apiFetch<unknown>(`/api/TeacherInstruments/instrument/${createDefaults.instrumentId}`));
            const eligibleTeacherIds = new Set(mappings.filter(item => item.isActive === true).map(item => String(item.teacherId)));
            values = values.filter(row => eligibleTeacherIds.has(String(row.id)));
          }
          if (field.name === "bookId" && createDefaults.instrumentId) {
            values = values.filter(row => String(row.instrumentId) === String(createDefaults.instrumentId) && row.isActive !== false);
          }
          next[field.name] = values.map(row => ({
            value: (row[field.optionValue ?? "id"] ?? "") as string | number,
            label: Array.isArray(field.optionLabel)
              ? field.optionLabel.map(key => display(row[key])).filter(value => value !== "—").join(" ")
              : display(row[field.optionLabel ?? "name"] ?? row.title),
          }));
        } catch {
          next[field.name] = [];
        }
      }));
      if (!cancelled) setOptions(next);
    }
    void loadOptions();
    return () => { cancelled = true; };
  }, [config.fields, createDefaults.instrumentId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("fa");
    if (!q) return items;
    return items.filter(item => config.columns.some(column => {
      const value = displayWithLookup(
        item[column.key],
        column.lookupField,
        options,
        column.enumLabels,
        config.fields.find(field => field.name.toLowerCase() === column.key.toLowerCase())?.type,
        column.key,
      );
      return value.toLocaleLowerCase("fa").includes(q);
    }));
  }, [items, search, config.columns, config.fields, options]);

  const closeCreate = () => {
    setCreating(false);
    setCreateDefaults({});
    if (new URLSearchParams(window.location.search).has("enrollmentRequestId")) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  };

  const submitCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canCreate || saving) return;
    const form = new FormData(event.currentTarget);
    const payload: Record<string, unknown> = {};
    for (const field of config.fields) {
      if (field.visibleOnCreate === false) continue;
      const raw = field.type === "date" || field.type === "datetime-local" ? createDefaults[field.name] ?? null : form.get(field.name);
      if (field.required && (raw === null || String(raw).trim() === "")) {
        setError(`تکمیل فیلد «${field.label}» الزامی است.`);
        return;
      }
      if (raw === null) continue;
      if (field.type === "number") payload[field.name] = String(raw).trim() === "" ? null : Number(raw);
      else if (field.type === "select") {
        const value = String(raw).trim();
        const option = [...(field.options ?? []), ...(options[field.name] ?? [])].find(item => String(item.value) === value);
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

    const enrollmentRequestId = new URLSearchParams(window.location.search).get("enrollmentRequestId");
    if (config.createFromQueryOnly && !enrollmentRequestId) {
      setError("برای ایجاد تخصیص باید از یک درخواست ثبت‌نام تأییدشده وارد شوید.");
      return;
    }
    if (enrollmentRequestId) payload.enrollmentRequestId = enrollmentRequestId;

    setSaving(true);
    setError(null);
    try {
      await apiFetch(config.endpoint, { method: "POST", body: JSON.stringify(payload) });
      setCreating(false);
      setCreateDefaults({});
      if (enrollmentRequestId) window.history.replaceState({}, "", window.location.pathname);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ثبت اطلاعات ناموفق بود.");
    } finally {
      setSaving(false);
    }
  };

  const titleValue = (item: Record<string, unknown>) => {
    const first = config.columns[0];
    if (!first) return config.singular;
    return displayWithLookup(
      item[first.key], first.lookupField, options, first.enumLabels,
      config.fields.find(field => field.name.toLowerCase() === first.key.toLowerCase())?.type,
      first.key,
    );
  };

  return (
    <main dir="rtl" className="mx-auto w-full max-w-[1600px] space-y-6 px-3 py-6 sm:px-5 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content-primary dark:text-content-primary">{config.title}</h1>
          <p className="mt-1 text-sm text-content-muted">برای مشاهده جزئیات و عملیات مجاز، نام هر مورد را انتخاب کنید.</p>
        </div>
        {!config.readOnly && !config.createFromQueryOnly && canCreate && <button type="button" onClick={() => { setError(null); setCreating(true); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20"><Plus size={17}/>افزودن {config.singular}</button>}
      </header>

      <section aria-label={`خلاصه آماری ${config.title}`} className={`grid gap-3 ${config.statusField ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2"}`}>
        <AdminSummaryCard
          title={`کل ${config.title}`}
          value={items.length}
          icon={ListFilter}
          description={`تعداد کل ${config.title} ثبت‌شده در سامانه`}
          accent
        />
        {config.statusField ? (
          <>
            <AdminSummaryCard
              title="موارد فعال"
              value={activeCount}
              icon={CircleCheck}
              description={`مواردی که در حال حاضر فعال هستند`}
            />
            <AdminSummaryCard
              title="موارد غیرفعال"
              value={inactiveCount}
              icon={CircleX}
              description="مواردی که غیرفعال شده‌اند"
            />
          </>
        ) : (
          <AdminSummaryCard
            title="نتایج فهرست"
            value={filtered.length}
            icon={ListFilter}
            description="تعداد موارد مطابق جست‌وجوی فعلی"
          />
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm dark:bg-surface-page">
        <div className="flex flex-col gap-3 border-b border-border-default p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">جست‌وجو در اطلاعات</span>
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted"/>
            <input aria-label="جست‌وجو در اطلاعات" value={search} onChange={event => setSearch(event.target.value)} placeholder="جست‌وجو..." className="h-11 w-full rounded-xl border border-border-default bg-surface-raised py-2.5 pr-9 pl-3 text-sm text-content-primary outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/10 dark:bg-surface-page"/>
          </label>
          <div className="flex items-center gap-3">
            <span className="text-xs text-content-muted">{filtered.length.toLocaleString("fa-IR")} مورد</span>
            <button type="button" aria-label="بروزرسانی فهرست" onClick={() => void load()} className="inline-flex size-11 items-center justify-center rounded-xl border border-border-default text-content-secondary transition hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf dark:text-content-primary"><RefreshCw size={15}/></button>
          </div>
        </div>

        {error && <div role="alert" className="m-4 flex items-start gap-2 rounded-xl bg-status-danger/10 p-3 text-sm text-status-danger"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span className="flex-1">{error}</span><button type="button" aria-label="بستن پیام خطا" onClick={() => setError(null)} className="flex size-10 items-center justify-center rounded-lg"><X size={15}/></button></div>}
        {loading ? (
          <div className="space-y-3 p-5">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-16 animate-pulse rounded-xl bg-surface-muted dark:bg-surface-raised"/>)}</div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-14 text-center text-sm text-content-muted">{items.length ? "موردی مطابق جست‌وجو پیدا نشد." : "هنوز موردی ثبت نشده است."}</div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block" role="region" aria-label="جدول اطلاعات" tabIndex={0}>
              <table className="w-full min-w-[720px] text-right text-sm">
                <thead className="bg-surface-subtle text-xs text-content-muted dark:bg-surface-muted"><tr>{config.columns.map(column => <th key={column.key} className="px-4 py-4 font-semibold">{column.label}</th>)}</tr></thead>
                <tbody className="divide-y divide-border-default dark:divide-border-default">
                  {filtered.map((item, index) => <tr key={String(item.id ?? index)} className="transition hover:bg-surface-subtle dark:hover:bg-surface-muted">
                    {config.columns.map((column, columnIndex) => {
                      const value = displayWithLookup(item[column.key], column.lookupField, options, column.enumLabels, config.fields.find(field => field.name.toLowerCase() === column.key.toLowerCase())?.type, column.key);
                      return <td key={column.key} className="max-w-xs px-4 py-4 text-content-secondary dark:text-content-primary">
                        {columnIndex === 0 && item.id ? <Link href={`/dashboard/education/${resourceKey}/${String(item.id)}`} className="font-semibold text-content-primary transition hover:text-elf hover:underline dark:text-content-primary">{value}</Link> : <span className="line-clamp-2">{value}</span>}
                      </td>;
                    })}
                  </tr>)}
                </tbody>
              </table>
            </div>
            <div className="space-y-3 p-4 md:hidden">
              {filtered.map((item, index) => <Link key={String(item.id ?? index)} href={`/dashboard/education/${resourceKey}/${String(item.id)}`} className="block rounded-xl border border-border-default p-4 transition hover:border-elf/40 hover:bg-elf/5 dark:hover:bg-elf/10">
                <p className="font-semibold text-content-primary dark:text-content-primary">{titleValue(item)}</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {config.columns.slice(1).map(column => <div key={column.key} className="min-w-0"><p className="text-[11px] text-content-muted">{column.label}</p><p className="mt-1 truncate text-sm text-content-secondary dark:text-content-primary">{displayWithLookup(item[column.key], column.lookupField, options, column.enumLabels, config.fields.find(field => field.name.toLowerCase() === column.key.toLowerCase())?.type, column.key)}</p></div>)}
                </div>
              </Link>)}
            </div>
          </>
        )}
      </section>

      {creating && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-950/60 p-3 backdrop-blur-sm" onMouseDown={event => { if (event.target === event.currentTarget && !saving) closeCreate(); }}>
        <form onSubmit={event => void submitCreate(event)} className="w-full max-w-2xl space-y-4 rounded-2xl border border-border-default bg-surface-raised p-5 shadow-2xl dark:bg-surface-page sm:p-6">
          <div className="mb-2 flex items-center justify-between"><div><h2 className="text-lg font-bold text-content-primary dark:text-content-primary">افزودن {config.singular}</h2><p className="mt-1 text-sm text-content-muted">اطلاعات مورد جدید را وارد کنید.</p></div><button type="button" onClick={closeCreate} aria-label="بستن" className="flex size-10 items-center justify-center rounded-xl text-content-muted hover:bg-surface-muted"><X size={18}/></button></div>
          {config.fields.filter(field => field.visibleOnCreate !== false).map(field => {
            const common = { name: field.name, required: field.required ?? false, defaultValue: createDefaults[field.name] ?? "", className: "mt-2 min-h-11 w-full rounded-xl border border-border-default bg-white px-3 py-2 text-sm text-content-primary outline-none focus:border-elf focus:ring-4 focus:ring-elf/10 dark:bg-surface-page" };
            if (field.readOnlyOnCreate) return <label key={field.name} className="block text-sm font-medium text-content-secondary dark:text-content-primary">{field.label}<input type="hidden" name={field.name} value={createDefaults[field.name] ?? ""}/><div className="mt-2 min-h-11 rounded-xl border border-border-default bg-surface-subtle px-3 py-2 text-sm text-content-muted dark:bg-surface-page">{options[field.name]?.find(option => String(option.value) === String(createDefaults[field.name] ?? ""))?.label ?? "از درخواست ثبت‌نام دریافت می‌شود"}</div></label>;
            return <label key={field.name} className="block text-sm font-medium text-content-secondary dark:text-content-primary">{field.label}{field.required ? " *" : ""}{field.type === "textarea" ? <textarea {...common} rows={3}/> : field.type === "select" ? <select name={field.name} required={field.required ?? false} className={common.className} value={createDefaults[field.name] ?? ""} onChange={event => setCreateDefaults(current => ({ ...current, [field.name]: event.target.value }))}><option value="">انتخاب کنید</option>{[...(field.options ?? []), ...(options[field.name] ?? [])].map(option => <option key={String(option.value)} value={option.value}>{option.label}</option>)}</select> : field.type === "date" ? <ShamsiDatePicker initialDate={createDefaults[field.name] || null} onChange={value => setCreateDefaults(current => ({ ...current, [field.name]: value }))} /> : field.type === "datetime-local" ? <ShamsiDateTimePicker value={createDefaults[field.name] || null} onChange={value => setCreateDefaults(current => ({ ...current, [field.name]: value ?? "" }))} /> : <input {...common} type={field.type === "number" ? "number" : field.type === "time" ? "time" : "text"} min={field.min} max={field.max}/>}</label>;
          })}
          <div className="flex flex-col-reverse gap-2 border-t border-border-default pt-4 sm:flex-row sm:justify-end"><button type="button" disabled={saving} onClick={closeCreate} className="min-h-11 rounded-xl border border-border-default px-4 text-sm text-content-secondary disabled:opacity-50 dark:text-content-primary">انصراف</button><button type="submit" disabled={saving || !canCreate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-5 text-sm font-semibold text-white disabled:opacity-50"><Plus size={16}/>{saving ? "در حال ثبت..." : "ثبت مورد"}</button></div>
        </form>
      </div>}
    </main>
  );
}
