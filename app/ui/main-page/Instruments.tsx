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
          <div className="home-instrument-gallery mt-24" aria-label="گالری تصویری سازهای چهارباغ">
            <div className="mb-8 flex items-end justify-between gap-5">
              <div>
                <p className="text-[.68rem] tracking-[.2em] text-[#d4ae70]/75">A WORLD OF SOUND</p>
                <h3 className="mt-3 text-2xl font-MorabbaBold text-content-primary sm:text-3xl">هر ساز، یک <span className="text-[#d4ae70]">داستان</span></h3>
              </div>
              <span className="hidden text-xs tracking-widest text-content-muted sm:block">CHARBAGH · INSTRUMENT GALLERY</span>
            </div>
            <div className="home-instrument-gallery-window">
              <div className="home-instrument-gallery-track">
                {[...activeInstruments.filter((instrument) => instrument.imageUrl), ...activeInstruments.filter((instrument) => instrument.imageUrl)].map((instrument, index) => {
                  const imageUrl = instrument.imageUrl
                    ? (/^https?:\\/\\//i.test(instrument.imageUrl) ? instrument.imageUrl : `${API_BASE_URL}${instrument.imageUrl.startsWith("/") ? "" : "/"}${instrument.imageUrl}`)
                    : "";
                  return (
                    <div className="home-instrument-gallery-card" key={`${instrument.id}-gallery-${index}`} aria-hidden={index >= activeInstruments.filter((item) => item.imageUrl).length}>
                      <Image
                        src={imageUrl}
                        alt={index >= activeInstruments.filter((item) => item.imageUrl).length ? "" : instrument.name}
                        width={520}
                        height={640}
                        unoptimized={imageUrl.startsWith("http")}
                      />
                      <div className="home-instrument-gallery-shade" />
                      <div className="home-instrument-gallery-caption">
                        <span className="text-[.65rem] tracking-[.2em] text-[#e2c18c]">{instrument.englishName || "CHARBAGH INSTRUMENTS"}</span>
                        <span className="mt-2 block text-2xl font-MorabbaBold text-white sm:text-3xl">{instrument.name}</span>
                      </div>
                      <span className="home-instrument-gallery-number">{String((index % activeInstruments.filter((item) => item.imageUrl).length) + 1).padStart(2, "0")}</span>
                    </div>
                  );
                })}
              </div>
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
