import type { ReactNode } from "react";

type SectionWaveProps = {
  edge: "top" | "bottom";
  tone: "page" | "subtle" | "brand" | "footer";
  className?: string;
};

const toneClasses: Record<SectionWaveProps["tone"], string> = {
  page: "text-surface-page",
  subtle: "text-surface-subtle",
  brand: "text-elf dark:text-surface-page",
  footer: "text-greenDark",
};

export default function SectionWave({ edge, tone, className = "" }: SectionWaveProps) {
  const path = edge === "top"
    ? "M0 0H1200V22C1040 43 940 12 780 24C600 39 500 44 330 25C190 10 105 13 0 29Z"
    : "M0 28C105 13 190 10 330 25C500 44 600 39 780 24C940 12 1040 43 1200 22V64H0Z";

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1200 64"
      preserveAspectRatio="none"
      className={`block h-8 w-full sm:h-12 ${toneClasses[tone]} ${className}`}
    >
      <path d={path} fill="currentColor" />
    </svg>
  );
}
