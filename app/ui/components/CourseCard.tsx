import { API_BASE_URL } from "@/lib/config";
import type { PublicBook } from "@/lib/contentTypes";
import Image from "next/image";
import Link from "next/link";

function resolveImage(url: string | null) {
  if (!url) return "/images/songs/book.png";
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/")) return `${API_BASE_URL}${url}`;
  return `${API_BASE_URL}/${url}`;
}

export default function CourseCard({ course }: { course: PublicBook }) {
  const imageUrl = resolveImage(course.coverImageUrl);

  return (
    <Link
      href={`/courses/${course.id}`}
      className="group flex h-full w-full max-w-[420px] flex-col overflow-hidden rounded-3xl border border-border-default bg-surface-raised p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-elf/40 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 sm:p-5"
    >
      <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-2xl bg-surface-subtle p-5 sm:h-60">
        <span className="absolute right-3 top-3 rounded-full border border-border-default bg-surface-raised/90 px-3 py-1 text-xs font-DanaMedium text-content-secondary">
          منبع آموزشی
        </span>
        <Image
          src={imageUrl}
          alt={`جلد کتاب ${course.title}`}
          width={260}
          height={260}
          unoptimized={imageUrl.startsWith("http")}
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col items-center px-2 pb-2 pt-5 text-center">
        <h3 className="text-lg font-DanaDemiBold leading-8 text-content-primary sm:text-xl">{course.title}</h3>
        {course.englishTitle && <p dir="ltr" className="mt-1 text-xs text-content-muted">{course.englishTitle}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {course.author && <span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs text-content-secondary">نویسنده: {course.author}</span>}
          {course.volume !== null && <span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs text-content-secondary">جلد {course.volume}</span>}
          <span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs text-content-secondary">سطح {course.level}</span>
        </div>
        {course.publisher && <p className="mt-3 text-xs text-content-muted">ناشر: {course.publisher}</p>}
        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-elf px-5 py-2.5 text-sm font-DanaMedium text-white transition group-hover:bg-elf/90">
          مشاهده جزئیات کتاب
          <span aria-hidden="true">←</span>
        </span>
      </div>
    </Link>
  );
}
