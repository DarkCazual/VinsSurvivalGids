"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  deriveDarkBannerPair,
  ensureAccessibleDarkLight,
  getBestTextColor,
  getContrastRatio,
  getReadableBrandColor,
  getVisibleButtonColor,
  mixHex,
  normalizeHex,
} from "@/lib/color/colorUtils";

const PUBLIC_ROUTES = new Set(["/", "/login"]);

const BRAND_CSS_PROPS = [
  "--brand-primary-start",
  "--brand-primary-end",
  "--brand-btn-bg",
  "--brand-accent-text",
  "--brand-accent-on-dark",
  "--brand-header-from",
  "--brand-header-to",
  "--brand-soft-bg",
  "--brand-border",
  "--brand-dark",
  "--brand-light",
  "--on-primary",
  "--on-accent",
  "--accent-btn-border",
  "--surface",
  "--section-bg",
  "--text",
  "--font-heading",
  "--font-body",
];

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

export function clearBrandThemeFromRoot(root: HTMLElement) {
  for (const prop of BRAND_CSS_PROPS) {
    root.style.removeProperty(prop);
  }
}

export function applyBrandPaletteToRoot(
  root: HTMLElement,
  colors: { primary: string; accent?: string; dark?: string; light?: string },
  isDarkMode: boolean,
  typography?: { headingFont?: string; bodyFont?: string }
) {
  const safePrimary = normalizeHex(colors.primary) || "#C9922E";
  const safeAccent = normalizeHex(colors.accent || "") || safePrimary;
  const rawDark = normalizeHex(colors.dark || "") || "#1A0F08";
  const rawLight = normalizeHex(colors.light || "") || "#FAF8F5";

  // Waarborg altijd een contrastrijk donker/licht paar (>= 7.0:1) met behoud van de gekozen kleurtinten
  const accessible = ensureAccessibleDarkLight(rawDark, rawLight, 7.0);
  const resolvedDark = accessible.dark;
  const resolvedLight = accessible.light;

  // Bereken exacte surface & kaart-achtergrond (zodat WCAG AA+ contrast op pagina én kaarten altijd klopt)
  const surfaceHex = isDarkMode ? resolvedDark : resolvedLight;
  const sectionBgHex = isDarkMode
    ? mixHex(resolvedDark, resolvedLight, 0.85)
    : mixHex(resolvedLight, resolvedDark, 0.93);
  const textHex = isDarkMode ? resolvedLight : resolvedDark;

  // Bereken strakke, egale knopkleuren die altijd zichtbaar blijven tegen kaarten
  const visibleBtnBg = getVisibleButtonColor(safePrimary, sectionBgHex, isDarkMode, isDarkMode ? 3.5 : 3.0);
  const visibleAccentBg = getVisibleButtonColor(safeAccent, sectionBgHex, isDarkMode, isDarkMode ? 3.5 : 3.0);

  // Bereken WCAG-veilige tekstkleuren op knoppen (>= 4.5:1)
  const onPrimary = getBestTextColor(visibleBtnBg, resolvedDark, resolvedLight).textColor;
  const onAccent = getBestTextColor(visibleAccentBg, resolvedDark, resolvedLight).textColor;

  // Bereken WCAG-veilige accent-tekstkleur voor koppen/labels op kaarten (>= 4.8:1)
  const readableAccent = getReadableBrandColor(safePrimary, sectionBgHex, 4.8);

  // Donkere header-banner tinten + gegarandeerd leesbare accentkleur op donkere banners (>= 5.0:1)
  const banner = deriveDarkBannerPair(resolvedDark, safePrimary);
  const readableAccentOnDark = getReadableBrandColor(
    safeAccent !== safePrimary ? safeAccent : safePrimary,
    banner.from,
    5.0
  );

  const accentButtonBorder =
    getContrastRatio(visibleAccentBg, sectionBgHex) < 3.0
      ? `1.5px solid ${textHex}`
      : "none";

  root.style.setProperty("--brand-primary-start", visibleBtnBg);
  root.style.setProperty("--brand-primary-end", visibleAccentBg);
  root.style.setProperty("--brand-btn-bg", visibleBtnBg);
  root.style.setProperty("--brand-accent-text", readableAccent);
  root.style.setProperty("--brand-accent-on-dark", readableAccentOnDark);
  root.style.setProperty("--brand-header-from", banner.from);
  root.style.setProperty("--brand-header-to", banner.to);
  root.style.setProperty(
    "--brand-soft-bg",
    `color-mix(in srgb, ${visibleBtnBg} ${isDarkMode ? "18%" : "11%"}, transparent)`
  );
  root.style.setProperty(
    "--brand-border",
    `color-mix(in srgb, ${visibleBtnBg} ${isDarkMode ? "42%" : "32%"}, transparent)`
  );
  root.style.setProperty("--brand-dark", resolvedDark);
  root.style.setProperty("--brand-light", resolvedLight);
  root.style.setProperty("--on-primary", onPrimary);
  root.style.setProperty("--on-accent", onAccent);
  root.style.setProperty("--accent-btn-border", accentButtonBorder);

  root.style.setProperty("--surface", surfaceHex);
  root.style.setProperty("--section-bg", sectionBgHex);
  root.style.setProperty("--text", textHex);

  if (typography?.headingFont) {
    loadGoogleFont(typography.headingFont);
    root.style.setProperty("--font-heading", `'${typography.headingFont}', sans-serif`);
  }
  if (typography?.bodyFont) {
    loadGoogleFont(typography.bodyFont);
    root.style.setProperty("--font-body", `'${typography.bodyFont}', sans-serif`);
  }
}

