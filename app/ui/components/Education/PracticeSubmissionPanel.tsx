"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/apiFetch";
import { API_BASE_URL } from "@/lib/config";
import { ShamsiDateTime } from "@/lib/shamsiDate";
import { Download, FileAudio, FileText, LoaderCircle, RefreshCw, Send, ShieldCheck, Upload } from "lucide-react";

type Submission = {
  id: string;
  submissionText: string | null;
  submissionStatus: number;
  submittedAt: string | null;
  teacherFeedback: string | null;
  reviewedAt: string | null;
  attachmentOriginalName: string | null;
  attachmentContentType: string | null;
  attachmentSizeBytes: number | null;
  hasAttachment: boolean;
  canSubmit: boolean;
  canReview: boolean;
};

const statusLabels: Record<number,string> = {
  1: "ارسال نشده",
  2: "ارسال شده و در انتظار بررسی",
  3: "نیازمند اصلاح",
  4: "تأیید شده",
};

export default function PracticeSubmissionPanel({ practiceId }: { practiceId: string }) {
  const [data,setData] = useState<Submission | null>(null);
  const [text,setText] = useState("");
  const [file,setFile] = useState<File | null>(null);
  const [reviewStatus,setReviewStatus] = useState("4");
  const [feedback,setFeedback] = useState("");
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const result = await apiFetch<Submission>(`/api/PracticeAssignments/${practiceId}/submission`);
      setData(result);
      setText(result.submissionText ?? "");
      setFeedback(result.teacherFeedback ?? "");
      setReviewStatus(result.submissionStatus === 3 ? "4" : "4");
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت وضعیت ارسال تمرین ناموفق بود.");
    } finally { setLoading(false); }
  },[practiceId]);

  useEffect(()=>{void load();},[load]);

  const submit = async () => {
    if (busy) return;
    if (!text.trim() && !file && !data?.hasAttachment) {
      setError("متن اجرا یا یک فایل پیوست انتخاب کنید.");
      return;
    }
    setBusy(true); setError(""); setNotice("");
    try {
      const form = new FormData();
      form.append("submissionText",text);
      if (file) form.append("file",file);
      await apiFetch(`/api/PracticeAssignments/${practiceId}/submission`,{method:"PUT",body:form});
      setFile(null);
      setNotice("ارسال تمرین با موفقیت ثبت شد و برای مدرس قابل مشاهده است.");
      await load();
    } catch(e) { setError(e instanceof Error ? e.message : "ارسال تمرین ناموفق بود."); }
    finally { setBusy(false); }
  };

  const review = async () => {
    if (busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await apiFetch(`/api/PracticeAssignments/${practiceId}/review`,{
        method:"POST",
        body:JSON.stringify({status:Number(reviewStatus),feedback}),
      });
      setNotice(reviewStatus === "4" ? "تمرین تأیید شد." : "تمرین برای اصلاح به هنرجو بازگردانده شد.");
      await load();
    } catch(e) { setError(e instanceof Error ? e.message : "ثبت ارزیابی تمرین ناموفق بود."); }
    finally { setBusy(false); }
  };

  const download = async () => {
    setBusy(true); setError("");
    try {
      const token = localStorage.getItem("accessToken");
      const branchId = localStorage.getItem("currentBranchId");
      const response = await fetch(`${API_BASE_URL.replace(/\\/+$/,"")}/api/PracticeAssignments/${practiceId}/submission-file`,{
        headers:{...(token?{Authorization:`Bearer ${token}`}:{}),...(branchId?{"X-Branch-Id":branchId}:{})},
      });
      if(!response.ok) throw new Error("دریافت فایل پیوست ناموفق بود.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href=url;
      anchor.download=data?.attachmentOriginalName || "practice-submission";
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      URL.revokeObjectURL(url);
    } catch(e) { setError(e instanceof Error ? e.message : "دریافت فایل ناموفق بود."); }
    finally { setBusy(false); }
  };

  if (loading) return <div className="mt-3 flex items-center gap-2 text-xs text-content-muted"><LoaderCircle size={14} className="animate-spin"/>در حال دریافت وضعیت تمرین...</div>;
  if (error && !data) return <p className="mt-3 text-xs text-content-muted">{error}</p>;

  return <div className="mt-3 space-y-3 rounded-xl border border-border-default bg-surface-raised p-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-xs font-semibold text-content-secondary">وضعیت ارسال: {statusLabels[data?.submissionStatus ?? 1]}</span>
      {data?.submittedAt && <span className="text-[11px] text-content-muted">{ShamsiDateTime(data.submittedAt)}</span>}
    </div>
    {data?.submissionText && <p className="whitespace-pre-wrap text-sm leading-6 text-content-secondary">{data.submissionText}</p>}
    {data?.hasAttachment && <button type="button" disabled={busy} onClick={()=>void download()} className="inline-flex items-center gap-2 rounded-lg border border-border-default px-3 py-2 text-xs font-semibold text-elf disabled:opacity-50"><Download size={14}/>{data.attachmentOriginalName || "دریافت فایل ارسالی"}</button>}
    {data?.teacherFeedback && <div className="rounded-lg bg-surface-subtle p-3"><p className="flex items-center gap-2 text-xs font-bold text-content-primary"><ShieldCheck size={14}/>بازخورد مدرس</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-content-secondary">{data.teacherFeedback}</p>{data.reviewedAt&&<p className="mt-2 text-[11px] text-content-muted">{ShamsiDateTime(data.reviewedAt)}</p>}</div>}
    {data?.canSubmit && data.submissionStatus !== 4 && <div className="space-y-2 border-t border-border-default pt-3">
      <label className="block text-xs font-semibold text-content-secondary">توضیح اجرای تمرین<textarea value={text} onChange={e=>setText(e.target.value)} rows={3} className="mt-2 w-full rounded-lg border border-border-default bg-surface-muted px-3 py-2 text-sm text-content-primary" placeholder="توضیح کوتاهی درباره تمرین یا بخش‌هایی که اجرا کرده‌اید..."/></label>
      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border-default p-3 text-xs text-content-secondary"><Upload size={15}/><span className="min-w-0 flex-1 truncate">{file?.name ?? "انتخاب فایل صوتی، تصویر یا PDF (حداکثر ۲۵ مگابایت)"}</span><input type="file" accept=".pdf,.jpg,.jpeg,.png,.mp3,.wav,.m4a,application/pdf,image/jpeg,image/png,audio/mpeg,audio/wav,audio/mp4" className="sr-only" onChange={e=>setFile(e.target.files?.[0]??null)}/></label>
      <button type="button" disabled={busy} onClick={()=>void submit()} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-elf px-4 py-2 text-xs font-bold text-white disabled:opacity-50"><Send size={14}/>{busy?"در حال ارسال...":data.submissionStatus===3?"ارسال نسخه اصلاح‌شده":"ارسال تمرین"}</button>
    </div>}
    {data?.canReview && data.submissionStatus !== 1 && data.submissionStatus !== 4 && <div className="space-y-2 border-t border-border-default pt-3">
      <p className="text-xs font-bold text-content-primary">بررسی مدرس</p>
      <select value={reviewStatus} onChange={e=>setReviewStatus(e.target.value)} className="h-10 w-full rounded-lg border border-border-default bg-surface-muted px-3 text-sm text-content-primary"><option value="4">تأیید تمرین</option><option value="3">درخواست اصلاح</option></select>
      <textarea value={feedback} onChange={e=>setFeedback(e.target.value)} rows={3} className="w-full rounded-lg border border-border-default bg-surface-muted px-3 py-2 text-sm text-content-primary" placeholder="بازخورد و راهنمایی برای هنرجو..."/>
      <button type="button" disabled={busy} onClick={()=>void review()} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-elf px-4 py-2 text-xs font-bold text-white disabled:opacity-50"><ShieldCheck size={14}/>ثبت نتیجه بررسی</button>
    </div>}
    {error&&<p role="alert" className="text-xs text-status-danger">{error}</p>}
    {notice&&<p role="status" className="text-xs text-status-success">{notice}</p>}
    <button type="button" onClick={()=>void load()} className="inline-flex items-center gap-1 text-[11px] text-content-muted hover:text-elf"><RefreshCw size={12}/>تازه‌سازی وضعیت</button>
  </div>;
}
