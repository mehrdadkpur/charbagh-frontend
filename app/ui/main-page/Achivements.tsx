import SectionWave from "@/app/ui/components/SectionWave";

const highlights = [
  {
    title: "مسیر یادگیری روشن",
    description: "از آشنایی با ساز و مبانی موسیقی تا تمرین منظم و پیشرفت مرحله‌به‌مرحله.",
    icon: "♫",
    number: "۰۱",
    english: "A CLEAR PATH",
  },
  {
    title: "انتخاب آگاهانه ساز",
    description: "با سازهای مختلف آشنا شوید و با توجه به علاقه و هدف خود مسیر مناسب‌تان را پیدا کنید.",
    icon: "♪",
    number: "۰۲",
    english: "FIND YOUR SOUND",
  },
  {
    title: "همراهی آموزشی",
    description: "با بررسی دوره‌ها و آشنایی با مدرسین، برای شروع یا ادامه یادگیری تصمیم دقیق‌تری بگیرید.",
    icon: "♬",
    number: "۰۳",
    english: "GUIDED LEARNING",
  },
];

export default function Achievements() {
  return (
    <section className="home-achievements relative isolate w-full overflow-hidden bg-transparent py-20 sm:py-28">
      <div aria-hidden="true" className="home-achievements-glow pointer-events-none absolute -right-48 top-10 size-[34rem] rounded-full" />
      <div className="container relative mx-auto px-4">
        <div className="home-achievements-heading mx-auto mb-14 max-w-3xl text-center sm:mb-20">
          <span className="inline-flex items-center gap-3 text-[10px] font-DanaMedium tracking-[.32em] text-[#d4ae70] sm:text-xs">
            <span className="h-px w-8 bg-[#d4ae70]/60" />
            THE CHARBAGH EXPERIENCE
            <span className="h-px w-8 bg-[#d4ae70]/60" />
          </span>
          <p className="mt-5 text-sm font-DanaMedium text-[#d4ae70]">تجربه یادگیری در چهارباغ</p>
          <h2 className="mt-3 text-3xl font-MorabbaBold leading-[1.65] text-[#f1eee5] sm:text-4xl md:text-5xl">
            موسیقی را با علاقه و برنامه دنبال کنید
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-[#bdc9c1] sm:text-base">
            برای شروع یک مسیر هنری، شناخت درست و برنامه‌ریزی اهمیت زیادی دارد.
          </p>
        </div>

        <div className="home-achievements-grid grid gap-5 lg:grid-cols-3">
          {highlights.map((item, index) => (
            <article key={item.title} className="home-achievement-card group relative flex min-h-[330px] flex-col overflow-hidden rounded-[1.75rem] border border-[#d4ae70]/20 bg-[linear-gradient(155deg,rgba(23,48,38,.78),rgba(8,22,17,.88))] p-7 shadow-[0_22px_65px_rgba(0,0,0,.2)] backdrop-blur-sm transition duration-500 hover:-translate-y-2 hover:border-[#d4ae70]/55 sm:p-9" style={{ "--achievement-index": index } as React.CSSProperties}>
              <span aria-hidden="true" className="home-achievement-number absolute -left-2 -top-8 select-none font-MorabbaBold text-[8.5rem] leading-none text-[#d4ae70]/[.07] transition duration-700 group-hover:text-[#d4ae70]/[.13]">{item.number}</span>
              <div className="relative z-10 flex items-start justify-between">
                <span className="flex size-14 items-center justify-center rounded-2xl border border-[#d4ae70]/25 bg-[#d4ae70]/[.08] text-3xl text-[#e2c18c] shadow-[0_0_30px_rgba(212,174,112,.06)] transition duration-500 group-hover:rotate-6 group-hover:border-[#d4ae70]/60 group-hover:bg-[#d4ae70]/15">{item.icon}</span>
                <span className="pt-2 text-[9px] tracking-[.24em] text-[#d4ae70]/65">{item.english}</span>
              </div>
              <div className="relative z-10 mt-auto pt-16">
                <span className="mb-3 block h-px w-12 bg-gradient-to-l from-[#d4ae70] to-transparent transition-all duration-500 group-hover:w-20" />
                <h3 className="mb-3 text-xl font-DanaDemiBold text-[#f1eee5] transition-colors duration-300 group-hover:text-[#e7c994] sm:text-2xl">{item.title}</h3>
                <p className="text-sm leading-8 text-[#bdc9c1]">{item.description}</p>
              </div>
              <span aria-hidden="true" className="home-achievement-index absolute bottom-7 left-7 text-xs tracking-[.2em] text-[#d4ae70]/55">0{index + 1} / 03</span>
            </article>
          ))}
        </div>
      </div>
      <SectionWave edge="bottom" tone="page" />
    </section>
  );
}
