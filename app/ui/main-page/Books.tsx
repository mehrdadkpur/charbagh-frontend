import Link from "next/link";
import Image from "next/image";
import { fetchBooks } from "@/lib/requests";
import CourseCard from "@/app/ui/components/CourseCard";
import type { PublicBook } from "@/lib/contentTypes";

export default async function Books() {
  const books = (await fetchBooks()) as PublicBook[];
  const activeBooks = books.filter((book) => book.isActive);

  return (
    <section className="w-full overflow-hidden bg-surface-page pt-14 sm:pt-20">
      <div className="container mx-auto px-4">
        <div className="flex w-full flex-col items-center">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-DanaMedium text-elf sm:text-base">منابع آموزشی</p>
            <h2 className="mt-3 text-2xl font-MorabbaBold leading-relaxed text-content-primary sm:text-4xl md:text-5xl">
              کتاب‌هایی برای یادگیری و تمرین موسیقی
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-content-secondary sm:text-base">
              با منابع آموزشی متناسب با ساز و سطح یادگیری، مسیر تمرین و پیشرفت خود را هدفمندتر دنبال کنید.
            </p>
          </div>

          <div className="my-9 grid w-full justify-items-center gap-5 sm:my-12 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
            {activeBooks.slice(0, 3).map((book) => <CourseCard key={book.id} course={book} />)}
            {!activeBooks.length && <p className="col-span-full w-full rounded-2xl border border-border-default bg-surface-raised px-4 py-10 text-center text-content-muted">منبع آموزشی فعالی برای نمایش وجود ندارد.</p>}
          </div>

          <Link href="/courses" className="mb-12 inline-flex items-center justify-center rounded-full bg-mango px-7 py-3 text-sm font-DanaMedium text-content-primary transition hover:-translate-y-0.5 hover:bg-elf hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 dark:bg-elf dark:text-white dark:hover:bg-mango dark:hover:text-content-primary">
            مشاهده همه کتاب‌ها
          </Link>
        </div>
      </div>
      <Image src="/images/shapes/courses.png" alt="" width={1920} height={169} className="block w-full dark:hidden" />
      <Image src="/images/shapes/courses-dark-1.png" alt="" width={1920} height={169} className="hidden w-full dark:block" />
    </section>
  );
}
