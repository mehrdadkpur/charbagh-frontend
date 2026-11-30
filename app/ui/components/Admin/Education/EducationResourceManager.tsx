"use client";

import { useCallback, useEffect, useMemo, useState, useRef, type FormEvent } from "react";
import { Plus, RefreshCw, Search, Pencil, Eye, Power, X, AlertCircle, ExternalLink } from "lucide-react";
import { apiFetch } from "@/lib/apiFetch";
import Link from "next/link";
import ShamsiDatePicker from "@/app/ui/components/ShamsiDatePicker";
import ShamsiDateTimePicker from "@/app/ui/components/ShamsiDateTimePicker";
import { ShamsiDateOnly, ShamsiDateTime } from "@/lib/shamsiDate";

export type EducationField = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "datetime-local" | "textarea" | "select" | "time";
  required?: boolean;
  editableOnUpdate?: boolean;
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
  readOnly?: boolean;
  createOnly?: boolean;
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

const inputValue = (type: EducationField["type"], value: unknown) => {
  if (value === null || value === undefined) return "";
  const raw = String(value);
  if (type === "date") return raw.slice(0, 10);
  if (type === "datetime-local") return raw.replace("Z", "").slice(0, 16);
  if (type === "time") return raw.slice(0, 5);
  return raw;
};

const display = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

const inferDateFieldType = (fieldKey?: string): EducationField["type"] | undefined => {
  const key = (fieldKey ?? "").toLowerCase();
  if (/(date|birthdate|registrationdate|employmentdate|terminationdate)$/.test(key)) return "date";
  if (/(at|datetime|timestamp)$/.test(key)) return "datetime-local";
  return undefined;
};

const displayFieldValue = (value: unknown, fieldKey: string) => {
  const inferredType = inferDateFieldType(fieldKey);
  const hasTime = typeof value === "string" && /[T ]\d{2}:\d{2}/.test(value);
  const type = inferredType === "date" && hasTime ? "datetime-local" : inferredType;
  if (type === "date") return ShamsiDateOnly(value == null ? null : String(value));
  if (type === "datetime-local") return ShamsiDateTime(value == null ? null : String(value));
  return display(value);
};

const displayWithLookup = (value: unknown, lookupField: string | undefined, options: Record<string, { value: string | number; label: string }[]>, enumLabels?: Record<number, string>, fieldType?: EducationField["type"], fieldKey?: string) => {
  if (enumLabels && value !== null && value !== undefined && enumLabels[Number(value)] !== undefined) return enumLabels[Number(value)];
  const inferredDateType = inferDateFieldType(fieldKey);
  const hasTime = typeof value === "string" && /[T ]\d{2}:\d{2}/.test(value);
  const resolvedDateType = fieldType ?? (inferredDateType === "date" && hasTime ? "datetime-local" : inferredDateType);
  if (resolvedDateType === "date") return ShamsiDateOnly(value == null ? null : String(value));
  if (resolvedDateType === "datetime-local") return ShamsiDateTime(value == null ? null : String(value));
  if (lookupField && value !== null && value !== undefined) {
    const found = options[lookupField]?.find(option => String(option.value) === String(value));
    if (found) return found.label;
  }
  return display(value);
};

