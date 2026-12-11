'use client'

import Link from "next/link";
import Profile from "@/app/ui/components/ProfileNav";
import { usePathname } from "next/navigation";
import Image from "next/image";

const navItems = [
  { href: "/courses", label: "دوره‌ها" },
  { href: "/teachers", label: "مدرسین" },
  { href: "/instruments", label: "سازشناسی" },
  { href: "/galleries", label: "گالری" },
  { href: "/blogs", label: "بلاگ" },
  { href: "/about", label: "درباره ما" },
];

const Navigation = () => {
  const pathname = usePathname();

  return (
    <header className="hidden w-full items-center justify-between gap-6 px-6 py-4 lg:flex xl:px-10">
      <Link
        href="/"
        aria-label="صفحه اصلی آموزشگاه موسیقی چهارباغ"
        className="flex shrink-0 items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mango/70"
      >
        <Image
          width={68}
          height={68}
          src="/images/logo.png"
          alt="لوگوی آموزشگاه موسیقی چهارباغ"
          priority
          className="size-14 object-contain xl:size-16"
        />
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-bold text-white xl:text-base">آموزشگاه موسیقی</span>
          <span className="mt-1 text-base font-bold text-mango xl:text-lg">چهارباغ</span>
        </span>
      </Link>

      <nav aria-label="ناوبری اصلی" className="flex min-w-0 items-center justify-center gap-1 xl:gap-2">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-200 xl:px-3.5 xl:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mango/70 ${
                active
                  ? "bg-white/12 text-mango"
                  : "text-white/85 hover:bg-white/10 hover:text-mango"
              }`}
            >
              {item.label}
              {active && <span className="absolute inset-x-3 -bottom-1 h-0.5 rounded-full bg-mango" />}
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 [&>div]:!border-white/15 [&>div]:!bg-white/10 [&>div]:!shadow-none">
        <Profile />
      </div>
    </header>
  );
};

export default Navigation;
