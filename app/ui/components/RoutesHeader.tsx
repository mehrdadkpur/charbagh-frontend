import Navigation from "../main-page/Navigation";
import SectionWave from "./SectionWave";
import { Music2 } from "lucide-react";

interface HeaderProps { pageTitle: string; boldText: string; Highlight: string; }

export default function RoutesHeader({ pageTitle, boldText, Highlight }: HeaderProps) {
  return (
    <header className="relative mb-10 overflow-hidden bg-elf text-white dark:bg-greenDark sm:mb-14">
      <div className="pointer-events-none absolute -left-24 top-16 size-80 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -left-8 top-32 size-52 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full bg-mango/10 blur-3xl" />
      <div className="relative z-10">
        <Navigation />
        <div className="mx-auto flex min-h-[250px] max-w-5xl flex-col items-center justify-center px-5 pb-12 pt-10 text-center sm:min-h-[300px] sm:pb-16 md:min-h-[340px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-DanaMedium text-white/90 sm:text-sm"><Music2 size={16} className="text-mango" aria-hidden="true" />{pageTitle}</span>
          <h1 className="mt-6 flex flex-col items-center gap-2 font-MorabbaBold text-3xl leading-[1.55] sm:text-4xl md:text-5xl lg:text-6xl"><span>{boldText}</span><span className="rounded-2xl bg-mango px-4 py-1.5 text-greenDark shadow-lg shadow-black/10 sm:rounded-3xl sm:px-6">{Highlight}</span></h1>
          <div className="mt-7 h-1 w-16 rounded-full bg-white/35" />
        </div>
        <SectionWave edge="bottom" tone="page" />
      </div>
    </header>
  );
}
