"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { apiFetch, apiFetchBlob } from "@/lib/apiFetch";
import { CalendarDays, Download, GraduationCap, Music2, Users } from "lucide-react";
import { jalaaliMonthLength, toGregorian } from "jalaali-js";

type Assignment = { id:string; studentId:string; studentName:string; studentCode:string; instrumentName:string; bookTitle:string; status:number; startDate:string; endDate:string|null; sessionCount:number; scheduledSessionCount:number };
type Session = { id:string; lessonAssignmentId:string; sessionDate:string; startTime:string; endTime:string; durationMinutes:number; studentId:string; studentName:string; studentCode:string; instrumentName:string; bookTitle:string; status:number; attendanceStatus:number|null; checkInAt:string|null; checkOutAt:string|null; practiceCount:number; lessonContentCount:number; evaluationId:string|null; evaluationScore:number|null; evaluationPracticeStatus:number|null; evaluationStrengths:string|null; evaluationWeaknesses:string|null; evaluationTeacherComment:string|null };
type CardexDetails = { id:string; status:number; completedAtUtc:string|null; sessionFee:number|null; Actual:{checkInAt:string|null;checkOutAt:string|null;attendanceStatus:number|null}; Evaluation:{score:number|null;strengths:string|null;weaknesses:string|null;teacherComment:string|null}|null; LessonContents:Array<{id:string;bookItemTitle:string;fromReference:string|null;toReference:string|null;teacherNote:string|null}>; PracticeAssignments:Array<{id:string;bookItemTitle:string;instruction:string|null;submissionStatus:number}>; Invoice:{totalAmount:number;paidAmount:number;remainingAmount:number}|null; };
type Practice = { id:string; lessonSessionId:string; studentId:string; studentName:string; instrumentName:string; sessionDate:string; title:string; instruction:string; dueDate:string; priority:number; submissionStatus:number; submittedAt:string|null; teacherFeedback:string|null; reviewedAt:string|null; attachmentOriginalName:string|null; attachmentSizeBytes:number|null };
type TeacherProfile = { id:string; personnelCode:string; employmentDate:string; education:number|null; experienceYears:number|null; biography:string|null; status:number; firstName:string; lastName:string; instruments:Array<{instrumentId:string;instrumentName:string;teachingLevel:number;startTeachingDate:string|null}> };

function dateLabel(value:string) {
  const date = new Date(value.length===10 ? value+"T00:00:00" : value);
  return new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",dateStyle:"medium"}).format(date);
}
function dateTimeLabel(date:string,time:string) { return dateLabel(date)+" · "+(time||"").slice(0,5); }
function statusLabel(status:number) { return ({1:"برنامه‌ریزی‌شده",2:"برگزارشده",3:"لغوشده",4:"غیبت هنرجو",5:"غیبت مدرس"} as Record<number,string>)[status]??"نامشخص"; }
function Surface({children}:{children:ReactNode}) { return <section className="rounded-2xl border border-border-default bg-surface-raised p-5">{children}</section>; }
function Message({children,danger=false}:{children:ReactNode;danger?:boolean}) { return <p role={danger?"alert":undefined} className={danger?"rounded-xl border border-status-danger/30 bg-status-danger-bg p-4 text-sm text-status-danger":"rounded-xl border border-dashed border-border-default p-8 text-center text-sm text-content-muted"}>{children}</p>; }

