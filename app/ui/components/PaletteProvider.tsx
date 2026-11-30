"use client";

import { useEffect } from "react";
import { API_BASE_URL } from "@/lib/config";
import { applyPalette } from "@/lib/palettes";

export default function PaletteProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let cancelled = false;
    const loadPalette = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/Appearance/active`, { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json() as { paletteId?: string };
        if (!cancelled) applyPalette(data.paletteId ?? "charbagh-classic");
      } catch {
        if (!cancelled) applyPalette("charbagh-classic");
      }
    };
    void loadPalette();

    const sync = (event: Event) => {
      const custom = event as CustomEvent<string>;
      if (custom.detail) applyPalette(custom.detail);
      else void loadPalette();
    };
    window.addEventListener("charbagh-palette-change", sync);
    return () => {
      cancelled = true;
      window.removeEventListener("charbagh-palette-change", sync);
    };
  }, []);

  return <>{children}</>;
}
