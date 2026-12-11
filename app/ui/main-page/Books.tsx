import Link from "next/link";
import { fetchBooks } from "@/lib/requests";
import CourseCard from "@/app/ui/components/CourseCard";
import type { PublicBook } from "@/lib/contentTypes";

export default async function Books() {
  const books = (await fetchBooks()) as PublicBook[];
  const activeBooks = books.filter((book) => book.isActive);
  return (
    <section className="w-full overflow-hidden bg-surface-page py-14 sm:py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <p className="text-sm font-DanaMedium text-elf dark:text-mango sm:text-base">منابع آموزشی</p>
          <h2 className="mt-3 text-2xl font-MorabbaBold leading-relaxed text-content-primary sm:text-4xl md:text-5xl">کتاب‌هایی برای یادگیری و تمرین موسیقی</h2>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-content-secondary sm:text-base">با منابع آموزشی متناسب با ساز و سطح یادگیری، مسیر تمرین و پیشرفت خود را هدفمندتر دنبال کنید.</p>
        </div>
        <div className="my-9 grid w-full justify-items-center gap-5 sm:my-12 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          {activeBooks.slice(0, 3).map((book) => <CourseCard key={book.id} course={book} />)}
          {!activeBooks.length && <p className="col-span-full w-full rounded-2xl border border-border-default bg-surface-raised px-4 py-10 text-center text-content-muted">منبع آموزشی فعالی برای نمایش وجود ندارد.</p>}
        </div>
        <div className="flex justify-center"><Link href="/books" className="mb-2 inline-flex items-center justify-center rounded-xl bg-mango px-7 py-3 text-sm font-DanaMedium text-greenDark transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-elf dark:text-white dark:hover:bg-mango dark:hover:text-greenDark">مشاهده همه کتاب‌ها</Link></div>
      </div>
    </section>
  );
}
