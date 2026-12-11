import RoutesHeader from "@/app/ui/components/RoutesHeader";
import SectionWave from "@/app/ui/components/SectionWave";
import BlogCard from "@/app/ui/components/BlogCard";
import { fetchConfirmedBlogs } from "@/lib/requests";
import type { CmsBlog } from "@/lib/contentTypes";

export const metadata = { title: "بلاگ و رویدادها | آموزشگاه موسیقی چهارباغ", description: "مطالب آموزشی، خبرها و رویدادهای آموزشگاه موسیقی چهارباغ." };

export default async function BlogsPage() {
  const { blogs: responseBlogs } = await fetchConfirmedBlogs();
  const blogs = (responseBlogs ?? []) as CmsBlog[];
  return (
    <main className="w-full overflow-hidden bg-surface-page">
      <RoutesHeader pageTitle="بلاگ چهارباغ" boldText="همراه با تازه‌ترین" Highlight="مطالب و رویدادها" />
      <section className="container mx-auto px-4 pb-14 sm:pb-20">
        <div className="mx-auto mb-10 max-w-3xl text-center"><p className="text-sm font-DanaMedium text-elf dark:text-mango">مجله موسیقی</p><h2 className="mt-3 text-2xl font-MorabbaBold text-content-primary sm:text-4xl">ایده‌ها، تجربه‌ها و دانستنی‌های موسیقی</h2><p className="mt-4 text-sm leading-8 text-content-secondary sm:text-base">مطالب آموزشی و خبرهای آموزشگاه را دنبال کنید و از تازه‌ترین رویدادها باخبر شوید.</p></div>
        {blogs.length ? <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">{blogs.map((blog) => <BlogCard key={blog.id} blog={blog} />)}</div> : <div className="mx-auto max-w-2xl rounded-3xl border border-dashed border-border-strong bg-surface-raised px-6 py-14 text-center"><span className="text-4xl text-elf dark:text-mango" aria-hidden="true">♫</span><h2 className="mt-4 text-xl font-DanaDemiBold text-content-primary">مطالب تازه به‌زودی منتشر می‌شوند</h2><p className="mt-2 text-sm leading-8 text-content-secondary">در حال حاضر مطلبی برای نمایش وجود ندارد. به‌زودی با مطالب جدید همراه شما خواهیم بود.</p></div>}
      </section>
      <SectionWave edge="top" tone="footer" />
    </main>
  );
}
