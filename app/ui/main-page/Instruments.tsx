import Link from "next/link";
import { fetchInstruments } from "@/lib/requests";
import InstrumentCard from "@/app/ui/components/InstrumentCard";
import type { Instrument } from "@/lib/types";

export default async function Instruments() {
  const { instruments } = await fetchInstruments();
  const activeInstruments = (instruments as Instrument[]).filter((instrument) => instrument.isActive);

  return (
    <section className="w-full bg-surface-page py-14 sm:py-20">
      <div className="container mx-auto px-4">
        <div className="mb-9 mx-auto max-w-3xl text-center lg:mb-12">
          <p className="text-sm font-DanaMedium text-elf sm:text-base">آشنایی با سازهای موسیقی</p>
          <h2 className="mt-3 text-2xl font-MorabbaBold leading-relaxed text-content-primary sm:text-4xl md:text-5xl">
            کدام <span className="rounded-xl bg-mango/30 px-2 text-elf dark:text-mango">ساز</span> برای شروع من مناسب است؟
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-content-secondary sm:text-base">
            اگر هنوز ساز مورد علاقه‌تان را انتخاب نکرده‌اید، با سازهای مختلف آشنا شوید و ویژگی‌های هرکدام را بررسی کنید.
          </p>
        </div>

        {activeInstruments.length > 0 ? (
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeInstruments.slice(0, 6).map((instrument) => (
              <InstrumentCard instrument={instrument} key={instrument.id} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-border-default bg-surface-raised px-4 py-10 text-center text-content-muted">
            ساز فعالی برای نمایش وجود ندارد.
          </p>
        )}

        <div className="mt-9 flex justify-center">
          <Link href="/instruments" className="inline-flex items-center justify-center rounded-full bg-mango px-7 py-3 text-sm font-DanaMedium text-content-primary transition hover:-translate-y-0.5 hover:bg-elf hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 dark:bg-elf dark:text-white dark:hover:bg-mango dark:hover:text-content-primary">
            راهنمای انتخاب و مشاهده همه سازها
          </Link>
        </div>
      </div>
    </section>
  );
}
