"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";
import { ShamsiDateOnly } from "@/lib/shamsiDate";

type Item = { id: string; createdAt: string; studentName: string; studentCode: string; instrumentName: string; bookTitle: string };
export default function TeacherAssignmentInboxPage() {
  const [items,setItems]=useState<Item[]>([]); const [loading,setLoading]=useState(true); const [busy,setBusy]=useState(""); const [error,setError]=useState("");
  const load=useCallback(async()=>{setLoading(true);setError("");try{setItems(await apiFetch<Item[]>("/api/LessonAssignments/teacher-pending"));}catch(e){setError(e instanceof Error?e.message:"دریافت تخصیص‌ها ناموفق بود.");}finally{setLoading(false);}},[]);
  useEffect(()=>{void load();},[load]);
  async function approve(id:string){setBusy(id);try{await apiFetch("/api/LessonAssignments/"+id+"/teacher-approve",{method:"PATCH"});toast.success("تخصیص آموزشی را پذیرفتید.");await load();}catch(e){toast.error(e instanceof Error?e.message:"ثبت تأیید ناموفق بود.");}finally{setBusy("");}}
  return <main dir="rtl" className="space-y-6 p-4 sm:p-6"><header><p className="text-sm font-semibold text-elf">کارتابل مدرس</p><h1 className="mt-2 text-2xl font-extrabold">تخصیص‌های در انتظار تأیید من</h1><p className="mt-2 text-sm leading-7 text-content-muted">پیش از شروع فرایند مالی، ساز، کتاب و مشخصات هنرجو را بررسی و پذیرش تخصیص را ثبت کنید.</p></header>
    {error&&<p role="alert" className="rounded-xl bg-status-danger-bg p-4 text-sm text-status-danger">{error}</p>}
    {loading?<p className="p-8 text-center text-sm text-content-muted">در حال بارگذاری...</p>:items.length===0?<div className="rounded-2xl border border-dashed border-border-default p-10 text-center text-sm text-content-muted">تخصیص در انتظار تأییدی وجود ندارد.</div>:<div className="space-y-4">{items.map(item=><article key={item.id} className="rounded-2xl border border-border-default bg-surface-raised p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-bold">{item.studentName}</h2><p className="mt-1 text-xs text-content-muted">شماره هنرجویی: {item.studentCode} · {ShamsiDateOnly(item.createdAt)}</p></div><span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-700">در انتظار تأیید مدرس</span></div><div className="mt-4 grid gap-3 rounded-xl bg-surface-subtle p-4 text-sm sm:grid-cols-2"><p>ساز: <strong>{item.instrumentName}</strong></p><p>کتاب: <strong>{item.bookTitle}</strong></p></div><button disabled={busy===item.id} onClick={()=>void approve(item.id)} className="mt-4 rounded-xl bg-elf px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{busy===item.id?"در حال ثبت...":"پذیرش تخصیص آموزشی"}</button></article>)}</div>}</main>;
}
