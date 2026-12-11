import { fetchBooks } from "@/lib/requests";
import CourseCard from "@/app/ui/components/CourseCard";
import RoutesHeader from "@/app/ui/components/RoutesHeader";
import SectionWave from "@/app/ui/components/SectionWave";
import type { PublicBook } from "@/lib/contentTypes";

export const metadata = {
  title: "کتاب‌های آموزشی | آموزشگاه موسیقی چهارباغ",
  description: "فهرست کتاب‌ها و منابع آموزشی موسیقی در آموزشگاه چهارباغ.",
};

export default async function BooksPage() {
  const books = (await fetchBooks()) as PublicBook[];
  const activeBooks = books.filter((book) => book.isActive);
  return (
    <main className="relative w-full overflow-hidden bg-surface-page">
      <RoutesHeader pageTitle="منابع آموزشی چهارباغ" boldText="کتاب‌هایی برای" Highlight="یادگیری موسیقی" />
      <section className="container mx-auto px-4 pb-14 sm:pb-20">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="text-sm font-DanaMedium text-elf dark:text-mango">کتاب و منابع تمرین</p>
          <h2 className="mt-3 text-2xl font-MorabbaBold leading-relaxed text-content-primary sm:text-4xl">منبع مناسب، تمرین هدفمندتر</h2>
          <p className="mt-4 text-sm leading-8 text-content-secondary sm:text-base">منابع آموزشی متناسب با ساز و سطح یادگیری خود را پیدا کنید و مسیر تمرین و پیشرفت را هدفمندتر دنبال کنید.</p>
        </div>
        {activeBooks.length ? <div className="grid justify-items-center gap-6 sm:grid-cols-2 xl:grid-cols-3">{activeBooks.map((book) => <CourseCard key={book.id} course={book} />)}</div> : <div className="my-12 rounded-3xl border border-border-default bg-surface-raised p-10 text-center text-content-secondary">در حال حاضر منبع آموزشی فعالی برای نمایش وجود ندارد.</div>}
      </section>
      <SectionWave edge="top" tone="footer" />
    </main>
  );
}