export function BrandThemeSync() {
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const root = document.documentElement;
    const isPublicRoute = !pathname || PUBLIC_ROUTES.has(pathname) || pathname.startsWith("/auth");

    const resetToDefault = () => {
      clearBrandThemeFromRoot(root);
      document.title = "Vin's Survival Gids";
    };

    const applyTheme = () => {
      try {
        // Op publieke pagina's (homepage, login) altijd de standaard huisstijl tonen
        if (isPublicRoute) {
          resetToDefault();
          return;
        }

        // Op lokale preview-pagina beheert AvatarPreviewClient zelf de live-test toggle
        if (pathname === "/avatar-preview") {
          return;
        }

        const activeUserId: string | null = localStorage.getItem("vsg_active_user_id");
        if (!activeUserId) {
          resetToDefault();
          return;
        }

        let activeH3: {
          companyName?: string;
          colors?: { primary?: string; accent?: string; dark?: string; light?: string };
          typography?: { headingFont?: string; bodyFont?: string };
        } | null = null;
        const raw = localStorage.getItem(`vsg_h3_data_${activeUserId}`);
        if (raw) {
          try {
            activeH3 = JSON.parse(raw);
          } catch {
            activeH3 = null;
          }
        }

        const stylePref = localStorage.getItem(`vsg_custom_style_active_${activeUserId}`);
        const isStyleActive = stylePref === "true";

        if (activeH3 && isStyleActive && activeH3.colors?.primary) {
          const isDarkMode = root.classList.contains("dark") || resolvedTheme === "dark";
          applyBrandPaletteToRoot(
            root,
            {
              primary: activeH3.colors.primary,
              accent: activeH3.colors.accent,
              dark: activeH3.colors.dark,
              light: activeH3.colors.light,
            },
            isDarkMode,
            activeH3.typography
          );

          if (activeH3.companyName) {
            document.title = `${activeH3.companyName} • Vin's Survival Gids`;
          }
        } else {
          resetToDefault();
        }
      } catch (e) {
        console.error("Fout in BrandThemeSync:", e);
      }
    };

    applyTheme();

    window.addEventListener("vsg_brand_style_changed", applyTheme);
    window.addEventListener("storage", applyTheme);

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
