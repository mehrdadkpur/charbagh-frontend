import Navigation from "../main-page/Navigation";
import MusicRotation from "../main-page/MusicRotation";
import Image from "next/image";

interface HeaderProps {
  pageTitle: string;
  boldText: string;
  Highlight: string;
}

const RoutesHeader = ({ pageTitle, boldText, Highlight }: HeaderProps) => {
  return (
    <div className="group relative mb-12 overflow-hidden bg-elf sm:mb-16 md:mb-20">
      <Navigation />
      <div className="flex flex-col items-center justify-center gap-y-4 py-6 sm:gap-y-5 sm:py-8 md:gap-y-6 md:py-10">
        <div className="font-Dana text-base text-mango sm:text-lg">
          {pageTitle}
        </div>
        <div className="flex flex-col items-center justify-center gap-y-6 py-2 text-center font-MorabbaBold text-2xl text-white sm:gap-y-8 sm:text-3xl md:gap-y-10 md:text-4xl lg:text-5xl xl:text-7xl">
          <span>{boldText}</span>
          <span className="rounded-2xl bg-mango px-2 py-2 text-content-primary sm:rounded-3xl sm:px-3 sm:py-3">
            {Highlight}
          </span>
        </div>
      </div>
      <MusicRotation />
      <div className="w-full">
        <Image src="/images/shapes/header.png" alt="" aria-hidden="true" width={1920} height={169} className="block w-full dark:hidden" priority />
        <Image src="/images/shapes/header-dark.png" alt="" aria-hidden="true" width={1920} height={169} className="hidden w-full dark:block" priority />
      </div>
    </div>
  );
};

export default RoutesHeader;
