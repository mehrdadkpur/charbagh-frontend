import Image from "next/image";
import RoutesHeader from "@/app/ui/components/RoutesHeader";
import SectionWave from "@/app/ui/components/SectionWave";
import { fetchTeachers } from "@/lib/requests";
import TeacherCard from "@/app/ui/components/TeacherCard";
import type { PublicTeacher } from "@/lib/contentTypes";

export const metadata = { title: "مدرسین | آموزشگاه موسیقی چهارباغ", description: "با مدرسین فعال آموزشگاه موسیقی چهارباغ آشنا شوید." };

export default async function TeachersPage() {
  const teachers = (await fetchTeachers()) as PublicTeacher[];
  return (
    <main className="w-full overflow-hidden bg-surface-page">
      <RoutesHeader pageTitle="مدرسین چهارباغ" boldText="همراهان مسیر" Highlight="یادگیری موسیقی" />
      <section className="container mx-auto px-4 pb-14 sm:pb-20">
        <div className="mx-auto mb-12 grid max-w-6xl items-center gap-8 rounded-[2rem] border border-border-default bg-surface-raised p-5 shadow-sm sm:p-8 md:grid-cols-[1fr_0.9fr] md:gap-12">
          <div className="relative order-2 min-h-[240px] overflow-hidden rounded-3xl sm:min-h-[320px] md:order-1"><Image src="/images/teachers/01.jpg" alt="فضای آموزش موسیقی" fill priority sizes="(max-width: 768px) 100vw, 45vw" className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-greenDark/35 to-transparent" /></div>
          <div className="order-1 text-center md:order-2 md:text-right"><p className="text-sm font-DanaMedium text-elf dark:text-mango">اساتید آموزشگاه چهارباغ</p><h2 className="mt-3 text-3xl font-MorabbaBold leading-relaxed text-content-primary sm:text-4xl">استاد مناسب، همراه مسیر پیشرفت شما</h2><p className="mt-4 text-sm leading-8 text-content-secondary sm:text-base sm:leading-9">با مدرسین فعال آموزشگاه آشنا شوید، سوابق و تجربه‌های آن‌ها را بررسی کنید و برای انتخاب کلاس، علاقه و سطح فعلی خود را در نظر بگیرید.</p></div>
        </div>
        <div className="mx-auto mb-8 max-w-3xl text-center"><span className="text-sm font-DanaMedium text-elf dark:text-mango">تیم آموزشی</span><h2 className="mt-2 text-2xl font-MorabbaBold text-content-primary sm:text-3xl">مدرسین آموزشگاه</h2><p className="mt-3 text-sm leading-8 text-content-secondary">برای آشنایی بیشتر، رزومه هر مدرس را مشاهده کنید.</p></div>
        <TeacherCard teachers={teachers} limit={null} />
      </section>
      <SectionWave edge="top" tone="footer" />
    </main>
  );
}
