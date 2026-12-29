import Link from "next/link";
import Image from "next/image";
import TeacherGrid from "@/app/ui/components/TeacherCard";
import SectionWave from "@/app/ui/components/SectionWave";
import { fetchTeachers } from "@/lib/requests";

const Teachers = async () => {
  const teachers = await fetchTeachers();

  return (
    <section className="home-teachers relative isolate overflow-hidden">
      <div className="relative flex w-full flex-col items-center justify-between overflow-hidden bg-[#10231d]">
        <div className="z-10 w-full">
          <SectionWave edge="top" tone="page" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute -right-36 top-1/4 size-[34rem] rounded-full bg-[#d4ae70]/[0.055] blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-48 bottom-0 size-[38rem] rounded-full bg-[#39745d]/20 blur-3xl" />
        <div className="container z-10 mx-auto w-full px-4">
          <div className="flex flex-col items-center py-16 sm:py-24">
            <div className="mb-12 max-w-4xl text-center sm:mb-16">
              <p className="inline-flex items-center gap-3 text-xs font-DanaMedium tracking-[.18em] text-[#d4ae70] sm:text-sm">
                <span className="h-px w-8 bg-[#d4ae70]/70" />
                چهره‌های هنر و آموزش
                <span className="h-px w-8 bg-[#d4ae70]/70" />
              </p>
              <h2 className="mt-5 text-3xl font-MorabbaBold leading-[1.65] text-[#f1eee5] sm:text-5xl md:text-6xl">
                هنر، با <span className="text-[#d4ae70]">همراهی استاد</span> جان می‌گیرد
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#bdc9c1] sm:text-base">
                در چهارباغ، یادگیری موسیقی سفری انسانی است؛ استادانی همراه شما هستند تا استعدادتان را کشف کنید و با اطمینان پیش بروید.
              </p>
            </div>
            <TeacherGrid teachers={teachers} />
            <Link
              href="/teachers"
              className="mt-12 inline-flex items-center gap-3 rounded-full border border-[#d4ae70]/55 px-8 py-3 text-sm font-DanaMedium text-[#e2c18c] transition duration-300 hover:-translate-y-1 hover:bg-[#d4ae70] hover:text-[#142a23] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#d4ae70]/25"
            >
              آشنایی با تمام استادان <span aria-hidden="true">←</span>
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute -bottom-24 right-0 z-0 hidden opacity-[.07] lg:block">
          <Image width={520} height={715} src="/images/Music.png" alt="" />
        </div>
        <div className="w-full">
          <SectionWave edge="bottom" tone="subtle" />
        </div>
      </div>
    </section>
  );
};

export default Teachers;
