import { ShamsiDate } from "@/lib/shamsiDate";
import type { CmsBlog } from "@/lib/contentTypes";
import Image from "next/image";
import Link from "next/link";

export default function BlogCard({ blog }: { blog: CmsBlog }) {
  return (
    <Link
      href={`/blogs/${blog.id}`}
      className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-border-default bg-surface-raised p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-elf/40 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 sm:p-5"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-surface-subtle">
        <Image
          fill
          src={blog.imageUrl || "/images/avatar.png"}
          alt={blog.title}
          unoptimized={Boolean(blog.imageUrl?.startsWith("http"))}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-content-muted">
          <span>{blog.firstName} {blog.lastName}</span>
          <time>{ShamsiDate(blog.createdAt)}</time>
        </div>
        <h3 className="mt-3 text-lg font-DanaDemiBold leading-8 text-content-primary transition-colors group-hover:text-elf dark:group-hover:text-mango">{blog.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-7 text-content-secondary">{blog.text}</p>
        <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-DanaMedium text-elf dark:text-mango">
          ادامه مطلب
          <span aria-hidden="true">←</span>
        </span>
      </div>
    </Link>
  );
}
