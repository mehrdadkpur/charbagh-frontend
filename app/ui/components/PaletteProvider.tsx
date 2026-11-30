"use client";

import { useEffect } from "react";
import { API_BASE_URL } from "@/lib/config";
import { applyPalette } from "@/lib/palettes";

export default function PaletteProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let cancelled = false;
    let hasAppliedPalette = false;

    const loadPalette = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/Appearance/active`, {
          cache: "no-store",
        });
        if (!response.ok) {
          if (!hasAppliedPalette && !cancelled) {
            applyPalette("charbagh-classic");
            hasAppliedPalette = true;
          }
          return;
        }

        const data = await response.json() as { paletteId?: string };
        if (!cancelled) {
          applyPalette(data.paletteId ?? "charbagh-classic");
          hasAppliedPalette = true;
        }
      } catch {
        // Keep the last successfully applied palette if the API is temporarily unavailable.
        if (!cancelled && !hasAppliedPalette) {
          applyPalette("charbagh-classic");
          hasAppliedPalette = true;
        }
      }
    };

    const sync = (event: Event) => {
      const custom = event as CustomEvent<string>;
      if (custom.detail) {
        applyPalette(custom.detail);
        hasAppliedPalette = true;
      } else {
        void loadPalette();
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void loadPalette();
    };

    void loadPalette();
    window.addEventListener("charbagh-palette-change", sync);
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      cancelled = true;
      window.removeEventListener("charbagh-palette-change", sync);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  return <>{children}</>;
}
