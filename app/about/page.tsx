import Image from "next/image";
import Link from "next/link";
import RoutesHeader from "@/app/ui/components/RoutesHeader";
import SectionWave from "@/app/ui/components/SectionWave";

export const metadata = { title: "درباره آموزشگاه موسیقی چهارباغ", description: "با رویکرد آموزشی، مسیر یادگیری و فضای آموزش موسیقی در چهارباغ آشنا شوید." };
const values = [
  { title: "یادگیری متناسب با هنرجو", description: "مسیر یادگیری موسیقی برای هر هنرجو با توجه به سطح، علاقه و هدف او شکل می‌گیرد؛ از آشنایی اولیه با ساز تا تمرین منظم و پیشرفت مرحله‌به‌مرحله." },
  { title: "آموزش اصولی و پیوسته", description: "شناخت مبانی موسیقی، تمرین هدفمند و دریافت بازخورد سازنده، بخش‌های مهم یک تجربه آموزشی مؤثر هستند." },
  { title: "فضایی برای رشد و تجربه", description: "موسیقی با شنیدن، نواختن و به اشتراک گذاشتن تجربه‌ها زنده می‌شود. یادگیری فرصتی برای پرورش خلاقیت و اعتمادبه‌نفس است." },
];

export default function AboutPage() {
  return (
    <main className="w-full overflow-hidden bg-surface-page text-content-primary">
      <RoutesHeader pageTitle="درباره چهارباغ" boldText="موسیقی؛ زبان" Highlight="یادگیری و خلاقیت" />
      <div className="container mx-auto space-y-14 px-4 pb-16 pt-2 sm:space-y-20 sm:pb-20">
        <section className="mx-auto grid max-w-6xl items-center gap-8 rounded-[2rem] border border-border-default bg-surface-raised p-5 shadow-sm sm:p-8 md:grid-cols-2 md:gap-12">
          <div className="relative min-h-[280px] overflow-hidden rounded-3xl sm:min-h-[420px]"><Image src="/images/about/01.jpg" alt="فضای آموزش موسیقی" fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /></div>
          <div className="space-y-5 text-center md:text-right"><p className="text-sm font-DanaMedium text-elf dark:text-mango">داستان چهارباغ</p><h2 className="text-3xl font-MorabbaBold leading-relaxed sm:text-4xl">مسیری برای کشف دنیای موسیقی</h2><p className="text-sm leading-9 text-content-secondary sm:text-base">در آموزش موسیقی، هر قدم اهمیت دارد؛ از انتخاب ساز مناسب و آشنایی با مبانی تا تمرین، تجربه و اجرای قطعات. در چهارباغ می‌توانید مسیر آموزشی مورد علاقه‌تان را بررسی کنید و با مدرسین و منابع آموزشی آشنا شوید.</p><div className="flex flex-wrap justify-center gap-3 md:justify-start"><Link href="/books" className="rounded-xl bg-mango px-6 py-3 text-sm font-semibold text-greenDark transition hover:-translate-y-0.5 hover:shadow-lg">مشاهده کتاب‌ها</Link><Link href="/teachers" className="rounded-xl border border-elf/30 px-6 py-3 text-sm font-semibold text-elf transition hover:bg-elf/10 dark:border-mango/40 dark:text-mango">آشنایی با مدرسین</Link></div></div>
        </section>
        <section className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div className="order-2 space-y-5 text-center md:order-1 md:text-right"><p className="text-sm font-DanaMedium text-elf dark:text-mango">رویکرد آموزشی</p><h2 className="text-3xl font-MorabbaBold sm:text-4xl">هر هنرجو، یک مسیر یادگیری</h2><p className="text-sm leading-9 text-content-secondary sm:text-base">انتخاب ساز و دوره باید با علاقه، زمان در دسترس و هدف هنرجو هماهنگ باشد. آشنایی با محتوای آموزشی و گفت‌وگو با آموزشگاه کمک می‌کند تصمیم آگاهانه‌تری بگیرید.</p><p className="text-sm leading-9 text-content-secondary sm:text-base">استمرار در تمرین و همراهی آموزشی، دو عامل مهم در پیشرفت هستند. به همین دلیل توصیه می‌کنیم پیش از شروع، سطح و انتظارات خود را مشخص کنید.</p></div>
          <div className="relative order-1 min-h-[280px] overflow-hidden rounded-[2rem] md:order-2 md:min-h-[380px]"><Image src="/images/about/05.jpg" alt="تمرین و آموزش موسیقی" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /></div>
        </section>
        <section className="grid gap-5 md:grid-cols-3">{values.map((item, index) => <article key={item.title} className="rounded-3xl border border-border-default bg-surface-raised p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-7"><span className="mb-5 inline-flex size-11 items-center justify-center rounded-2xl bg-mango/25 font-bold text-elf dark:text-mango">{String(index + 1).padStart(2, "0")}</span><h3 className="mb-3 text-xl font-DanaDemiBold">{item.title}</h3><p className="text-sm leading-8 text-content-secondary">{item.description}</p></article>)}</section>
        <section className="grid grid-cols-2 gap-4 md:grid-cols-3"><div className="relative col-span-2 min-h-[240px] overflow-hidden rounded-3xl md:col-span-1"><Image src="/images/about/06.jpg" alt="لحظه‌ای از فضای موسیقی" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" /></div><div className="relative min-h-[240px] overflow-hidden rounded-3xl"><Image src="/images/about/07.jpg" alt="تجربه یادگیری موسیقی" fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover" /></div><div className="relative min-h-[240px] overflow-hidden rounded-3xl"><Image src="/images/about/08.jpg" alt="آموزش و تمرین ساز" fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover" /></div></section>
      </div>
      <SectionWave edge="top" tone="footer" />
    </main>
  );
}
