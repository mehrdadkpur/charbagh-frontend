'use client'

import Link from "next/link";
import Profile from "@/app/ui/components/ProfileNav";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";

const Navigation = () => {
  const pathname = usePathname();
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const navItems = [
    { href: "/courses", label: "دوره‌ها" },
    { href: "/teachers", label: "مدرسین" },
    { href: "/instruments", label: "سازشناسی" },
    { href: "/galleries", label: "گالری" },
    { href: "/blogs", label: "بلاگ" },
    { href: "/about", label: "درباره ما" },
  ];

  return (
    <header className="hidden lg:flex items-center justify-between w-full px-6 py-3">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-x-2">
        <Image
          width={60}
          height={60}
          src="/images/logo.png"
          alt="logo"
          className="w-auto h-auto"
        />
      </Link>

      {/* Navigation Links */}
      <nav className="flex items-center gap-x-6">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`relative px-2 py-1 text-sm lg:text-base font-medium transition-colors duration-200 
              ${pathname.startsWith(item.href)
                ? "text-mango"
                : "text-white/90 hover:text-mango focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mango/60 dark:text-white/90 dark:hover:text-mango"}
            `}
          >
            {item.label}
            {/* underline indicator like Microsoft */}
            {pathname.startsWith(item.href) && (
              <span className="absolute left-0 right-0 -bottom-1 h-0.5 bg-mango rounded"></span>
            )}
          </Link>
        ))}
      </nav>

      {/* Profile / Account */}
      {isDesktop && <Profile />}
    </header>
  );
};

export default Navigation;
