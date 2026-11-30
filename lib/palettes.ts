export type PaletteId = "charbagh-classic" | "modern-sage" | "midnight-emerald";

export interface SitePalette {
  id: PaletteId;
  name: string;
  description: string;
  colors: string[];
  tokens: Record<string, string>;
}

export const SITE_PALETTES: SitePalette[] = [
  {
    id: "charbagh-classic",
    name: "Charbagh Classic",
    description: "سبزآبی و طلایی؛ هویت رنگی فعلی چهارباغ",
    colors: ["#088370", "#066d5e", "#f9bf58", "#e6f3f1", "#fef2de"],
    tokens: {
      primary: "#088370", primaryHover: "#066d5e", primaryActive: "#05594e",
      secondary: "#f9bf58", secondaryHover: "#f2ad36", secondaryForeground: "#39280b",
      elf100: "#e6f3f1", elf200: "#cee6e2", elf300: "#b5dad4", elf400: "#8bc8be",
      elf500: "#63b5a8", elf600: "#4ba99a", elf700: "#52a89b", elf800: "#429f92", elf900: "#399c8d",
      mango100: "#fef9ee", mango200: "#fef2de", mango300: "#fdeccd", mango400: "#fbe2b8",
      mango500: "#f9d99f", mango600: "#f8d18c", mango700: "#fbd28a", mango800: "#f8ce80", mango900: "#facc79",
      surfacePage: "#ffffff", surfaceSubtle: "#f7faf9", surfaceRaised: "#ffffff", surfaceMuted: "#eef3f1",
      contentPrimary: "#152422", contentSecondary: "#536461", contentMuted: "#5f6e68",
      borderDefault: "#dce7e4", borderStrong: "#b8ccc7",
      greenDark: "#152422"
    }
  },
  {
    id: "modern-sage",
    name: "Modern Sage",
    description: "سبز مریم‌گلی با خنثی‌های گرم و خاکی",
    colors: ["#526B57", "#3F5745", "#D6A77A", "#E8EEE5", "#F5EBDD"],
    tokens: {
      primary: "#526B57", primaryHover: "#3F5745", primaryActive: "#344638",
      secondary: "#D6A77A", secondaryHover: "#C58F60", secondaryForeground: "#352619",
      elf100: "#E8EEE5", elf200: "#D8E2D5", elf300: "#C4D2C0", elf400: "#A8BDA4",
      elf500: "#8FA98C", elf600: "#718F74", elf700: "#526B57", elf800: "#3F5745", elf900: "#344638",
      mango100: "#FBF5EC", mango200: "#F5EBDD", mango300: "#EEDFCB", mango400: "#E7D2B8",
      mango500: "#DFC3A3", mango600: "#D6A77A", mango700: "#D09B6A", mango800: "#C58F60", mango900: "#B77D4F",
      surfacePage: "#fbfcf9", surfaceSubtle: "#f2f5ef", surfaceRaised: "#ffffff", surfaceMuted: "#e8eee5",
      contentPrimary: "#26352B", contentSecondary: "#526354", contentMuted: "#5b6b59",
      borderDefault: "#dce5d8", borderStrong: "#b7c7b4",
      greenDark: "#26352B"
    }
  },
  {
    id: "midnight-emerald",
    name: "Midnight Emerald",
    description: "زمردی عمیق و مدرن بر اساس پالت ارسالی شما",
    colors: ["#071D16", "#0E3B2E", "#174D38", "#2E7D5B", "#5EBE97", "#D6F7E8"],
    tokens: {
      primary: "#2E7D5B", primaryHover: "#174D38", primaryActive: "#0E3B2E",
      secondary: "#5EBE97", secondaryHover: "#2E7D5B", secondaryForeground: "#071D16",
      elf100: "#D6F7E8", elf200: "#B9EED5", elf300: "#91E0BC", elf400: "#5EBE97",
      elf500: "#45A982", elf600: "#2E946D", elf700: "#2E7D5B", elf800: "#174D38", elf900: "#0E3B2E",
      mango100: "#E9FBF2", mango200: "#D6F7E8", mango300: "#B9EED5", mango400: "#91E0BC",
      mango500: "#5EBE97", mango600: "#45A982", mango700: "#2E946D", mango800: "#174D38", mango900: "#0E3B2E",
      surfacePage: "#f4fbf7", surfaceSubtle: "#eaf7f0", surfaceRaised: "#ffffff", surfaceMuted: "#d6f7e8",
      contentPrimary: "#071D16", contentSecondary: "#174D38", contentMuted: "#3f6651",
      borderDefault: "#c3e5d2", borderStrong: "#8ec7a9",
      greenDark: "#071D16"
    }
  }
];

export function applyPalette(paletteId: string) {
  const palette = SITE_PALETTES.find(item => item.id === paletteId) ?? SITE_PALETTES[0];
  const root = document.documentElement;
  const set = (name: string, value: string) => root.style.setProperty(name, value);
  const t = palette.tokens;
  set("--brand-primary", t.primary);
  set("--brand-primary-hover", t.primaryHover);
  set("--brand-primary-active", t.primaryActive);
  set("--brand-primary-foreground", "#ffffff");
  set("--brand-secondary", t.secondary);
  set("--brand-secondary-hover", t.secondaryHover);
  set("--brand-secondary-foreground", t.secondaryForeground);
  set("--green-dark", t.greenDark);
  for (const key of ["surfacePage", "surfaceSubtle", "surfaceRaised", "surfaceMuted", "contentPrimary", "contentSecondary", "contentMuted", "borderDefault", "borderStrong"]) {
    const cssName = key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
    set(`--palette-${cssName}`, t[key]);
  }
  for (const [key, value] of Object.entries(t)) {
    if (key.startsWith("elf") || key.startsWith("mango")) {
      const prefix = key.startsWith("elf") ? "--elf-" : "--mango-";
      set(prefix + key.replace(/^(elf|mango)/, "").toLowerCase(), value);
    }
  }
  root.dataset.palette = palette.id;
}