export function TeacherStudentsPage() {
  const [assignments,setAssignments]=useState<Assignment[]>([]);
  const [search,setSearch]=useState("");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const load=useCallback(async()=>{setLoading(true);setError("");try{setAssignments(await apiFetch<Assignment[]>("/api/LessonAssignments/teacher-mine"));}catch(e){setError(e instanceof Error?e.message:"دریافت هنرجویان ناموفق بود.");}finally{setLoading(false);}},[]);
  useEffect(()=>{void load();},[load]);
  const students=useMemo(()=>{
    const grouped=new Map<string,{studentId:string;name:string;code:string;instruments:Set<string>;books:Set<string>;assignments:number;sessions:number;upcoming:number}>();
    assignments.forEach(a=>{const item=grouped.get(a.studentId)??{studentId:a.studentId,name:a.studentName,code:a.studentCode,instruments:new Set<string>(),books:new Set<string>(),assignments:0,sessions:0,upcoming:0};item.instruments.add(a.instrumentName);item.books.add(a.bookTitle);item.assignments++;item.sessions+=a.sessionCount;item.upcoming+=a.scheduledSessionCount;grouped.set(a.studentId,item);});
    const term=search.trim().toLocaleLowerCase();
    return Array.from(grouped.values()).filter(s=>!term||(s.name+" "+s.code+" "+Array.from(s.instruments).join(" ")).toLocaleLowerCase().includes(term));
  },[assignments,search]);
  return <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-7 sm:px-6">
    <header><p className="text-sm font-semibold text-elf">هنرجویان من</p><h2 className="mt-2 text-2xl font-extrabold">فهرست هنرجویان</h2><p className="mt-2 text-sm text-content-muted">فقط هنرجویانی نمایش داده می‌شوند که تخصیص آموزشی آن‌ها به شما تعلق دارد.</p></header>
    <div className="flex items-center gap-3 rounded-xl border border-border-default bg-surface-raised p-3"><Users size={18} className="text-content-muted"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="جست‌وجوی نام، کد هنرجویی یا ساز" className="min-h-10 min-w-0 flex-1 bg-transparent text-sm outline-none"/></div>
    {error&&<Message danger>{error}</Message>}
    {loading?<p className="py-10 text-center text-sm text-content-muted">در حال بارگذاری...</p>:students.length===0?<Message>هنرجویی در تخصیص‌های شما پیدا نشد.</Message>:<section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{students.map(s=><article key={s.studentId} className="rounded-2xl border border-border-default bg-surface-raised p-5"><div className="flex items-start gap-3"><span className="flex size-11 items-center justify-center rounded-xl bg-elf/10 text-elf"><GraduationCap size={21}/></span><div><h3 className="font-extrabold">{s.name}</h3><p className="mt-1 text-xs text-content-muted">کد هنرجویی: {s.code}</p></div></div><div className="mt-4 space-y-2 text-sm"><p><span className="text-content-muted">سازها: </span>{Array.from(s.instruments).join("، ")}</p><p><span className="text-content-muted">کتاب‌ها: </span>{Array.from(s.books).join("، ")}</p></div><div className="mt-4 grid grid-cols-3 gap-2">{[[s.assignments,"تخصیص"],[s.sessions,"جلسه"],[s.upcoming,"برنامه‌ریزی‌شده"]].map(([value,label])=><div key={String(label)} className="rounded-xl bg-surface-subtle p-3 text-center"><p className="text-lg font-extrabold">{Number(value).toLocaleString("fa-IR")}</p><p className="mt-1 text-[10px] text-content-muted">{label}</p></div>)}</div></article>)}</section>}
  </main>;
}

