"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  getBestTextColor,
  getContrastRatio,
  getReadableBrandColor,
  getVisibleButtonColor,
  mixHex,
} from "@/lib/color/colorUtils";

const PUBLIC_ROUTES = new Set(["/", "/login"]);

function loadGoogleFont(fontName?: string) {
  if (!fontName || fontName === "Inter" || typeof document === "undefined") return;
  const id = `vsg-font-${fontName.toLowerCase().replace(/\s+/g, "-")}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName)}:wght@400;600;700;800;900&display=swap`;
  document.head.appendChild(link);
}

export function BrandThemeSync() {
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const root = document.documentElement;
    const isPublicRoute = !pathname || PUBLIC_ROUTES.has(pathname) || pathname.startsWith("/auth");

    const resetToDefault = () => {
      root.style.removeProperty("--brand-primary-start");
      root.style.removeProperty("--brand-primary-end");
      root.style.removeProperty("--brand-btn-bg");
      root.style.removeProperty("--brand-accent-text");
      root.style.removeProperty("--brand-soft-bg");
      root.style.removeProperty("--brand-border");
      root.style.removeProperty("--brand-dark");
      root.style.removeProperty("--brand-light");
      root.style.removeProperty("--on-primary");
      root.style.removeProperty("--on-accent");
      root.style.removeProperty("--accent-btn-border");
      root.style.removeProperty("--surface");
      root.style.removeProperty("--section-bg");
      root.style.removeProperty("--text");
      root.style.removeProperty("--font-heading");
      root.style.removeProperty("--font-body");
      document.title = "Vin's Survival Gids";
    };

    const applyTheme = () => {
      try {
        // Op publieke pagina's (zoals de homepage en inlogpagina) altijd de standaard huisstijl tonen
        if (isPublicRoute) {
          resetToDefault();
          return;
        }

        const activeUserId: string | null = localStorage.getItem("vsg_active_user_id");
        if (!activeUserId) {
          resetToDefault();
          return;
        }

        let activeH3: any = null;
        const raw = localStorage.getItem(`vsg_h3_data_${activeUserId}`);
        if (raw) {
          try {
            activeH3 = JSON.parse(raw);
          } catch (e) {}
        }

        const stylePref = localStorage.getItem(`vsg_custom_style_active_${activeUserId}`);
        const isStyleActive = stylePref === "true";

        if (activeH3 && isStyleActive && activeH3.colors?.primary) {
          const { primary, accent, dark, light } = activeH3.colors;
          const safeDark = dark || "#160C05";
          const safeLight = light || "#FAF8F5";
          const safeAccent = accent || primary;

          // Detecteer Dark vs Light mode accuraat (zowel via class als via resolvedTheme)
          const isDarkMode = root.classList.contains("dark") || resolvedTheme === "dark";

          // Bereken exacte surface & card-achtergrond (zodat WCAG-contrast 100% klopt op kaarten)
          const surfaceHex = isDarkMode ? safeDark : safeLight;
          const sectionBgHex = isDarkMode
            ? mixHex(safeDark, safeLight, 0.84)
            : mixHex(safeLight, safeDark, 0.93);
          const textHex = isDarkMode ? safeLight : safeDark;

          // Bereken een strakke, egale knopkleur die altijd zichtbaar blijft (vooral in dark mode!)
          const visibleBtnBg = getVisibleButtonColor(primary, sectionBgHex, isDarkMode);
          const visibleAccentBg = getVisibleButtonColor(safeAccent, sectionBgHex, isDarkMode);

          // Bereken WCAG-veilige tekstkleuren op de egale knoppen (>= 4.5:1)
          const onPrimary = getBestTextColor(visibleBtnBg, safeDark, safeLight).textColor;
          const onAccent = getBestTextColor(visibleAccentBg, safeDark, safeLight).textColor;

          // Bereken WCAG-veilige accent-tekstkleur voor koppen, badges en links op kaarten (>= 4.8:1)
          const readableAccent = getReadableBrandColor(primary, sectionBgHex, 4.8);

          const accentButtonBorder =
            getContrastRatio(visibleAccentBg, sectionBgHex) < 3.0
              ? `1.5px solid ${textHex}`
              : "none";

          // Injecteer CSS variabelen
          root.style.setProperty("--brand-primary-start", visibleBtnBg);
          root.style.setProperty("--brand-primary-end", visibleAccentBg);
          root.style.setProperty("--brand-btn-bg", visibleBtnBg);
          root.style.setProperty("--brand-accent-text", readableAccent);
          root.style.setProperty(
            "--brand-soft-bg",
            `color-mix(in srgb, ${visibleBtnBg} ${isDarkMode ? "18%" : "11%"}, transparent)`
          );
          root.style.setProperty(
            "--brand-border",
            `color-mix(in srgb, ${visibleBtnBg} ${isDarkMode ? "42%" : "32%"}, transparent)`
          );
          root.style.setProperty("--brand-dark", safeDark);
          root.style.setProperty("--brand-light", safeLight);
          root.style.setProperty("--on-primary", onPrimary);
          root.style.setProperty("--on-accent", onAccent);
          root.style.setProperty("--accent-btn-border", accentButtonBorder);

          root.style.setProperty("--surface", surfaceHex);
          root.style.setProperty("--section-bg", sectionBgHex);
          root.style.setProperty("--text", textHex);

          // Typografie (laad alleen het gekozen lettertype dynamisch)
          if (activeH3.typography?.headingFont) {
            loadGoogleFont(activeH3.typography.headingFont);
            root.style.setProperty("--font-heading", `'${activeH3.typography.headingFont}', sans-serif`);
          }
          if (activeH3.typography?.bodyFont) {
            loadGoogleFont(activeH3.typography.bodyFont);
            root.style.setProperty("--font-body", `'${activeH3.typography.bodyFont}', sans-serif`);
          }

          if (activeH3.companyName) {
            document.title = `${activeH3.companyName} • Vin's Survival Gids`;
          }
        } else {
          // Reset naar standaardspecificaties van het boek
          resetToDefault();
        }
      } catch (e) {
        console.error("Fout in BrandThemeSync:", e);
      }
    };

    // Voer direct uit
    applyTheme();

    // 1. Luister naar aangepaste brand-stijlwijzigingen
    window.addEventListener("vsg_brand_style_changed", applyTheme);
    window.addEventListener("storage", applyTheme);

    // 2. Observeer DOM class veranderingen op <html> (dark mode toggle van next-themes)
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "attributes" && m.attributeName === "class") {
          applyTheme();
          break;
        }
      }
    });

    observer.observe(root, { attributes: true, attributeFilter: ["class"] });

    return () => {
      window.removeEventListener("vsg_brand_style_changed", applyTheme);
      window.removeEventListener("storage", applyTheme);
      observer.disconnect();
    };
  }, [resolvedTheme, pathname]);

  return null;
}
