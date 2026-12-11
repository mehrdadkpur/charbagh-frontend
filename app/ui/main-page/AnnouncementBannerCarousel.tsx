"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/config";

type PublicBanner = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  linkUrl: string | null;
  buttonText: string | null;
};

export default function AnnouncementBannerCarousel() {
  const [banners, setBanners] = useState<PublicBanner[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/Banners/active`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load announcement banners");
        const data = await response.json();
        return data?.$values ?? data;
      })
      .then((items: PublicBanner[]) => {
        if (!cancelled && Array.isArray(items)) setBanners(items);
      })
      .catch(() => {
        if (!cancelled) setBanners([]);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (banners.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % banners.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;
  const banner = banners[activeIndex] ?? banners[0];

  return (
    <section dir="rtl" aria-label="بنرهای اطلاع‌رسانی" className="w-full bg-surface-page px-4 py-6 sm:py-8">
      <div className="relative isolate mx-auto min-h-[250px] max-w-7xl overflow-hidden rounded-3xl bg-elf shadow-lg sm:min-h-[300px] md:min-h-[370px]">
        <img src={banner.imageUrl} alt={banner.title} className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-gray-950/90 via-gray-950/60 to-gray-950/15" />
        <div className="flex min-h-[250px] max-w-2xl flex-col items-start justify-center px-6 py-12 text-white sm:min-h-[300px] sm:px-10 md:min-h-[370px] md:px-14">
          <span className="mb-4 rounded-full border border-white/30 bg-black/20 px-4 py-2 text-xs text-white backdrop-blur-sm">اطلاعیه و رویدادها</span>
          <h2 aria-live="polite" className="text-2xl font-extrabold leading-relaxed sm:text-3xl md:text-5xl">{banner.title}</h2>
          {banner.description && <p className="mt-4 max-w-xl text-sm leading-8 text-white/90 sm:text-base">{banner.description}</p>}
          {banner.linkUrl && (
            <a href={banner.linkUrl} className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-mango px-6 py-3 text-sm font-DanaDemiBold text-gray-950 transition hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-mango/40">
              {banner.buttonText || "اطلاعات بیشتر"}
            </a>
          )}
        </div>
        {banners.length > 1 && (
          <>
            <div className="absolute bottom-4 left-5 flex items-center gap-2 rounded-full bg-black/20 p-2 backdrop-blur-sm">
              {banners.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`نمایش بنر ${index + 1}`}
                  aria-current={index === activeIndex}
                  onClick={() => setActiveIndex(index)}
                  className={`h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${index === activeIndex ? "w-8 bg-white" : "w-2.5 bg-white/55 hover:bg-white/80"}`}
                />
              ))}
            </div>
            <div className="absolute bottom-4 right-5 flex gap-2">
              <button type="button" aria-label="بنر قبلی" onClick={() => setActiveIndex((index) => (index - 1 + banners.length) % banners.length)} className="flex size-10 items-center justify-center rounded-full border border-white/25 bg-black/35 text-xl text-white backdrop-blur transition hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">›</button>
              <button type="button" aria-label="بنر بعدی" onClick={() => setActiveIndex((index) => (index + 1) % banners.length)} className="flex size-10 items-center justify-center rounded-full border border-white/25 bg-black/35 text-xl text-white backdrop-blur transition hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">‹</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