type PlacementCalendarItem = {
  id:string; startAtUtc:string; endAtUtc:string; status:number; studentName:string;
  instrumentName:string; classroomName:string; assessedLevel:number|null;
};
function tehranDateKey(value:string) {
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tehran",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date(value));
  const get=(type:string)=>parts.find(x=>x.type===type)?.value??"";
  return get("year")+"-"+get("month")+"-"+get("day");
}
function tehranTime(value:string) {
  return new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",hour:"2-digit",minute:"2-digit"}).format(new Date(value));
}
function currentJalaliParts() {
  const parts=new Intl.DateTimeFormat("en-US-u-ca-persian",{timeZone:"Asia/Tehran",year:"numeric",month:"numeric",day:"numeric"}).formatToParts(new Date());
  const get=(type:string)=>Number(parts.find(x=>x.type===type)?.value);
  return {year:get("year"),month:get("month"),day:get("day")};
}
function jalaliIsoDay(year:number,month:number,day:number) {
  const g=toGregorian(year,month,day);
  return g.gy+"-"+String(g.gm).padStart(2,"0")+"-"+String(g.gd).padStart(2,"0");
}
export function TeacherSchedulePage() {
  const [sessions,setSessions]=useState<Session[]>([]);
  const [placements,setPlacements]=useState<PlacementCalendarItem[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const initialJalali=currentJalaliParts();
  const [month,setMonth]=useState(()=>({year:initialJalali.year,month:initialJalali.month}));
  const [selectedDate,setSelectedDate]=useState(()=>jalaliIsoDay(initialJalali.year,initialJalali.month,initialJalali.day));
  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try{
      const [lessonItems,placementItems]=await Promise.all([
        apiFetch<Session[]>("/api/LessonSessions/teacher-mine"),
        apiFetch<PlacementCalendarItem[]>("/api/PlacementSessions/teacher-mine")
      ]);
      setSessions(lessonItems);setPlacements(placementItems);
    }catch(e){setError(e instanceof Error?e.message:"دریافت تقویم مدرس ناموفق بود.");}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{void load();},[load]);
  const days=useMemo(()=>{
    const first=toGregorian(month.year,month.month,1);
    const offset=(new Date(first.gy,first.gm-1,first.gd).getDay()+1)%7;
    const count=jalaaliMonthLength(month.year,month.month);
    return [...Array(offset).fill(null),...Array.from({length:count},(_,i)=>({key:jalaliIsoDay(month.year,month.month,i+1),day:i+1}))];
  },[month]);
  const selectedLesson=sessions.filter(x=>x.sessionDate.slice(0,10)===selectedDate);
  const selectedPlacement=placements.filter(x=>tehranDateKey(x.startAtUtc)===selectedDate);
  const lessonCountByDay=(day:string)=>sessions.filter(x=>x.sessionDate.slice(0,10)===day).length;
  const placementCountByDay=(day:string)=>placements.filter(x=>tehranDateKey(x.startAtUtc)===day).length;
  const monthLabel=new Intl.DateTimeFormat("fa-IR-u-ca-persian",{timeZone:"Asia/Tehran",year:"numeric",month:"long"}).format(new Date(jalaliIsoDay(month.year,month.month,15)+"T12:00:00+03:30"));
  const changeMonth=(delta:number)=>setMonth(value=>{
    const total=value.year*12+(value.month-1)+delta;
    return {year:Math.floor(total/12),month:((total%12)+12)%12+1};
  });
  const placementLabel=(status:number)=>({1:"تعیین سطح · برنامه‌ریزی‌شده",2:"تعیین سطح · در انتظار بررسی",3:"تعیین سطح · تأییدشده",4:"تعیین سطح · نیازمند اصلاح",5:"تعیین سطح · لغوشده",6:"تعیین سطح · عدم حضور"} as Record<number,string>)[status]??"تعیین سطح";
  return <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-7 sm:px-6">
    <header><p className="text-sm font-semibold text-elf">برنامه آموزشی</p><h2 className="mt-2 text-2xl font-extrabold">تقویم مدرس</h2><p className="mt-2 text-sm text-content-muted">جلسات آموزشی و تعیین سطح رایگان در یک تقویم یکپارچه نمایش داده می‌شوند.</p></header>
    {error&&<Message danger>{error}</Message>}
    {loading?<p className="py-10 text-center text-sm text-content-muted">در حال دریافت تقویم...</p>:<>
      <Surface>
        <div className="mb-4 flex items-center justify-between gap-3"><button type="button" onClick={()=>changeMonth(-1)} className="rounded-lg border border-border-default px-3 py-2 text-sm">ماه قبل</button><h3 className="font-extrabold">{monthLabel}</h3><button type="button" onClick={()=>changeMonth(1)} className="rounded-lg border border-border-default px-3 py-2 text-sm">ماه بعد</button></div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-content-muted">{["شنبه","یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه","جمعه"].map(x=><div key={x} className="py-2">{x}</div>)}</div>
        <div className="grid grid-cols-7 gap-1">{days.map((day,index)=>day===null?<div key={"blank-"+index} className="min-h-16 rounded-lg bg-surface-subtle/40 sm:min-h-24"/>:<button key={day.key} type="button" onClick={()=>setSelectedDate(day.key)} className={`min-h-16 rounded-lg border p-1 text-right transition sm:min-h-24 sm:p-2 ${selectedDate===day.key?"border-elf bg-elf/10 ring-1 ring-elf":"border-border-default bg-surface-page hover:bg-surface-subtle"}`}><span className="text-xs font-bold">{day.day.toLocaleString("fa-IR")}</span><div className="mt-2 flex flex-wrap gap-1">{lessonCountByDay(day.key)>0&&<span className="rounded-full bg-elf px-1.5 py-0.5 text-[9px] text-white">{lessonCountByDay(day.key).toLocaleString("fa-IR")} آموزشی</span>}{placementCountByDay(day.key)>0&&<span className="rounded-full bg-sky-600 px-1.5 py-0.5 text-[9px] text-white">{placementCountByDay(day.key).toLocaleString("fa-IR")} تعیین سطح</span>}</div></button>)}</div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-content-muted"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-elf"/>جلسه آموزشی</span><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-sky-600"/>جلسه تعیین سطح رایگان</span></div>
      </Surface>
      <section className="space-y-3"><div className="flex items-center justify-between"><h3 className="font-extrabold">برنامه روز انتخاب‌شده</h3><span className="text-xs text-content-muted">{new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",dateStyle:"full"}).format(new Date(selectedDate+"T12:00:00+03:30"))}</span></div>
        {selectedLesson.length===0&&selectedPlacement.length===0?<Message>برای این روز جلسه‌ای برنامه‌ریزی نشده است.</Message>:<div className="space-y-3">
          {selectedLesson.map(s=><article key={"lesson-"+s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-elf/20 bg-surface-raised p-4"><div><span className="text-[11px] font-bold text-elf">جلسه آموزشی</span><h4 className="mt-1 font-bold">{s.studentName}</h4><p className="mt-1 text-sm text-content-secondary">{dateTimeLabel(s.sessionDate,s.startTime)} تا {s.endTime.slice(0,5)}</p><p className="mt-1 text-xs text-content-muted">{s.instrumentName} · {s.bookTitle} · {s.durationMinutes} دقیقه</p></div><span className="rounded-full bg-elf/10 px-3 py-1.5 text-xs font-semibold text-elf">{statusLabel(s.status)}</span></article>)}
          {selectedPlacement.map(p=><article key={"placement-"+p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-600/20 bg-surface-raised p-4"><div><span className="text-[11px] font-bold text-sky-700">جلسه تعیین سطح رایگان</span><h4 className="mt-1 font-bold">{p.studentName}</h4><p className="mt-1 text-sm text-content-secondary">{tehranTime(p.startAtUtc)} تا {tehranTime(p.endAtUtc)}</p><p className="mt-1 text-xs text-content-muted">{p.instrumentName} · اتاق {p.classroomName}</p></div><span className="rounded-full bg-sky-600/10 px-3 py-1.5 text-xs font-semibold text-sky-700">{placementLabel(p.status)}</span></article>)}
        </div>}
      </section>
    </>}
  </main>;
}

type AttendanceDraft={status:number;checkInAt:string;checkOutAt:string;note:string};
export function TeacherSessionsPage() {
  const [sessions,setSessions]=useState<Session[]>([]);const [drafts,setDrafts]=useState<Record<string,AttendanceDraft>>({});const [loading,setLoading]=useState(true);const [busy,setBusy]=useState("");const [error,setError]=useState("");
  const [cardexes,setCardexes]=useState<Record<string,CardexDetails>>({});const [expandedCardex,setExpandedCardex]=useState("");const [cardexBusy,setCardexBusy]=useState("");
  const load=useCallback(async()=>{setLoading(true);setError("");try{setSessions(await apiFetch<Session[]>("/api/LessonSessions/teacher-mine"));}catch(e){setError(e instanceof Error?e.message:"دریافت جلسات ناموفق بود.");}finally{setLoading(false);}},[]);
  useEffect(()=>{void load();},[load]);
  const draftFor=(id:string):AttendanceDraft=>drafts[id]??{status:1,checkInAt:"",checkOutAt:"",note:""};
  const updateDraft=(id:string,patch:Partial<AttendanceDraft>)=>setDrafts(current=>({...current,[id]:{...draftFor(id),...patch}}));
  async function saveAttendance(session:Session){const d=draftFor(session.id);if((d.status===1||d.status===3)&&(!d.checkInAt||!d.checkOutAt)){setError("برای وضعیت حاضر یا با تأخیر، زمان ورود و خروج را وارد کنید.");return;}setBusy(session.id);setError("");try{await apiFetch("/api/Attendances/session/"+session.id+"/record",{method:"PUT",body:JSON.stringify({status:d.status,checkInAt:d.checkInAt?new Date(d.checkInAt).toISOString():null,checkOutAt:d.checkOutAt?new Date(d.checkOutAt).toISOString():null,reason:null,note:d.note||null})});await load();}catch(e){setError(e instanceof Error?e.message:"ثبت حضور و غیاب ناموفق بود.");}finally{setBusy("");}}
  async function action(session:Session,kind:"complete"|"student-absent"|"teacher-absent"){setBusy(session.id);setError("");try{await apiFetch("/api/LessonSessions/"+session.id+"/"+kind,{method:"PATCH"});await load();}catch(e){setError(e instanceof Error?e.message:"ثبت عملیات جلسه ناموفق بود.");}finally{setBusy("");}}
  async function toggleCardex(session:Session){if(expandedCardex===session.id){setExpandedCardex("");return;}setExpandedCardex(session.id);if(cardexes[session.id])return;setCardexBusy(session.id);setError("");try{const data=await apiFetch<CardexDetails>("/api/LessonCardexes/session/"+session.id);setCardexes(current=>({...current,[session.id]:data}));}catch(e){setExpandedCardex("");setError(e instanceof Error?e.message:"دریافت کارتکس جلسه ناموفق بود.");}finally{setCardexBusy("");}}
  return <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-7 sm:px-6"><header><p className="text-sm font-semibold text-elf">مدیریت جلسات</p><h2 className="mt-2 text-2xl font-extrabold">جلسات آموزشی من</h2><p className="mt-2 text-sm text-content-muted">ثبت حضور و غیاب، گزارش غیبت و تکمیل جلسه از این بخش انجام می‌شود.</p></header>{error&&<Message danger>{error}</Message>}{loading?<p className="py-10 text-center text-sm text-content-muted">در حال بارگذاری...</p>:sessions.length===0?<Message>جلسه‌ای برای نمایش وجود ندارد.</Message>:<div className="space-y-4">{sessions.map(s=>{const d=draftFor(s.id);const canEditSession=s.status===1;const canComplete=canEditSession&&(s.attendanceStatus===1||s.attendanceStatus===3);return <article key={s.id} className="rounded-2xl border border-border-default bg-surface-raised p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold">{s.studentName}</h3><p className="mt-1 text-sm text-content-secondary">{dateTimeLabel(s.sessionDate,s.startTime)} تا {s.endTime.slice(0,5)}</p><p className="mt-1 text-xs text-content-muted">{s.instrumentName} · {s.bookTitle}</p></div><span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs">{statusLabel(s.status)}</span></div><div className="mt-4 grid gap-3 rounded-xl bg-surface-subtle p-4 sm:grid-cols-2 lg:grid-cols-4"><label className="text-xs font-semibold">وضعیت حضور<select value={d.status} onChange={e=>updateDraft(s.id,{status:Number(e.target.value)})} className="mt-2 min-h-10 w-full rounded-lg border border-border-default bg-surface-raised px-2 text-sm"><option value={1}>حاضر</option><option value={3}>با تأخیر</option><option value={2}>غایب</option><option value={4}>موجه</option></select></label><label className="text-xs font-semibold">زمان ورود<input type="datetime-local" value={d.checkInAt} onChange={e=>updateDraft(s.id,{checkInAt:e.target.value})} className="mt-2 min-h-10 w-full rounded-lg border border-border-default bg-surface-raised px-2 text-sm"/></label><label className="text-xs font-semibold">زمان خروج<input type="datetime-local" value={d.checkOutAt} onChange={e=>updateDraft(s.id,{checkOutAt:e.target.value})} className="mt-2 min-h-10 w-full rounded-lg border border-border-default bg-surface-raised px-2 text-sm"/></label><label className="text-xs font-semibold">یادداشت<input value={d.note} onChange={e=>updateDraft(s.id,{note:e.target.value})} className="mt-2 min-h-10 w-full rounded-lg border border-border-default bg-surface-raised px-2 text-sm" placeholder="اختیاری"/></label></div><div className="mt-4 flex flex-wrap gap-2"><button disabled={busy===s.id||!canEditSession} onClick={()=>void saveAttendance(s)} className="rounded-xl bg-elf px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">ثبت حضور و غیاب</button><button disabled={busy===s.id||!canComplete} onClick={()=>void action(s,"complete")} className="rounded-xl border border-border-default px-4 py-2.5 text-xs font-semibold disabled:opacity-40">تکمیل جلسه</button><button disabled={busy===s.id||!canEditSession} onClick={()=>void action(s,"student-absent")} className="rounded-xl border border-border-default px-4 py-2.5 text-xs font-semibold disabled:opacity-40">ثبت غیبت هنرجو</button><button disabled={busy===s.id||!canEditSession} onClick={()=>void action(s,"teacher-absent")} className="rounded-xl border border-border-default px-4 py-2.5 text-xs font-semibold disabled:opacity-40">ثبت غیبت مدرس</button></div><p className="mt-3 text-xs text-content-muted">حضور فعلی: {s.attendanceStatus===null?"ثبت نشده":({1:"حاضر",2:"غایب",3:"با تأخیر",4:"موجه"} as Record<number,string>)[s.attendanceStatus]??"نامشخص"} · تمرین‌ها: {s.practiceCount} · محتوای جلسه: {s.lessonContentCount}</p></article>;})}</div>}</main>;
}

export function TeacherPracticesPage() {
  const [items,setItems]=useState<Practice[]>([]);const [feedback,setFeedback]=useState<Record<string,string>>({});const [loading,setLoading]=useState(true);const [busy,setBusy]=useState("");const [error,setError]=useState("");
  const load=useCallback(async()=>{setLoading(true);setError("");try{setItems(await apiFetch<Practice[]>("/api/PracticeAssignments/teacher-mine"));}catch(e){setError(e instanceof Error?e.message:"دریافت تمرین‌ها ناموفق بود.");}finally{setLoading(false);}},[]);
  useEffect(()=>{void load();},[load]);
  async function review(item:Practice,status:3|4){setBusy(item.id);setError("");try{await apiFetch("/api/PracticeAssignments/"+item.id+"/review",{method:"POST",body:JSON.stringify({status,feedback:feedback[item.id]||null})});await load();}catch(e){setError(e instanceof Error?e.message:"ثبت ارزیابی تمرین ناموفق بود.");}finally{setBusy("");}}
  async function downloadSubmission(item:Practice){
    setBusy(item.id);setError("");
    try{
      const blob=await apiFetchBlob("/api/PracticeAssignments/"+item.id+"/submission-file");
      const url=URL.createObjectURL(blob);
      const anchor=document.createElement("a");
      anchor.href=url;
      anchor.download=item.attachmentOriginalName||"practice-submission";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    }catch(e){setError(e instanceof Error?e.message:"دریافت فایل تمرین ناموفق بود.");}
    finally{setBusy("");}
  }
  return <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-7 sm:px-6"><header><p className="text-sm font-semibold text-elf">پیگیری تمرین‌ها</p><h2 className="mt-2 text-2xl font-extrabold">تمرین‌های هنرجویان من</h2><p className="mt-2 text-sm text-content-muted">تمرین‌های ارسال‌شده را بررسی و نتیجه را برای هنرجو ثبت کنید.</p></header>{error&&<Message danger>{error}</Message>}{loading?<p className="py-10 text-center text-sm text-content-muted">در حال بارگذاری...</p>:items.length===0?<Message>تمرینی برای تخصیص‌های شما ثبت نشده است.</Message>:<div className="space-y-3">{items.map(item=><article key={item.id} className="rounded-2xl border border-border-default bg-surface-raised p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold">{item.title}</h3><p className="mt-1 text-sm text-content-secondary">{item.studentName} · {item.instrumentName}</p><p className="mt-1 text-xs text-content-muted">جلسه: {dateLabel(item.sessionDate)} · مهلت: {dateLabel(item.dueDate)}</p></div><span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs">{({1:"ارسال‌نشده",2:"ارسال‌شده",3:"نیازمند اصلاح",4:"تأییدشده"} as Record<number,string>)[item.submissionStatus]??"نامشخص"}</span></div><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-content-secondary">{item.instruction}</p>{item.attachmentOriginalName&&<div className="mt-3 flex flex-wrap items-center gap-3"><span className="text-xs text-content-muted">پیوست: {item.attachmentOriginalName}</span>{item.submissionStatus!==1&&<button type="button" disabled={busy===item.id} onClick={()=>void downloadSubmission(item)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-default px-3 py-2 text-xs font-semibold text-content-primary transition hover:bg-surface-subtle disabled:opacity-50"><Download size={15}/>{busy===item.id?"در حال دریافت...":"دریافت فایل ارسالی"}</button>}</div>}{item.submissionStatus===2&&<div className="mt-4 space-y-3"><textarea value={feedback[item.id]??""} onChange={e=>setFeedback(current=>({...current,[item.id]:e.target.value}))} rows={3} placeholder="بازخورد برای هنرجو (اختیاری)" className="w-full rounded-xl border border-border-default bg-surface-subtle p-3 text-sm"/><div className="flex flex-wrap gap-2"><button disabled={busy===item.id} onClick={()=>void review(item,4)} className="rounded-xl bg-elf px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">تأیید تمرین</button><button disabled={busy===item.id} onClick={()=>void review(item,3)} className="rounded-xl border border-border-default px-4 py-2.5 text-xs font-semibold disabled:opacity-50">درخواست اصلاح</button></div></div>}{item.teacherFeedback&&<p className="mt-3 rounded-xl bg-surface-subtle p-3 text-sm text-content-secondary">بازخورد ثبت‌شده: {item.teacherFeedback}</p>}</article>)}</div>}</main>;
}

