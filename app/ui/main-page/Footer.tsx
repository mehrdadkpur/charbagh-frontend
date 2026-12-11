import Image from "next/image";
import Link from "next/link";

const quickLinks = [
  { href: "/courses", label: "دوره‌های آموزشی" },
  { href: "/teachers", label: "مدرسین" },
  { href: "/instruments", label: "سازشناسی" },
  { href: "/galleries", label: "گالری تصاویر و ویدئوها" },
  { href: "/blogs", label: "بلاگ و رویدادها" },
  { href: "/about", label: "درباره ما" },
  { href: "/#contact", label: "درخواست مشاوره" },
];

export default function Footer() {
  return (
    <footer className="bg-greenDark text-white">
      <div className="container mx-auto px-4 pb-10 pt-12 sm:pt-16">
        <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr] lg:gap-14">
          <div className="flex flex-col items-center gap-4 text-center md:col-span-2 lg:col-span-1 lg:items-start lg:text-right">
            <Link href="/" aria-label="صفحه اصلی آموزشگاه موسیقی چهارباغ" className="flex items-center gap-3">
              <Image width={68} height={68} src="/images/logo.png" alt="لوگوی آموزشگاه موسیقی چهارباغ" className="object-contain" />
              <span className="text-right">
                <span className="block text-sm text-white/75">آموزشگاه موسیقی</span>
                <span className="mt-1 block text-2xl font-MorabbaBold text-mango">چهارباغ</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-8 text-white/65">
              برای آشنایی با دوره‌ها، سازها و مدرسین، بخش‌های مختلف سایت را ببینید یا درخواست مشاوره ثبت کنید.
            </p>
          </div>

          <nav aria-label="پیوندهای سریع">
            <h3 className="mb-5 text-base font-DanaDemiBold text-mango">دسترسی سریع</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm text-white/70">
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition hover:text-mango focus-visible:outline-none focus-visible:underline">{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <address className="not-italic">
            <h3 className="mb-5 text-base font-DanaDemiBold text-mango">اطلاعات تماس</h3>
            <dl className="space-y-4 text-sm leading-7 text-white/70">
              <div>
                <dt className="text-xs text-white/45">نشانی</dt>
                <dd className="mt-1">اصفهان، مبارکه، بلوار شریعتی، نبش کوچه پست</dd>
              </div>
              <div>
                <dt className="text-xs text-white/45">تلفن</dt>
                <dd className="mt-1"><a dir="ltr" href="tel:0315342100" className="inline-block transition hover:text-mango">0315342100</a></dd>
              </div>
              <div>
                <dt className="text-xs text-white/45">ایمیل</dt>
                <dd className="mt-1"><a href="mailto:mehrdad1990.mkp@gmail.com" className="break-all transition hover:text-mango">mehrdad1990.mkp@gmail.com</a></dd>
              </div>
            </dl>
          </address>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 pt-6 text-center text-xs leading-7 text-white/50 sm:flex-row sm:text-right">
          <p>تمام حقوق مادی و معنوی این سایت متعلق به <span className="text-mango">آموزشگاه موسیقی چهارباغ</span> است.</p>
          <p>طراحی و توسعه توسط <a className="transition hover:text-mango" href="https://www.instagram.com/mkpur69" target="_blank" rel="noreferrer">مهرداد کهن‌پور</a></p>
        </div>
      </div>
    </footer>
  );
}
