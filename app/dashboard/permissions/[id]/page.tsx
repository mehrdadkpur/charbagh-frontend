"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, AlertCircle, RefreshCw, Pencil, KeyRound, Layers3, ShieldCheck, LockKeyhole } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/apiFetch";
import Loading from "@/app/loading";

type PermissionDetails = {
  id: string;
  module: string;
  name: string;
  action: number;
  displayName: string;
  description: string | null;
  isSystem: boolean;
};

const actionLabels: Record<number,string> = {
  1:"مشاهده",2:"ایجاد",3:"ویرایش",4:"حذف",5:"خروجی گرفتن",6:"چاپ",7:"تأیید",8:"مدیریت",
};

export default function PermissionDetailsPage() {
  const { id } = useParams<{id:string}>();
  const [permission,setPermission] = useState<PermissionDetails|null>(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState<string|null>(null);
  const [retry,setRetry] = useState(0);

  const load = useCallback(async()=>{
    if(!id){setError("شناسه مجوز معتبر نیست.");setLoading(false);return;}
    setLoading(true);setError(null);
    try{setPermission(await apiFetch<PermissionDetails>(`/api/permissions/${id}`));}
    catch(err){setError(err instanceof ApiError?err.message:err instanceof Error?err.message:"دریافت اطلاعات مجوز ناموفق بود.");}
    finally{setLoading(false);}
  },[id]);

  useEffect(()=>{void load();},[load,retry]);

  if(loading)return <Loading/>;
  if(error||!permission)return <main dir="rtl" className="mx-auto flex min-h-[60vh] max-w-[1600px] items-center justify-center px-4"><div className="max-w-md rounded-2xl border border-border-default bg-white p-8 text-center border-border-default dark:bg-surface-page"><AlertCircle size={30} className="mx-auto text-status-danger"/><h1 className="mt-3 font-semibold text-content-primary dark:text-white">دریافت مجوز ناموفق بود</h1><p className="mt-2 text-sm text-content-muted">{error??"مجوز موردنظر پیدا نشد."}</p><button onClick={()=>setRetry(x=>x+1)} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm text-white"><RefreshCw size={15}/>تلاش دوباره</button></div></main>;

  const rows=[
    ["نام نمایشی",permission.displayName],
    ["شناسه فنی",permission.name],
    ["ماژول",permission.module],
    ["عملیات",actionLabels[permission.action]??"نامشخص"],
    ["نوع مجوز",permission.isSystem?"سیستمی":"سفارشی"],
    ["توضیحات",permission.description||"توضیحی ثبت نشده است"],
  ];

  return <main dir="rtl" className="mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-8 sm:px-5 lg:px-8">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><div className="mb-2 flex items-center gap-2 text-sm text-content-muted"><Link href="/dashboard/permissions" className="hover:text-elf">مجوزها</Link><span>/</span><span className="text-content-primary dark:text-content-primary">جزئیات مجوز</span></div><h1 className="text-2xl font-bold text-content-primary dark:text-white">جزئیات مجوز دسترسی</h1><p className="mt-1 text-sm text-content-muted">مشخصات و دامنه عملکرد این مجوز</p></div>
      <div className="flex gap-2"><Link href="/dashboard/permissions" className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-white px-4 py-2.5 text-sm border-border-default dark:bg-surface-page"><ArrowRight size={16}/>بازگشت</Link>{!permission.isSystem&&<Link href={`/dashboard/permissions/${permission.id}/edit`} className="inline-flex items-center gap-2 rounded-xl bg-elf px-4 py-2.5 text-sm font-semibold text-white"><Pencil size={16}/>ویرایش مجوز</Link>}</div>
    </header>
    <section className="overflow-hidden rounded-2xl border border-border-default bg-white shadow-sm border-border-default dark:bg-surface-page">
      <div className="flex flex-col gap-4 border-b border-border-default p-5 border-border-default sm:flex-row sm:items-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-elf/10 text-elf dark:text-status-success"><KeyRound size={26}/></div>
        <div className="min-w-0 flex-1"><h2 className="text-xl font-bold text-content-primary dark:text-white">{permission.displayName}</h2><code dir="ltr" className="mt-1 inline-block break-all text-sm text-content-muted">{permission.name}</code></div>
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${permission.isSystem?"bg-status-info-bg text-status-info dark:bg-status-info-bg dark:text-status-info":"bg-status-success-bg text-status-success dark:bg-status-success-bg dark:text-status-success"}`}>{permission.isSystem?<LockKeyhole size={14}/>:<ShieldCheck size={14}/>}{permission.isSystem?"مجوز سیستمی":"مجوز سفارشی"}</span>
      </div>
      <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">{rows.map(([label,value],i)=><div key={label} className={`rounded-xl border border-border-default bg-surface-subtle/80 p-4 border-border-default dark:bg-surface-page/50 ${i===5?"sm:col-span-2 lg:col-span-3":""}`}><p className="mb-2 flex items-center gap-2 text-xs text-content-muted">{i===2?<Layers3 size={15}/>:<KeyRound size={15}/>}{label}</p><p dir={i===1?"ltr":undefined} className="break-words text-sm font-medium text-content-primary dark:text-content-primary">{value}</p></div>)}</div>
    </section>
  </main>;
}
