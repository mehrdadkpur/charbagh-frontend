import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Music2 } from "lucide-react";
import Navigation from "./Navigation";

const Header = () => {
  return (
    <section className="w-full bg-surface-subtle">
      <div className="relative w-full overflow-hidden bg-elf dark:bg-greenDark">
        <div className="pointer-events-none absolute -left-24 top-24 size-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -left-10 top-40 size-52 rounded-full border border-white/10" />

        <div className="relative z-10 flex flex-col">
          <Navigation />

          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-5 pb-12 pt-8 sm:px-8 sm:pb-16 md:grid-cols-2 md:gap-10 md:pb-20 md:pt-12 lg:px-10 lg:pt-8">
            <div className="order-2 flex w-full flex-col items-center text-center md:order-1 md:items-start md:text-right">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white/90 sm:text-sm">
                <Music2 size={16} className="text-mango" aria-hidden="true" />
                <span>آغاز مسیر یادگیری موسیقی</span>
              </div>

              <h1 className="max-w-2xl font-MorabbaBold text-3xl leading-[1.65] text-white sm:text-4xl md:text-4xl lg:text-5xl xl:text-[3.4rem]">
                الهام‌بخشیدن به زندگی با
                <span className="mt-2 inline-block rounded-2xl bg-mango px-4 py-1.5 text-greenDark">
                  موسیقی
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-8 text-white/80 sm:text-base sm:leading-9 md:text-right">
                در آموزشگاه موسیقی چهارباغ، ساز دلخواهت را پیدا کن، از همراهی مدرسین باتجربه بهره ببر و قدم‌به‌قدم مسیر یادگیری موسیقی را آغاز کن.
              </p>

              <div className="mt-7 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center md:justify-start">
                <Link
                  href="/courses"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-mango px-6 py-3 text-sm font-bold text-greenDark shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-mango-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-elf dark:focus-visible:ring-offset-greenDark"
                >
                  مشاهده دوره‌ها
                  <ArrowLeft size={17} aria-hidden="true" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/35 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mango/70"
                >
                  آشنایی با چهارباغ
                </Link>
              </div>
            </div>

            <div className="order-1 flex w-full items-center justify-center md:order-2 md:justify-end">
              <div className="relative flex w-full max-w-[390px] items-center justify-center sm:max-w-[440px] md:max-w-[500px]">
                <div className="absolute aspect-square w-[82%] rounded-full bg-white/5 blur-2xl" />
                <Image
                  src="/images/header-vector.svg"
                  alt="تصویرسازی سازهای موسیقی و نت‌ها"
                  width={520}
                  height={440}
                  priority
                  className="relative block h-auto w-full object-contain drop-shadow-2xl dark:hidden"
                />
                <Image
                  src="/images/header-vector-dark.svg"
                  alt=""
                  aria-hidden="true"
                  width={520}
                  height={440}
                  priority
                  className="relative hidden h-auto w-full object-contain drop-shadow-2xl dark:block"
                />
              </div>
            </div>
          </div>

          <div className="relative z-10 w-full">
            <Image
              src="/images/shapes/header.png"
              alt=""
              aria-hidden="true"
              width={1920}
              height={169}
              className="block h-auto w-full dark:hidden"
              priority
            />
            <Image
              src="/images/shapes/header-dark.png"
              alt=""
              aria-hidden="true"
              width={1920}
              height={169}
              className="hidden h-auto w-full dark:block"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Header;
