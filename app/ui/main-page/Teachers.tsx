import Link from "next/link";
import Image from "next/image";
import TeacherGrid from "@/app/ui/components/TeacherCard";
import { fetchTeachers } from "@/lib/requests";

const Teachers = async () => {
  const teachers = await fetchTeachers();

  return (
    <section>
      <div className="relative flex w-full flex-col items-center justify-between overflow-hidden bg-elf dark:bg-surface-page">
        <div className="z-10 w-full">
          <Image
            src="/images/shapes/sug.png"
            alt=""
            width={1920}
            height={169}
            className="block w-full dark:hidden"
            priority
          />
          <Image
            src="/images/shapes/sug-dark-1.png"
            alt=""
            width={1920}
            height={169}
            className="hidden w-full dark:block"
            priority
          />
        </div>
        <div className="container z-10 mx-auto w-full px-4">
          <div className="flex flex-col items-center py-8 sm:py-12">
            <div className="mb-8 max-w-3xl text-center sm:mb-10">
              <p className="text-sm font-DanaMedium text-mango sm:text-base">اساتید آموزشگاه چهارباغ</p>
              <h2 className="mt-3 text-2xl font-MorabbaBold leading-relaxed text-white dark:text-content-primary sm:text-4xl md:text-5xl">
                همراهی استادان باتجربه در مسیر یادگیری موسیقی
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/80 dark:text-content-secondary sm:text-base">
                با آشنایی با سوابق و تجربه مدرسان، استاد متناسب با مسیر آموزشی خود را پیدا کنید.
              </p>
            </div>
            <TeacherGrid teachers={teachers} />
            <Link
              href="/teachers"
              className="mt-8 inline-flex items-center justify-center rounded-full bg-mango px-7 py-3 text-sm font-DanaMedium text-content-primary transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-mango/30 dark:bg-elf dark:text-white dark:hover:bg-mango dark:hover:text-content-primary"
            >
              مشاهده همه اساتید
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute -bottom-24 right-0 z-0 hidden opacity-10 lg:block">
          <Image width={520} height={715} src="/images/Music.png" alt="" />
        </div>
        <div className="w-full">
          <Image
            src="/images/shapes/wave-3.png"
            alt=""
            width={1920}
            height={169}
            className="block w-full dark:hidden"
            priority
          />
          <Image
            src="/images/shapes/wave-3-dark-2.png"
            alt=""
            width={1920}
            height={169}
            className="hidden w-full dark:block"
            priority
          />
        </div>
      </div>
    </section>
  );
};

export default Teachers;
