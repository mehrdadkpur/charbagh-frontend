import Link from "next/link";
import { fetchBlogs } from "@/lib/requests";
import BlogCard from "@/app/ui/components/BlogCard";
import type { CmsBlog } from "@/lib/contentTypes";

const Blogs = async () => {
  const { blogs } = await fetchBlogs();
  const visibleBlogs = (blogs ?? []).filter((blog: CmsBlog) => blog.status === 1).slice(0, 2);

  return (
    <section className="bg-surface-page py-16 sm:py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
          <p className="text-sm font-DanaMedium text-elf dark:text-mango">خبرها و رویدادها</p>
          <h2 className="mt-3 text-2xl font-MorabbaBold leading-relaxed text-content-primary sm:text-4xl md:text-5xl">
            تازه‌ترین مطالب آموزشگاه چهارباغ
          </h2>
          <p className="mt-4 text-sm leading-8 text-content-secondary sm:text-base">
            خبرها، مطالب آموزشی و رویدادهای مرتبط با دنیای موسیقی را دنبال کنید.
          </p>
        </div>

        {visibleBlogs.length > 0 ? (
          <div className="grid w-full grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:gap-7">
            {visibleBlogs.map((blog: CmsBlog) => <BlogCard key={blog.id} blog={blog} />)}
          </div>
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col items-center rounded-3xl border border-dashed border-border-strong bg-surface-raised px-6 py-12 text-center">
            <span aria-hidden="true" className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-surface-subtle text-3xl text-elf dark:text-mango">♫</span>
            <h3 className="text-lg font-DanaDemiBold text-content-primary">مطالب تازه به‌زودی منتشر می‌شوند</h3>
            <p className="mt-2 text-sm leading-7 text-content-muted">در حال حاضر خبر یا رویداد فعالی برای نمایش نداریم. برای آشنایی با برنامه‌های آموزشی، دوره‌ها را ببینید.</p>
            <Link href="/courses" className="mt-5 rounded-full bg-elf px-6 py-2.5 text-sm font-DanaMedium text-white transition hover:bg-elf/90">مشاهده دوره‌ها</Link>
          </div>
        )}

        <div className="mt-9 flex justify-center">
          <Link href="/blogs" className="inline-flex items-center justify-center rounded-full border border-elf/30 px-7 py-3 text-sm font-DanaMedium text-elf transition hover:bg-elf hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 dark:text-mango dark:hover:bg-elf dark:hover:text-white">
            مشاهده همه مطالب
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Blogs;