export function TeacherEvaluationsPage() {
  const [sessions,setSessions]=useState<Session[]>([]);const [drafts,setDrafts]=useState<Record<string,{status:number;score:string;strengths:string;weaknesses:string;comment:string}>>({});const [loading,setLoading]=useState(true);const [busy,setBusy]=useState("");const [error,setError]=useState("");
  const load=useCallback(async()=>{setLoading(true);setError("");try{setSessions(await apiFetch<Session[]>("/api/LessonSessions/teacher-mine"));}catch(e){setError(e instanceof Error?e.message:"دریافت ارزیابی‌ها ناموفق بود.");}finally{setLoading(false);}},[]);
  useEffect(()=>{void load();},[load]);
  const draftFor=(session:Session)=>drafts[session.id]??{status:session.evaluationPracticeStatus??4,score:session.evaluationScore===null?"":String(session.evaluationScore),strengths:session.evaluationStrengths??"",weaknesses:session.evaluationWeaknesses??"",comment:session.evaluationTeacherComment??""};
  const patch=(session:Session,value:Partial<{status:number;score:string;strengths:string;weaknesses:string;comment:string}>)=>setDrafts(current=>({...current,[session.id]:{...draftFor(session),...value}}));
  async function save(session:Session){const d=draftFor(session);const score=d.score.trim()===""?null:Number(d.score);if(score!==null&&(!Number.isInteger(score)||score<0||score>100)){setError("نمره باید عدد صحیح بین صفر تا صد باشد.");return;}setBusy(session.id);setError("");try{if(session.evaluationId)await apiFetch("/api/Evaluations/"+session.evaluationId,{method:"PUT",body:JSON.stringify({id:session.evaluationId,practiceStatus:d.status,score,strengths:d.strengths||null,weaknesses:d.weaknesses||null,teacherComment:d.comment||null})});else await apiFetch("/api/Evaluations",{method:"POST",body:JSON.stringify({lessonSessionId:session.id,practiceStatus:d.status,score,strengths:d.strengths||null,weaknesses:d.weaknesses||null,teacherComment:d.comment||null})});await load();}catch(e){setError(e instanceof Error?e.message:"ثبت ارزیابی ناموفق بود.");}finally{setBusy("");}}
  const evaluableSessions = sessions.filter(session => session.status === 2);
  return <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-7 sm:px-6"><header><p className="text-sm font-semibold text-elf">ارزیابی آموزشی</p><h2 className="mt-2 text-2xl font-extrabold">ارزیابی جلسات من</h2><p className="mt-2 text-sm text-content-muted">وضعیت تمرین و بازخورد آموزشی را ثبت یا به‌روزرسانی کنید.</p></header>{error&&<Message danger>{error}</Message>}{loading?<p className="py-10 text-center text-sm text-content-muted">در حال بارگذاری...</p>:evaluableSessions.length===0?<Message>جلسه تکمیل‌شده‌ای برای ارزیابی وجود ندارد.</Message>:<div className="space-y-4">{evaluableSessions.map(s=>{const d=draftFor(s);return <article key={s.id} className="rounded-2xl border border-border-default bg-surface-raised p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold">{s.studentName}</h3><p className="mt-1 text-xs text-content-muted">{dateTimeLabel(s.sessionDate,s.startTime)} · {s.instrumentName} · {s.bookTitle}</p></div><span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs">{s.evaluationId?"ارزیابی ثبت‌شده · نمره "+(s.evaluationScore??"—"):"بدون ارزیابی"}</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold">وضعیت تمرین<select value={d.status} onChange={e=>patch(s,{status:Number(e.target.value)})} className="mt-2 min-h-10 w-full rounded-lg border border-border-default bg-surface-subtle px-3 text-sm"><option value={1}>تعیین‌نشده</option><option value={2}>تکمیل‌نشده</option><option value={3}>تاحدی تکمیل‌شده</option><option value={4}>تکمیل‌شده</option></select></label><label className="text-xs font-semibold">نمره از ۱۰۰<input type="number" min="0" max="100" step="1" value={d.score} onChange={e=>patch(s,{score:e.target.value})} className="mt-2 min-h-10 w-full rounded-lg border border-border-default bg-surface-subtle px-3 text-sm" placeholder="اختیاری"/></label><label className="text-xs font-semibold">نقاط قوت<textarea rows={2} value={d.strengths} onChange={e=>patch(s,{strengths:e.target.value})} className="mt-2 w-full rounded-lg border border-border-default bg-surface-subtle p-3 text-sm"/></label><label className="text-xs font-semibold">موارد نیازمند تمرین<textarea rows={2} value={d.weaknesses} onChange={e=>patch(s,{weaknesses:e.target.value})} className="mt-2 w-full rounded-lg border border-border-default bg-surface-subtle p-3 text-sm"/></label><label className="text-xs font-semibold sm:col-span-2">نظر مدرس<textarea rows={2} value={d.comment} onChange={e=>patch(s,{comment:e.target.value})} className="mt-2 w-full rounded-lg border border-border-default bg-surface-subtle p-3 text-sm"/></label></div><button disabled={busy===s.id} onClick={()=>void save(s)} className="mt-4 rounded-xl bg-elf px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{busy===s.id?"در حال ثبت...":s.evaluationId?"به‌روزرسانی ارزیابی":"ثبت ارزیابی"}</button></article>;})}</div>}</main>;
}

