import Link from "next/link";
import Image from "next/image";
import { API_BASE_URL } from "@/lib/config";
import { fetchInstruments } from "@/lib/requests";
import InstrumentCard from "@/app/ui/components/InstrumentCard";
import type { Instrument } from "@/lib/types";

export default async function Instruments() {
  const { instruments } = await fetchInstruments();
  const activeInstruments = (instruments as Instrument[]).filter((instrument) => instrument.isActive);

  return (
    <section className="home-instruments relative isolate w-full overflow-hidden bg-surface-page py-20 sm:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-16 size-[34rem] rounded-full bg-[#d4ae70]/[0.045] blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-px w-full bg-gradient-to-l from-transparent via-[#d4ae70]/35 to-transparent" />
      <div className="container relative mx-auto px-4">
        <div className="mb-12 flex flex-col gap-6 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="flex items-center gap-3 text-xs font-DanaMedium tracking-[.18em] text-[#d4ae70] sm:text-sm">
              <span className="h-px w-9 bg-[#d4ae70]/70" />
              دنیای سازها · انتخابی برای روح شما
            </p>
            <h2 className="mt-5 text-3xl font-MorabbaBold leading-[1.65] text-content-primary sm:text-5xl md:text-6xl">
              صدای خودت را <span className="text-[#d4ae70]">پیدا کن</span>
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-8 text-content-secondary sm:text-base lg:pb-2">
            هر ساز، جهان تازه‌ای از احساس و روایت است. با سازهای آموزشگاه چهارباغ آشنا شوید و اولین قدم را به سوی صدای دلخواهتان بردارید.
          </p>
        </div>

        {activeInstruments.length > 0 ? (
          <div className="home-instrument-stack mx-auto w-full max-w-4xl">
            {activeInstruments.slice(0, 6).map((instrument, index) => (
              <div
                className="home-instrument-item"
                style={{ ["--stack-index" as string]: index }}
                key={instrument.id}
              >
                <div className="home-instrument-stack-label" aria-hidden="true">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span>{instrument.englishName || "CHARBAGH INSTRUMENTS"}</span>
                </div>
                <InstrumentCard instrument={instrument} />
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-border-default bg-surface-raised px-4 py-10 text-center text-content-muted">
            ساز فعالی برای نمایش وجود ندارد.
          </p>
        )}


        {activeInstruments.some((instrument) => instrument.imageUrl) && (
          <div className="home-instrument-ticker mt-16 border-y border-[#d4ae70]/15 py-5" aria-label="نگاهی به سازهای چهارباغ">
            <div className="home-instrument-ticker-track">
              {[...activeInstruments, ...activeInstruments].map((instrument, index) => {
                const imageUrl = instrument.imageUrl
                  ? (/^https?:\/\//i.test(instrument.imageUrl) ? instrument.imageUrl : `${API_BASE_URL}${instrument.imageUrl.startsWith("/") ? "" : "/"}${instrument.imageUrl}`)
                  : null;
                return (
                  <div className="home-instrument-ticker-item" key={`${instrument.id}-ticker-${index}`}>
                    {imageUrl && <Image src={imageUrl} alt="" width={54} height={54} unoptimized={imageUrl.startsWith("http")} />}
                    <span>{instrument.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-border-default/70 pt-7 sm:flex-row">
          <p className="text-xs tracking-wide text-content-muted">مسیر یادگیری از یک انتخاب الهام‌بخش آغاز می‌شود.</p>
          <Link href="/instruments" className="inline-flex items-center gap-3 rounded-full border border-[#d4ae70]/55 px-7 py-3 text-sm font-DanaMedium text-[#e2c18c] transition duration-300 hover:-translate-y-1 hover:bg-[#d4ae70] hover:text-[#142a23] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#d4ae70]/25">
            راهنمای انتخاب و مشاهده همه سازها <span aria-hidden="true">←</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
