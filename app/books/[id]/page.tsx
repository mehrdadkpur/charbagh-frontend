"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import RoutesHeader from "@/app/ui/components/RoutesHeader";
import SectionWave from "@/app/ui/components/SectionWave";
import Loading from "@/app/loading";
import ErrorHandling from "@/app/ui/components/ErrorHandling";
import { fetchBook } from "@/lib/requests";
import { API_BASE_URL } from "@/lib/config";
import type { PublicBook } from "@/lib/contentTypes";

function resolveImage(url: string | null) {
  if (!url) return "/images/songs/book.png";
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/")) return `${API_BASE_URL}${url}`;
  return `${API_BASE_URL}/${url}`;
}

export default function BookDetailsPage() {
  const params = useParams<{ id: string }>();
  const [book, setBook] = useState<PublicBook | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchBook(params.id)
      .then((data: PublicBook) => { if (active) setBook(data); })
      .catch(() => { if (active) setBook(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params.id]);

  useEffect(() => { if (book) document.title = `${book.title} | منابع آموزشی چهارباغ`; }, [book]);
  if (loading) return <Loading />;
  if (!book || !book.isActive) return <ErrorHandling />;
  const imageUrl = resolveImage(book.coverImageUrl);

  return (
    <main className="w-full overflow-hidden bg-surface-page">
      <RoutesHeader pageTitle="منابع آموزشی" boldText="جزئیات کتاب" Highlight={book.title} />
      <section className="container mx-auto grid gap-8 px-4 pb-16 md:grid-cols-[minmax(240px,360px)_1fr] md:items-start">
        <div className="flex min-h-[300px] items-center justify-center rounded-[2rem] border border-border-default bg-surface-raised p-6 shadow-sm">
          <Image src={imageUrl} alt={`جلد کتاب ${book.title}`} width={320} height={380} unoptimized={imageUrl.startsWith("http")} className="max-h-[380px] w-auto object-contain" priority />
        </div>
        <div className="space-y-5 rounded-[2rem] border border-border-default bg-surface-raised p-6 shadow-sm md:p-9">
          <h1 className="text-2xl font-MorabbaBold md:text-4xl">{book.title}</h1>
          {book.englishTitle && <p dir="ltr" className="text-left text-content-muted">{book.englishTitle}</p>}
          <dl className="grid gap-4 text-sm leading-7 sm:grid-cols-2">
            {book.author && <div><dt className="text-content-muted">نویسنده</dt><dd className="font-semibold">{book.author}</dd></div>}
            {book.publisher && <div><dt className="text-content-muted">ناشر</dt><dd className="font-semibold">{book.publisher}</dd></div>}
            {book.volume !== null && <div><dt className="text-content-muted">جلد</dt><dd className="font-semibold">{book.volume}</dd></div>}
          </dl>
          <Link href="/books" className="inline-flex rounded-xl bg-mango px-6 py-3 text-sm font-semibold text-greenDark transition hover:-translate-y-0.5">بازگشت به کتاب‌ها</Link>
        </div>
      </section>
      <SectionWave edge="top" tone="footer" />
    </main>
  );
}