export function TeacherProfilePage() {
  const [profile,setProfile]=useState<TeacherProfile|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
  useEffect(()=>{let active=true;apiFetch<TeacherProfile>("/api/Teachers/mine").then(value=>{if(active)setProfile(value);}).catch(e=>{if(active)setError(e instanceof Error?e.message:"دریافت پروفایل مدرس ناموفق بود.");}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
  return <main dir="rtl" className="mx-auto w-full max-w-5xl space-y-6 px-4 py-7 sm:px-6"><header><p className="text-sm font-semibold text-elf">اطلاعات حرفه‌ای</p><h2 className="mt-2 text-2xl font-extrabold">پروفایل مدرس</h2><p className="mt-2 text-sm text-content-muted">اطلاعات حرفه‌ای ثبت‌شده در پرونده آموزشگاه.</p></header>{error&&<Message danger>{error}</Message>}{loading?<p className="py-10 text-center text-sm text-content-muted">در حال بارگذاری...</p>:!profile?<Message>پروفایل مدرس پیدا نشد.</Message>:<Surface><div className="flex items-center gap-3"><span className="flex size-12 items-center justify-center rounded-xl bg-elf/10 text-elf"><GraduationCap size={24}/></span><div><h3 className="font-extrabold">{profile.firstName} {profile.lastName}</h3><p className="mt-1 text-xs text-content-muted">کد پرسنلی: {profile.personnelCode}</p></div></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-surface-subtle p-4"><p className="text-xs text-content-muted">تاریخ شروع همکاری</p><p className="mt-2 font-bold">{dateLabel(profile.employmentDate)}</p></div><div className="rounded-xl bg-surface-subtle p-4"><p className="text-xs text-content-muted">سابقه تدریس</p><p className="mt-2 font-bold">{profile.experienceYears??"ثبت نشده"} سال</p></div></div><div className="mt-5"><h3 className="font-bold">سازها و سطح تدریس</h3><div className="mt-3 flex flex-wrap gap-2">{profile.instruments.map(item=><span key={item.instrumentId} className="inline-flex items-center gap-2 rounded-xl bg-surface-subtle px-3 py-2 text-sm"><Music2 size={15} className="text-elf"/>{item.instrumentName} · سطح {item.teachingLevel}</span>)}</div></div>{profile.biography&&<div className="mt-5"><h3 className="font-bold">معرفی حرفه‌ای</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-content-secondary">{profile.biography}</p></div>}</Surface>}</main>;
}
