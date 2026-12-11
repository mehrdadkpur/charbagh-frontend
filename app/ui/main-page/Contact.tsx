"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import { API_BASE_URL } from "@/lib/config";

interface ContactForm {
  fullName: string;
  mobile: string;
}

function normalizeDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[\s-]/g, "");
}

export default function Contact() {
  const [fields, setFields] = useState<ContactForm>({ fullName: "", mobile: "" });
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setFields((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const mobile = normalizeDigits(fields.mobile);

    if (!fields.fullName.trim()) {
      toast.error("لطفاً نام و نام خانوادگی خود را وارد کنید.");
      return;
    }
    if (!/^09\d{9}$/.test(mobile)) {
      toast.error("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.");
      return;
    }
    if (submitting) return;

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/Contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ fullName: fields.fullName.trim(), mobile }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const message = payload?.detail || payload?.title || "ثبت درخواست با مشکل مواجه شد. لطفاً دوباره تلاش کنید.";
        throw new Error(message);
      }

      toast.success("درخواست شما ثبت شد؛ در فرصت مناسب با شما تماس می‌گیریم.");
      setFields({ fullName: "", mobile: "" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "خطا در ارسال درخواست.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden bg-elf dark:bg-surface-page">
      <Image src="/images/shapes/wave-5.png" alt="" width={1920} height={169} className="block w-full dark:hidden" />
      <Image src="/images/shapes/wave-5-dark-2.png" alt="" width={1920} height={169} className="hidden w-full dark:block" />
      <div className="container mx-auto px-4 py-14 sm:py-20">
        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center gap-8 rounded-[2rem] border border-white/15 bg-white/10 px-5 py-9 shadow-xl backdrop-blur-sm sm:px-10 sm:py-12">
          <div className="max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-mango/40 bg-mango/10 px-4 py-1.5 text-sm font-DanaMedium text-mango">مشاوره و راهنمایی</span>
            <h2 className="mt-5 text-2xl font-DanaDemiBold leading-relaxed text-white dark:text-content-primary md:text-3xl lg:text-4xl">
              برای آشنایی بیشتر با دوره‌ها و انتخاب مسیر یادگیری موسیقی، درخواست تماس خود را ثبت کنید.
            </h2>
            <p className="mt-4 text-sm leading-8 text-white/80 dark:text-content-secondary sm:text-base">
              نام و شماره موبایل خود را وارد کنید تا کارشناسان آموزشگاه با شما تماس بگیرند.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid w-full max-w-3xl grid-cols-1 items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
            <label className="block w-full">
              <span className="mb-2 block text-right text-xs font-DanaMedium text-white/85 dark:text-content-secondary">نام و نام خانوادگی</span>
              <input
                name="fullName"
                type="text"
                autoComplete="name"
                value={fields.fullName}
                onChange={handleChange}
                required
                maxLength={120}
                placeholder="نام شما"
                className="h-14 w-full rounded-2xl border border-white/20 bg-surface-raised px-5 text-base text-content-primary outline-none transition placeholder:text-content-muted focus:border-mango focus:ring-4 focus:ring-mango/15"
              />
            </label>
            <label className="block w-full">
              <span className="mb-2 block text-right text-xs font-DanaMedium text-white/85 dark:text-content-secondary">شماره موبایل</span>
              <input
                name="mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                dir="ltr"
                value={fields.mobile}
                onChange={handleChange}
                required
                maxLength={13}
                placeholder="09123456789"
                className="h-14 w-full rounded-2xl border border-white/20 bg-surface-raised px-5 text-left text-base text-content-primary outline-none transition placeholder:text-content-muted focus:border-mango focus:ring-4 focus:ring-mango/15"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="h-14 rounded-2xl bg-mango px-8 font-DanaDemiBold text-content-primary shadow-sm transition hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-mango/30 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-elf dark:text-white dark:hover:bg-mango dark:hover:text-content-primary"
            >
              {submitting ? "در حال ارسال..." : "درخواست تماس"}
            </button>
          </form>
        </div>
        <Image src="/images/Music-2.png" alt="" width={300} height={300} className="pointer-events-none absolute right-5 top-10 hidden w-1/4 rotate-12 opacity-10 lg:block" />
      </div>
      <Image src="/images/shapes/footer-1.png" alt="" width={1920} height={134} className="w-full" />
    </section>
  );
}
