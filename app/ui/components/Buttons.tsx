import type { ButtonHTMLAttributes, DetailedHTMLProps } from "react";

interface ButtonProps {
  name: string;
  btntype?: DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>;
}

const baseClassName =
  "box-border inline-flex min-h-11 items-center justify-center rounded-xl border border-transparent px-4 py-2.5 text-sm font-semibold leading-5 shadow-sm transition-colors focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50";

export const SuccessButton = ({ name, btntype }: ButtonProps) => (
  <button
    {...btntype}
    className={`${baseClassName} bg-status-success-solid text-white hover:brightness-95 focus-visible:ring-status-success/20 ${btntype?.className ?? ""}`}
  >
    {name}
  </button>
);

export const GrayButton = ({ name, btntype }: ButtonProps) => (
  <button
    type="button"
    {...btntype}
    className={`${baseClassName} bg-surface-muted text-content-primary hover:bg-surface-subtle focus-visible:ring-elf/20 ${btntype?.className ?? ""}`}
  >
    {name}
  </button>
);

export const DangerButton = ({ name, btntype }: ButtonProps) => (
  <button
    type="button"
    {...btntype}
    className={`${baseClassName} bg-status-danger-solid text-white hover:brightness-95 focus-visible:ring-status-danger/20 ${btntype?.className ?? ""}`}
  >
    {name}
  </button>
);

export const WarningButton = ({ name, btntype }: ButtonProps) => (
  <button
    type="button"
    {...btntype}
    className={`${baseClassName} bg-status-warning-solid text-white hover:brightness-95 focus-visible:ring-status-warning/20 ${btntype?.className ?? ""}`}
  >
    {name}
  </button>
);
