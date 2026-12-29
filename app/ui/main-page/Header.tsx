import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, Music2, Sparkles } from "lucide-react";
import Navigation from "./Navigation";

const Header = () => (
  <section className="cb-hero relative isolate min-h-[760px] overflow-hidden text-white lg:min-h-[850px]">
    <div className="cb-hero-grain pointer-events-none absolute inset-0" aria-hidden="true" />
    <div className="cb-orbit cb-orbit-one pointer-events-none absolute" aria-hidden="true" />
    <div className="cb-orbit cb-orbit-two pointer-events-none absolute" aria-hidden="true" />
    <div className="relative z-20">
      <Navigation />
      <div className="mx-auto grid min-h-[690px] w-full max-w-[1440px] grid-cols-1 items-center gap-8 px-5 pb-20 pt-10 sm:px-8 lg:min-h-[730px] lg:grid-cols-[1.05fr_.95fr] lg:gap-4 lg:px-14 lg:pb-24 lg:pt-4">
        <div className="cb-hero-copy order-2 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-right">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#d4ae70]/35 bg-[#d4ae70]/10 px-4 py-2 text-xs tracking-wide text-[#e7c994] sm:text-sm"><Sparkles size={15} aria-hidden="true" /><span>خانه‌ای برای کشف صدای درون</span></div>
          <h1 className="max-w-3xl font-MorabbaBold text-[2.65rem] leading-[1.55] text-[#f4efe5] sm:text-5xl lg:text-[4.35rem] lg:leading-[1.48]">هر نغمه،<br /><span className="cb-hero-highlight relative inline-block text-[#d9b477]">آغاز یک زندگی تازه</span></h1>
          <p className="mt-6 max-w-xl text-sm leading-9 text-[#c5cec8] sm:text-base sm:leading-10 lg:text-lg">در چهارباغ، موسیقی فقط آموختن یک ساز نیست؛ سفری‌ست برای شنیدن، تجربه‌کردن و پیدا کردن صدایی که از آنِ خود شماست.</p>
          <div className="mt-9 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center lg:justify-start">
            <Link href="/instruments" className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#d4ae70] px-7 py-3 text-sm font-DanaDemiBold text-[#142b26] shadow-[0_12px_40px_rgba(212,174,112,.18)] transition duration-300 hover:-translate-y-1 hover:bg-[#e5c58e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">کشف ساز دلخواه <ArrowLeft size={18} className="transition-transform group-hover:-translate-x-1" aria-hidden="true" /></Link>
            <Link href="/about" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-3 text-sm font-semibold text-[#e8eee9] transition duration-300 hover:border-[#d4ae70]/70 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4ae70]">داستان چهارباغ</Link>
          </div>
          <div className="mt-12 flex items-center gap-4 text-xs text-[#8fa49a] sm:text-sm"><span className="flex size-9 items-center justify-center rounded-full border border-[#d4ae70]/40 text-[#d4ae70]"><Music2 size={17} aria-hidden="true" /></span><span>آموزش اصولی · همراهی انسانی · تجربه‌ای ماندگار</span></div>
        </div>
        <div className="cb-hero-art order-1 relative mx-auto flex w-full max-w-[560px] items-center justify-center lg:order-2 lg:max-w-none">
          <div className="cb-hero-halo absolute inset-[8%] rounded-full" aria-hidden="true" />
          <div className="cb-hero-ring absolute aspect-square w-[88%] rounded-full border border-[#d4ae70]/20" aria-hidden="true" />
          <div className="cb-hero-ring cb-hero-ring-inner absolute aspect-square w-[70%] rounded-full border border-white/10" aria-hidden="true" />
          <div className="relative z-10 w-full max-w-[520px]"><Image src="/images/vector-dark.svg" alt="تصویرسازی هنری از نوازنده و سازهای موسیقی" width={600} height={698} priority className="h-auto w-full object-contain drop-shadow-[0_35px_70px_rgba(0,0,0,.42)]" /></div>
          <div className="cb-floating-note absolute left-[4%] top-[17%] hidden rounded-2xl border border-white/10 bg-[#18352e]/75 px-4 py-3 shadow-2xl backdrop-blur-md sm:block"><span className="block text-[10px] tracking-[.22em] text-[#d4ae70]">FIND YOUR SOUND</span><span className="mt-1 block font-MorabbaMedium text-lg text-[#f4efe5]">صدای خودت را پیدا کن</span></div>
          <div className="cb-floating-note cb-floating-note-bottom absolute bottom-[13%] right-[1%] hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#18352e]/75 px-4 py-3 shadow-2xl backdrop-blur-md sm:flex"><span className="flex h-8 items-end gap-1">{[12,22,15,28,18,24,10].map((height,index)=><i key={index} className="cb-sound-bar block w-1 rounded-full bg-[#d4ae70]" style={{height:height+"px",animationDelay:(index*.12)+"s"}} />)}</span><span className="text-xs text-[#dce5df]">ریتمی برای زندگی</span></div>
        </div>
      </div>
    </div>
    <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between border-t border-white/10 px-6 py-5 text-[10px] tracking-[.18em] text-[#82968c] sm:px-10 lg:px-14"><span>CHARBAGH MUSIC ACADEMY</span><a href="#charbagh-content" className="group flex items-center gap-2 tracking-normal text-xs text-[#c9d2cc] transition hover:text-[#d4ae70]"><span>ادامه مسیر</span><ArrowUpLeft size={15} className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" /></a><span className="hidden sm:block">01 — DISCOVER</span></div>
  </section>
);
export default Header;
