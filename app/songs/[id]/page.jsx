"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import RoutesHeader from "@/app/ui/components/RoutesHeader";
import Loading from "@/app/loading";
import { API_BASE_URL } from "@/lib/config";

const asArray = (value) => {
  if (Array.isArray(value)) return value;
  if (value && Array.isArray(value.$values)) return value.$values;
  return [];
};

async function getJson(path) {
  const response = await fetch(`${API_BASE_URL.replace(/\/+$/, "")}${path}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`دریافت اطلاعات ناموفق بود (${response.status})`);
  return response.json();
}

const mediaUrl = (value) => {
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : `${API_BASE_URL.replace(/\/+$/, "")}/${String(value).replace(/^\/+/, "")}`;
};

export default function InstrumentLearningResourcesPage() {
  const { id } = useParams();
  const [instrument, setInstrument] = useState(null);
  const [books, setBooks] = useState([]);
  const [bookItems, setBookItems] = useState([]);
  const [expandedBookId, setExpandedBookId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [instrumentData, bookData, itemData] = await Promise.all([
          getJson(`/api/Instruments/${id}`),
          getJson("/api/Books"),
          getJson("/api/BookItems"),
        ]);
        if (!active) return;
        setInstrument(instrumentData);
        setBooks(asArray(bookData).filter((book) => book.instrumentId === id && book.isActive).sort((a, b) => a.displayOrder - b.displayOrder));
        setBookItems(asArray(itemData).filter((item) => item.isActive && item.audioUrl));
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "دریافت منابع آموزشی ناموفق بود.");
      } finally {
        if (active) setLoading(false);
      }
    };
    if (id) void load();
    return () => { active = false; };
  }, [id]);

  const itemsByBook = useMemo(() => {
    const grouped = new Map();
    for (const item of bookItems) {
      const current = grouped.get(item.bookId) ?? [];
      current.push(item);
      grouped.set(item.bookId, current);
    }
    for (const items of grouped.values()) items.sort((a, b) => a.displayOrder - b.displayOrder);
    return grouped;
  }, [bookItems]);

  if (loading) return <Loading />;

  return (
    <main className="min-h-screen bg-surface-page text-content-primary">
      <RoutesHeader pageTitle="مجله موسیقی" boldText="کتاب‌ها و منابع" Highlight="آموزشی" />
      <div dir="rtl" className="container mx-auto max-w-5xl space-y-6 px-4 py-8">
        {error && <div role="alert" className="rounded-xl bg-status-danger-bg p-4 text-sm text-status-danger">{error}</div>}
        {instrument && (
          <header className="flex flex-col items-center gap-4 rounded-2xl border border-border-default bg-surface-raised p-5 sm:flex-row">
            {instrument.imageUrl && <Image src={mediaUrl(instrument.imageUrl)} alt={instrument.name} width={112} height={112} unoptimized className="size-28 rounded-xl object-contain" />}
            <div><h1 className="text-2xl font-bold">منابع آموزشی ساز {instrument.name}</h1><p className="mt-1 text-sm text-content-muted">فایل‌های صوتی ثبت‌شده برای سرفصل‌های کتاب‌های فعال</p></div>
          </header>
        )}

        {!error && books.length === 0 ? (
          <section className="rounded-2xl border border-border-default bg-surface-raised p-8 text-center text-content-muted">کتاب فعالی برای این ساز ثبت نشده است.</section>
        ) : (
          <div className="space-y-3">
            {books.map((book) => {
              const items = itemsByBook.get(book.id) ?? [];
              const expanded = expandedBookId === book.id;
              return (
                <section key={book.id} className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised">
                  <button type="button" onClick={() => setExpandedBookId(expanded ? null : book.id)} aria-expanded={expanded} className="flex w-full items-center justify-between gap-3 p-4 text-right hover:bg-surface-subtle">
                    <span><span className="block font-semibold">{book.title}</span><span className="mt-1 block text-xs text-content-muted">{book.author || "نویسنده ثبت نشده"} · {items.length} فایل صوتی</span></span>
                    <span className="text-content-muted">{expanded ? "−" : "+"}</span>
                  </button>
                  {expanded && <div className="space-y-3 border-t border-border-default p-4">
                    {items.length === 0 ? <p className="text-sm text-content-muted">برای این کتاب فایل صوتی فعالی ثبت نشده است.</p> : items.map((item) => (
                      <article key={item.id} className="rounded-xl bg-surface-subtle p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{item.title}</h2>{item.number && <span className="text-xs text-content-muted">{item.number}</span>}</div>
                        {item.description && <p className="mt-1 text-sm text-content-secondary">{item.description}</p>}
                        <audio controls preload="none" className="mt-3 w-full" src={mediaUrl(item.audioUrl)}>مرورگر شما از پخش صوت پشتیبانی نمی‌کند.</audio>
                        {item.pdfUrl && <a href={mediaUrl(item.pdfUrl)} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-sm font-semibold text-elf">مشاهده فایل PDF</a>}
                      </article>
                    ))}
                  </div>}
                </section>
              );
            })}
          </div>
        )}
        <Link href="/songs" className="inline-flex rounded-lg bg-surface-muted px-4 py-2 text-sm text-content-primary">بازگشت به فهرست سازها</Link>
      </div>
      <Image width={1920} height={134} src="/images/shapes/footer-1.png" alt="footer" className="w-full" />
    </main>
  );
}
