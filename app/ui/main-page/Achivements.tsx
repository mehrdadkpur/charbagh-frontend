import Image from "next/image";

const highlights = [
  {
    title: "مسیر یادگیری روشن",
    description: "از آشنایی با ساز و مبانی موسیقی تا تمرین منظم و پیشرفت مرحله‌به‌مرحله.",
    icon: "♫",
    number: "۰۱",
  },
  {
    title: "انتخاب آگاهانه ساز",
    description: "با سازهای مختلف آشنا شوید و با توجه به علاقه و هدف خود مسیر مناسب‌تان را پیدا کنید.",
    icon: "♪",
    number: "۰۲",
  },
  {
    title: "همراهی آموزشی",
    description: "با بررسی دوره‌ها و آشنایی با مدرسین، برای شروع یا ادامه یادگیری تصمیم دقیق‌تری بگیرید.",
    icon: "♬",
    number: "۰۳",
  },
];

export default function Achievements() {
  return (
    <section className="w-full overflow-hidden bg-surface-subtle">
      <div className="container mx-auto px-4 py-16 sm:py-20">
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
          <p className="text-sm font-DanaMedium text-elf dark:text-mango">تجربه یادگیری در چهارباغ</p>
          <h2 className="mt-3 text-2xl font-MorabbaBold leading-relaxed text-content-primary sm:text-4xl md:text-5xl">
            موسیقی را با علاقه و برنامه دنبال کنید
          </h2>
          <p className="mt-4 text-sm leading-8 text-content-secondary sm:text-base">
            برای شروع یک مسیر هنری، شناخت درست و برنامه‌ریزی اهمیت زیادی دارد.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {highlights.map((item) => (
            <article key={item.title} className="group relative overflow-hidden rounded-3xl border border-border-default bg-surface-raised p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-8">
              <span className="absolute left-5 top-4 text-4xl font-bold text-elf/10 dark:text-elf/20">{item.number}</span>
              <span aria-hidden="true" className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-mango/25 text-4xl text-elf transition-transform duration-300 group-hover:rotate-6 dark:text-mango">{item.icon}</span>
              <h3 className="mb-3 text-lg font-DanaDemiBold text-content-primary sm:text-xl">{item.title}</h3>
              <p className="text-sm leading-8 text-content-secondary">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
      <Image src="/images/shapes/vector.png" alt="" width={1920} height={169} className="block w-full dark:hidden" />
      <Image src="/images/shapes/vector-dark-1.png" alt="" width={1920} height={169} className="hidden w-full dark:block" />
    </section>
  );
}
