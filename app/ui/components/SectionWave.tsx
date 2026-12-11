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
  // A deeper, asymmetric curve gives each section a more visible but still soft transition.
  const path = edge === "top"
    ? "M0 0H1200V38C1060 72 940 12 780 34C600 60 500 82 330 46C190 18 105 28 0 58Z"
    : "M0 58C105 28 190 18 330 46C500 82 600 60 780 34C940 12 1060 72 1200 38V100H0Z";

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1200 100"
      preserveAspectRatio="none"
      className={`block h-12 w-full sm:h-16 ${toneClasses[tone]} ${className}`}
    >
      <path d={path} fill="currentColor" />
    </svg>
  );
}
