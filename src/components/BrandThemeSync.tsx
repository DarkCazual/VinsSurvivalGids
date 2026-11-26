"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { getBestTextColor, getContrastRatio, getReadableBrandColor } from "@/lib/color/colorUtils";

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

          // Bereken WCAG-veilige tekstkleuren
          const onPrimary = getBestTextColor(primary, dark, light).textColor;
          const onAccent = getBestTextColor(accent, dark, light).textColor;

          const accentButtonBorder = getContrastRatio(accent, light) < 3.0 ? `1.5px solid ${dark}` : "none";

          // Injecteer primaire CSS variabelen
          root.style.setProperty("--brand-primary-start", primary);
          root.style.setProperty("--brand-primary-end", accent);
          root.style.setProperty("--brand-dark", dark);
          root.style.setProperty("--brand-light", light);
          root.style.setProperty("--on-primary", onPrimary);
          root.style.setProperty("--on-accent", onAccent);
          root.style.setProperty("--accent-btn-border", accentButtonBorder);

          // Detecteer Dark vs Light mode accuraat (zowel via class als via resolvedTheme)
          const isDarkMode = root.classList.contains("dark") || resolvedTheme === "dark";
          const activeSurface = isDarkMode ? (dark || "#160C05") : (light || "#FAF8F5");

          // Bereken WCAG-veilige accent-tekstkleur op de actieve achtergrond (altijd >= 4.5:1 contrast)
          const readableAccent = getReadableBrandColor(primary, activeSurface, 4.5);
          root.style.setProperty("--brand-accent-text", readableAccent);
          root.style.setProperty(
            "--brand-soft-bg",
            `color-mix(in srgb, ${primary} ${isDarkMode ? "16%" : "11%"}, transparent)`
          );
          root.style.setProperty(
            "--brand-border",
            `color-mix(in srgb, ${primary} ${isDarkMode ? "38%" : "32%"}, transparent)`
          );

          if (!isDarkMode) {
            // LIGHT MODE:
            // Achtergrond is de lichte merkkleur (off-white / cream), tekst is de donkere merkkleur
            root.style.setProperty("--surface", light || "#FAF8F5");
            root.style.setProperty("--text", dark || "#160C05");
            // Secties/cards krijgen een zachte, dekkende tint zodat tekst en knoppen perfect leesbaar zijn
            root.style.setProperty("--section-bg", `color-mix(in srgb, ${light || "#FAF8F5"} 92%, ${dark || "#160C05"} 8%)`);
          } else {
            // DARK MODE:
            // Achtergrond is de donkere merkkleur (diep espresso/zwart), tekst is de lichte merkkleur
            root.style.setProperty("--surface", dark || "#160C05");
            root.style.setProperty("--text", light || "#FAF8F5");
            // Secties/cards krijgen een subtiel lichtere tint van het donkere canvas
            root.style.setProperty("--section-bg", `color-mix(in srgb, ${dark || "#160C05"} 84%, ${light || "#FAF8F5"} 16%)`);
          }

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