export default function EducationResourceManager({ config }: { config: EducationResourceConfig }) {
  const [items,setItems] = useState<Record<string,unknown>[]>([]);
  const [options,setOptions] = useState<Record<string,{value:string|number;label:string}[]>>({});
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState<string|null>(null);
  const [search,setSearch] = useState("");
  const [editor,setEditor] = useState<Record<string,unknown>|null>(null);
  const [creating,setCreating] = useState(false);
  const [saving,setSaving] = useState(false);
  const [detail,setDetail] = useState<Record<string,unknown>|null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const dialogReturnFocusRef = useRef<HTMLElement | null>(null);
  const isDialogOpen = Boolean(editor || detail);

  const load = useCallback(async()=>{
    setLoading(true);setError(null);
    try {
      const result = await apiFetch<unknown>(config.endpoint);
      setItems(asArray(result));
    } catch(e) {
      setError(e instanceof Error?e.message:"دریافت اطلاعات ناموفق بود.");
    } finally {setLoading(false);}
  },[config.endpoint]);

  useEffect(()=>{void load();},[load]);

  useEffect(()=>{
    let cancelled=false;
    const loadOptions=async()=>{
      const next:Record<string,{value:string|number;label:string}[]>={};
      await Promise.all(config.fields.map(async field=>{
        if(!field.optionsEndpoint)return;
        try{
          const rows=asArray(await apiFetch<unknown>(field.optionsEndpoint));
          next[field.name]=rows.map(row=>({value:(row[field.optionValue??"id"]??"") as string|number,label:Array.isArray(field.optionLabel)?field.optionLabel.map(key=>displayFieldValue(row[key],key)).filter(value=>value!=="—"&&String(value).trim()!=="").join(" "):displayFieldValue(row[field.optionLabel??"name"]??row[field.optionLabel??"title"],field.optionLabel??"name")}));
        }catch{next[field.name]=[];}
      }));
      if(!cancelled)setOptions(next);
    };
    void loadOptions();
    return()=>{cancelled=true;};
  },[config.fields]);

  const filtered=useMemo(()=>{
    const q=search.trim().toLocaleLowerCase();
    if(!q)return items;
    return items.filter(item=>config.columns.some(col=>displayWithLookup(item[col.key],col.lookupField,options,col.enumLabels,config.fields.find(field=>field.name.toLowerCase()===col.key.toLowerCase())?.type,col.key).toLocaleLowerCase().includes(q)));
  },[items,search,config.columns,options]);

  const beginCreate=()=>{dialogReturnFocusRef.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setCreating(true);setEditor({});setDetail(null);};
  const beginEdit=(item:Record<string,unknown>)=>{dialogReturnFocusRef.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setCreating(false);setEditor(item);setDetail(null);};
  const closeEditor=()=>{setEditor(null);setCreating(false);};

  useEffect(()=>{
    if(!isDialogOpen){
      if(dialogReturnFocusRef.current?.isConnected)dialogReturnFocusRef.current.focus();
      dialogReturnFocusRef.current=null;
      return;
    }

    const dialog=dialogRef.current;
    if(!dialog)return;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    const getFocusable=()=>Array.from(dialog.querySelectorAll<HTMLElement>(
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    )).filter(element=>element.offsetParent!==null);
    const focusable=getFocusable();
    (focusable[0]??dialog).focus();

    const handleKeyDown=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){
        event.preventDefault();
        setEditor(null);setCreating(false);setDetail(null);
        return;
      }
      if(event.key!=="Tab")return;
      const current=getFocusable();
      if(current.length===0){event.preventDefault();dialog.focus();return;}
      const first=current[0];
      const last=current[current.length-1];
      if(event.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){event.preventDefault();first.focus();}
    };

    document.addEventListener("keydown",handleKeyDown);
    return()=>{document.removeEventListener("keydown",handleKeyDown);document.body.style.overflow=previousOverflow;};
  },[isDialogOpen]);

  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();if(!editor)return;
    const form=new FormData(event.currentTarget);
    const payload:Record<string,unknown>={};
    for(const field of config.fields){
      if(creating&&field.visibleOnCreate===false)continue;
      if(!creating&&(field.visibleOnUpdate===false||field.editableOnUpdate===false))continue;
      const value=form.get(field.name);
      if(field.required&&(value===null||String(value).trim()==="")){
        setError(`تکمیل فیلد «${field.label}» الزامی است.`);
        return;
      }
      if(value===null)continue;
      if(field.type==="number")payload[field.name]=value===""?null:Number(value);
      else if(field.type==="select"){const raw=String(value).trim();const choice=[...(field.options??[]),...(options[field.name]??[])].find(option=>String(option.value)===raw);payload[field.name]=raw===""?null:(choice?.value??raw);}
      else payload[field.name]=String(value).trim()||null;
    }
    setSaving(true);
    try{
      if(creating) await apiFetch(config.endpoint,{method:"POST",body:JSON.stringify(payload)});
      else await apiFetch(`${config.endpoint}/${String(editor.id)}`,{method:"PUT",body:JSON.stringify({id:editor.id,...payload})});
      closeEditor();await load();
    }catch(e){setError(e instanceof Error?e.message:"ذخیره اطلاعات ناموفق بود.");}
    finally{setSaving(false);}
  };

  const runAction=async(item:Record<string,unknown>,action:{label:string;path:string;queryParam?:string;bodyPrompt?:boolean;method?:"PATCH"|"POST"})=>{
    if(!item.id)return;
    let query="";let body:string|undefined;
    if(action.queryParam){const value=window.prompt(`مقدار ${action.label} را وارد کنید (تاریخ با قالب YYYY-MM-DD):`);if(!value)return;query=`?${action.queryParam}=${encodeURIComponent(value)}`;}
    if(action.bodyPrompt){const value=window.prompt(`توضیحات ${action.label} را وارد کنید:`);if(value===null)return;body=JSON.stringify(value);}
    try{await apiFetch(`${config.endpoint}/${String(item.id)}/${action.path}${query}`,{method:action.method??"PATCH",...(body!==undefined?{body}:{})});await load();}
    catch(e){setError(e instanceof Error?e.message:"اجرای عملیات ناموفق بود.");}
  };

  const toggleStatus=async(item:Record<string,unknown>)=>{
    if(!config.statusField||!item.id)return;
    const active=Boolean(item[config.statusField]);
    const path=active?config.deactivatePath:config.activatePath;
    if(!path)return;
    try{await apiFetch(`${config.endpoint}/${String(item.id)}/${path}`,{method:"PATCH"});await load();}
    catch(e){setError(e instanceof Error?e.message:"تغییر وضعیت ناموفق بود.");}
  };

  return <main dir="rtl" className="mx-auto w-full max-w-[1600px] space-y-6 px-3 py-6 sm:px-5 lg:px-8">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><h1 className="text-2xl font-bold text-content-primary dark:text-content-primary">{config.title}</h1><p className="mt-1 text-sm text-content-muted">مدیریت اطلاعات {config.singular} بر اساس سرویس‌های سامانه</p></div>
      {!config.readOnly&&<button onClick={beginCreate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50"><Plus size={17}/>افزودن {config.singular}</button>}
    </header>
    <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm border-border-default dark:bg-surface-page">
      <div className="flex flex-col gap-3 border-b border-border-default p-4 border-border-default sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm"><Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted"/><input aria-label="جست‌وجو در اطلاعات" value={search} onChange={e=>setSearch(e.target.value)} placeholder="جست‌وجو..." className="w-full rounded-xl border border-border-default bg-surface-raised py-2.5 pr-9 pl-3 text-sm text-content-primary outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/10 border-border-default dark:bg-surface-page dark:text-content-primary"/></div>
        <div className="flex items-center gap-3"><span className="text-xs text-content-muted">{filtered.length} مورد</span><button type="button" aria-label="بروزرسانی فهرست" onClick={()=>void load()} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-default bg-surface-raised px-3 py-2 text-xs text-content-secondary transition hover:border-elf/40 hover:bg-elf/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/20 border-border-default dark:bg-surface-page dark:text-content-primary"><RefreshCw size={14}/>بروزرسانی</button></div>
      </div>
      {error&&<div role="alert" className="m-4 flex items-start gap-2 rounded-xl bg-status-danger/10 p-3 text-sm text-status-danger"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span>{error}</span><button type="button" aria-label="بستن پیام خطا" onClick={()=>setError(null)} className="mr-auto flex size-11 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-danger"><X size={15}/></button></div>}
      {loading?<div className="p-12 text-center text-sm text-content-muted">در حال دریافت اطلاعات...</div>:filtered.length===0?<div className="p-12 text-center text-sm text-content-muted">موردی برای نمایش وجود ندارد.</div>:
      <div className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/30" role="region" aria-label="جدول اطلاعات" tabIndex={0}><table className="w-full min-w-[720px] text-right text-sm"><thead className="bg-surface-subtle text-xs text-content-muted dark:bg-surface-muted"><tr>{config.columns.map(col=><th key={col.key} className="px-4 py-3 font-medium">{col.label}</th>)}<th className="px-4 py-3">عملیات</th></tr></thead><tbody className="divide-y divide-border-default dark:divide-border-default">{filtered.map((item,index)=><tr key={String(item.id??index)} className="hover:bg-surface-subtle dark:hover:bg-surface-muted">{config.columns.map(col=><td key={col.key} className="max-w-xs px-4 py-3 text-content-secondary dark:text-content-primary"><span className="line-clamp-2">{displayWithLookup(item[col.key],col.lookupField,options,col.enumLabels,config.fields.find(field=>field.name.toLowerCase()===col.key.toLowerCase())?.type,col.key)}</span></td>)}<td className="px-4 py-3"><div className="flex items-center gap-2"><button onClick={()=>{dialogReturnFocusRef.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setDetail(item);}} aria-label={`مشاهده ${config.singular}`} title="مشاهده" className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border-default text-content-secondary transition hover:border-elf/30 hover:bg-elf/5 hover:text-elf focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/20 dark:text-content-secondary dark:hover:bg-surface-muted"><Eye size={15}/></button>{config.detailsPath&&<Link href={`${config.detailsPath}/${String(item.id)}`} title="جزئیات کامل" aria-label={`جزئیات کامل ${config.singular}`} className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border-default text-content-secondary transition hover:border-elf/30 hover:bg-elf/5 hover:text-elf focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/20 dark:text-content-secondary dark:hover:bg-surface-muted"><ExternalLink size={15}/></Link>}{!config.readOnly&&!config.createOnly&&<button onClick={()=>beginEdit(item)} title="ویرایش" aria-label={`ویرایش ${config.singular}`} className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border-default text-content-secondary transition hover:border-elf/30 hover:bg-elf/5 hover:text-elf focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/20 border-border-default dark:text-content-secondary dark:hover:bg-surface-muted"><Pencil size={15}/></button>}{config.statusField&&<button onClick={()=>void toggleStatus(item)} title="تغییر وضعیت" aria-label={`تغییر وضعیت ${config.singular}`} className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border-default text-content-secondary transition hover:border-elf/30 hover:bg-elf/5 hover:text-elf focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/20 border-border-default dark:text-content-secondary dark:hover:bg-surface-muted"><Power size={15}/></button>}{config.actions?.map(action=><button key={action.path} onClick={()=>void runAction(item,action)} title={action.label} className="rounded-lg border border-border-default px-2.5 py-2 text-xs text-content-secondary transition hover:border-elf/30 hover:bg-elf/5 hover:text-elf focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/20 border-border-default dark:text-content-secondary dark:hover:bg-surface-muted">{action.label}</button>)}</div></td></tr>)}</tbody></table></div>}
    </section>
    {(editor||detail)&&<div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-gray-950/60 p-3 backdrop-blur-[2px] sm:items-center sm:p-5" onMouseDown={e=>{if(e.target===e.currentTarget){closeEditor();setDetail(null);}}}>
      <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="education-resource-dialog-title" className="relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border-default bg-surface-raised p-4 text-content-primary shadow-xl sm:max-h-[calc(100dvh-2.5rem)] sm:p-6 border-border-default dark:bg-surface-page dark:text-content-primary">
        <div className="mb-5 flex items-center justify-between"><h2 id="education-resource-dialog-title" className="font-bold text-content-primary dark:text-content-primary">{detail?"جزئیات":creating?"افزودن":"ویرایش"} {config.singular}</h2><button type="button" aria-label="بستن پنجره" onClick={()=>{closeEditor();setDetail(null);}} className="flex size-11 shrink-0 items-center justify-center rounded-lg text-content-secondary hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf"><X size={18}/></button></div>
        {detail?<dl className="grid gap-3 sm:grid-cols-2">{Object.entries(detail).filter(([key])=>!key.toLowerCase().includes("navigation")).map(([key,value])=><div key={key} className="rounded-xl bg-surface-subtle p-3 dark:bg-surface-page"><dt className="text-xs text-content-muted">{config.fields.find(f=>f.name.toLowerCase()===key.toLowerCase())?.label??key}</dt><dd className="mt-1 break-words text-sm text-content-primary dark:text-content-primary">{displayWithLookup(value,config.columns.find(col=>col.key.toLowerCase()===key.toLowerCase())?.lookupField??config.fields.find(f=>f.name.toLowerCase()===key.toLowerCase()&&f.type==="select")?.name,options,config.columns.find(col=>col.key.toLowerCase()===key.toLowerCase())?.enumLabels,config.fields.find(field=>field.name.toLowerCase()===key.toLowerCase())?.type,key)}</dd></div>)}</dl>:
        <form onSubmit={submit} className="space-y-4">{config.fields.filter(field=>creating?field.visibleOnCreate!==false:field.visibleOnUpdate!==false).map(field=>{const value=editor?.[field.name];const fieldDisabled=!creating&&field.editableOnUpdate===false;const common={name:field.name,required:field.required??false,disabled:fieldDisabled,defaultValue:inputValue(field.type,value),className:"min-h-11 w-full rounded-xl border border-border-default bg-surface-raised px-3 py-2.5 text-sm text-content-primary outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/10 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-content-muted border-border-default dark:bg-surface-page dark:text-content-primary dark:disabled:bg-surface-page"};return <label key={field.name} className="block space-y-1.5"><span className="text-sm font-medium text-content-secondary dark:text-content-secondary">{field.label}{field.required?" *":""}</span>{field.type==="textarea"?<textarea {...common} rows={3}/>:field.type==="select"?<select key={`${field.name}-${(field.options??options[field.name]??[]).length}`} {...common}><option value="">انتخاب کنید</option>{(field.options??options[field.name]??[]).map(option=><option key={String(option.value)} value={option.value}>{option.label}</option>)}</select>:field.type==="date"?<><input type="hidden" name={field.name} value={String(value??"")} disabled={fieldDisabled}/><ShamsiDatePicker initialDate={value?String(value):null} disabled={fieldDisabled} onChange={next=>setEditor(current=>current?{...current,[field.name]:next}:current)}/></>:field.type==="datetime-local"?<><input type="hidden" name={field.name} value={String(value??"")} disabled={fieldDisabled}/><ShamsiDateTimePicker value={value?String(value):null} disabled={fieldDisabled} onChange={next=>setEditor(current=>current?{...current,[field.name]:next}:current)} /></>:<input {...common} type={field.type??"text"} min={field.min} max={field.max} step={field.type==="number"?"any":undefined}/>}</label>})}<div className="flex justify-end gap-2 border-t border-border-default pt-4 border-border-default"><button type="button" onClick={closeEditor} className="min-h-11 rounded-xl border border-border-default bg-surface-raised px-4 py-2 text-sm text-content-secondary transition hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/20 border-border-default dark:bg-surface-page dark:text-content-primary dark:hover:bg-surface-muted">انصراف</button><button disabled={saving} className="min-h-11 rounded-xl bg-elf px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 disabled:cursor-not-allowed disabled:opacity-50">{saving?"در حال ذخیره...":"ذخیره"}</button></div></form>}
      </section>
    </div>}
  </main>;
}
