import RoutesHeader from "@/app/ui/components/RoutesHeader";
import SectionWave from "@/app/ui/components/SectionWave";
import { fetchInstruments } from "@/lib/requests";
import InstrumentCard from "../ui/components/InstrumentCard";

export const metadata = { title: "سازشناسی | آموزشگاه موسیقی چهارباغ", description: "با سازهای موسیقی و ویژگی‌های آن‌ها آشنا شوید." };

export default async function InstrumentsPage() {
  const { instruments } = await fetchInstruments();
  const activeInstruments = instruments.filter((instrument) => instrument.isActive);
  return (
    <main className="relative w-full overflow-hidden bg-surface-page">
      <RoutesHeader pageTitle="سازشناسی" boldText="ساز دلخواهت را" Highlight="کشف کن" />
      <section className="container mx-auto px-4 pb-14 sm:pb-20">
        <div className="mx-auto mb-10 max-w-3xl text-center"><p className="text-sm font-DanaMedium text-elf dark:text-mango">از اولین نت تا انتخاب ساز</p><h2 className="mt-3 text-2xl font-MorabbaBold leading-relaxed text-content-primary sm:text-4xl">هر ساز، دنیایی از صدا و احساس</h2><p className="mt-4 text-sm leading-8 text-content-secondary sm:text-base">با ویژگی‌ها و صدای سازهای مختلف آشنا شوید تا انتخابی متناسب با سلیقه و هدف آموزشی خود داشته باشید.</p></div>
        {activeInstruments.length ? <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{activeInstruments.map((instrument) => <InstrumentCard instrument={instrument} key={instrument.id} />)}</div> : <p className="my-12 rounded-3xl border border-border-default bg-surface-raised p-10 text-center text-content-muted">در حال حاضر سازی برای نمایش وجود ندارد.</p>}
      </section>
      <SectionWave edge="top" tone="footer" />
    </main>
  );
}
