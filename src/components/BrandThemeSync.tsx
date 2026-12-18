"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ensureAccessibleDarkLight,
  getBestTextColor,
  getContrastRatio,
  getReadableBrandColor,
  normalizeHex,
} from "@/lib/color/colorUtils";

const PUBLIC_ROUTES = new Set(["/", "/login", "/privacy", "/voorwaarden"]);

const BRAND_CSS_PROPS = [
  "--brand-primary-start",
  "--brand-primary-end",
  "--brand-btn-bg",
  "--brand-btn-border",
  "--brand-raw-primary",
  "--brand-raw-accent",
  "--brand-card-primary",
  "--brand-on-card-primary",
  "--brand-accent-text",
  "--brand-accent-on-dark",
  "--brand-header-from",
  "--brand-header-to",
  "--brand-banner-text",
  "--brand-banner-pill-bg",
  "--brand-banner-pill-border",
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

const DEFAULT_FAVICON_HREF = "/icon.svg";
let faviconRequestCounter = 0;

function setFaviconLinks(href: string, mimeType: string) {
  const existingLinks = Array.from(
    document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="shortcut icon"]')
  );

  for (const link of existingLinks) {
    if (link.id === "vsg-dynamic-favicon") continue;
    if (!link.getAttribute("data-vsg-default-href")) {
      link.setAttribute("data-vsg-default-href", link.getAttribute("href") || DEFAULT_FAVICON_HREF);
    }
    link.href = href;
    link.type = mimeType;
  }

  let managed = document.getElementById("vsg-dynamic-favicon") as HTMLLinkElement | null;
  if (!managed) {
    managed = document.createElement("link");
    managed.id = "vsg-dynamic-favicon";
    managed.rel = "icon";
    document.head.appendChild(managed);
  }
  managed.type = mimeType;
  managed.href = href;
}

/**
 * Werkt het browsertabblad-icoon (favicon) live bij naar het geüploade logo van de gebruiker
 * met zacht afgeronde hoeken (vult het hele vierkant), of herstelt het standaard icoon.
 */
export function applyFaviconToDocument(iconUrl: string | null) {
  if (typeof document === "undefined") return;
  const reqId = ++faviconRequestCounter;

  if (!iconUrl) {
    const existingLinks = Array.from(
      document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="shortcut icon"]')
    );
    const managed = document.getElementById("vsg-dynamic-favicon");
    if (managed) managed.remove();

    for (const link of existingLinks) {
      const original = link.getAttribute("data-vsg-default-href");
      if (original) {
        link.href = original;
      }
    }
    return;
  }

  if (iconUrl.startsWith("data:image/svg+xml")) {
    setFaviconLinks(iconUrl, "image/svg+xml");
    return;
  }

  // Zet rasterlogo direct om naar een 64x64 zacht afgerond, gevuld favicon-vierkant
  const img = new Image();
  img.onload = () => {
    if (reqId !== faviconRequestCounter) return;
    try {
      const size = 64;
      const r = 13;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setFaviconLinks(iconUrl, "image/png");
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.lineTo(size - r, 0);
      ctx.quadraticCurveTo(size, 0, size, r);
      ctx.lineTo(size, size - r);
      ctx.quadraticCurveTo(size, size, size - r, size);
      ctx.lineTo(r, size);
      ctx.quadraticCurveTo(0, size, 0, size - r);
      ctx.lineTo(0, r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.closePath();
      ctx.clip();

      const w = img.naturalWidth || img.width || size;
      const h = img.naturalHeight || img.height || size;
      const ratio = w / h;
      const scale =
        ratio >= 0.82 && ratio <= 1.22
          ? Math.max(size / w, size / h)
          : Math.min(size / w, size / h);
      const dw = w * scale;
      const dh = h * scale;
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
      setFaviconLinks(canvas.toDataURL("image/png"), "image/png");
    } catch {
      setFaviconLinks(iconUrl, "image/png");
    }
  };
  img.onerror = () => {
    if (reqId !== faviconRequestCounter) return;
    setFaviconLinks(iconUrl, "image/png");
  };
  img.src = iconUrl;
}

export function clearBrandThemeFromRoot(root: HTMLElement, restoreTheme?: string) {
  for (const prop of BRAND_CSS_PROPS) {
    root.style.removeProperty(prop);
  }
  root.removeAttribute("data-brand-tone");
  if (restoreTheme === "dark") {
    root.classList.add("dark");
  } else if (restoreTheme === "light") {
    root.classList.remove("dark");
  }
}

/**
 * Past het gekozen 4-kleurenpalet van de gebruiker toe op het hele platform.
 * De helderheid van de HOOFDKLEUR bepaalt automatisch of het platform donker of licht is:
 * - Donkere hoofdkleur (witte tekst >= 4.5:1): donker platform met zwart-vervanger als achtergrond,
 *   exacte hoofdkleur als kaartvlakken met witte tekst, en exacte steunkleur voor knoppen.
 * - Lichte hoofdkleur (zoals lime #C9EF1F, geel, oker, pastel): fris licht platform met puur wit
 *   als achtergrond, wit-vervanger als kaarten, exacte hoofdkleur voor de stap-banners met donkere tekst,
 *   en exacte steunkleur voor knoppen. Geen rare donkere mengkleuren meer!
 */
export function applyBrandPaletteToRoot(
  root: HTMLElement,
  colors: { primary: string; accent?: string; dark?: string; light?: string },
  typography?: { headingFont?: string; bodyFont?: string }
) {
  const safePrimary = normalizeHex(colors.primary) || "#C9922E";
  const safeAccent = normalizeHex(colors.accent || "") || safePrimary;
  const rawDark = normalizeHex(colors.dark || "") || "#1A0F08";
  const rawLight = normalizeHex(colors.light || "") || "#FAF8F5";

  // Waarborg een leesbaar donker/licht paar met behoud van de gekozen kleurtinten
  const accessible = ensureAccessibleDarkLight(rawDark, rawLight, 7.0);
  const resolvedDark = accessible.dark;
  const resolvedLight = accessible.light;

  // De HOOFDKLEUR bepaalt zelf of het platform donker of licht wordt!
  const isPrimaryDark = getContrastRatio("#FFFFFF", safePrimary) >= 4.5;

  // Synchroniseer de Tailwind `dark` class op <html> met de toon van de hoofdkleur,
  // zodat borders en subtiele tinten 100% kloppen (bijv. geen witte borders op een witte site).
  if (isPrimaryDark) {
    if (!root.classList.contains("dark")) root.classList.add("dark");
    root.setAttribute("data-brand-tone", "dark");
  } else {
    if (root.classList.contains("dark")) root.classList.remove("dark");
    root.setAttribute("data-brand-tone", "light");
  }

  // Oppervlakken en basistekst
  const surfaceHex = isPrimaryDark ? resolvedDark : "#FFFFFF";
  const sectionBgHex = isPrimaryDark
    ? safePrimary
    : resolvedLight.toUpperCase() === "#FFFFFF"
    ? "#F4F5F7"
    : resolvedLight;
  const textHex = isPrimaryDark ? "#FFFFFF" : resolvedDark;

  // Knoppen gebruiken altijd de EXACTE steunkleur (nooit verminkt naar een andere tint)
  const buttonBg = safeAccent;
  const onButton = getBestTextColor(buttonBg, resolvedDark, "#FFFFFF").textColor;
  const btnContrastOnCard = getContrastRatio(buttonBg, sectionBgHex);
  const btnBorderColor =
    btnContrastOnCard < 2.2
      ? isPrimaryDark
        ? "rgba(255,255,255,0.45)"
        : `color-mix(in srgb, ${resolvedDark} 32%, transparent)`
      : "transparent";

  // Accent-tekst op kaarten:
  // - Donkere hoofdkleur: leesbare steunkleur op de hoofdkleur-kaart
  // - Lichte hoofdkleur: leesbare steunkleur (of donkere variant) op de lichte kaart
  const readableAccent = isPrimaryDark
    ? getReadableBrandColor(safeAccent, sectionBgHex, 4.8)
    : getReadableBrandColor(
        getContrastRatio(safeAccent, sectionBgHex) >= getContrastRatio(safePrimary, sectionBgHex)
          ? safeAccent
          : safePrimary,
        sectionBgHex,
        4.8
      );

  // Stap-banner (top header in H3): altijd in de EXACTE gekozen hoofdkleur!
  const bannerFrom = safePrimary;
  const bannerTo = isPrimaryDark ? resolvedDark : safePrimary;
  const bannerText = isPrimaryDark
    ? "#FFFFFF"
    : getBestTextColor(safePrimary, resolvedDark, "#000000").textColor;
  const readableAccentOnBanner = getReadableBrandColor(safeAccent, safePrimary, 4.5);
  const bannerPillBg = isPrimaryDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)";
  const bannerPillBorder = isPrimaryDark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.18)";

  const accentButtonBorder =
    btnContrastOnCard < 2.2
      ? `1.5px solid ${isPrimaryDark ? "#FFFFFF" : resolvedDark}`
      : "none";

  root.style.setProperty("--brand-raw-primary", safePrimary);
  root.style.setProperty("--brand-raw-accent", safeAccent);
  root.style.setProperty("--brand-card-primary", safePrimary);
  root.style.setProperty("--brand-on-card-primary", bannerText);

  root.style.setProperty("--brand-primary-start", buttonBg);
  root.style.setProperty("--brand-primary-end", safePrimary);
  root.style.setProperty("--brand-btn-bg", buttonBg);
  root.style.setProperty("--brand-btn-border", btnBorderColor);
  root.style.setProperty("--brand-accent-text", readableAccent);
  root.style.setProperty("--brand-accent-on-dark", readableAccentOnBanner);
  root.style.setProperty("--brand-header-from", bannerFrom);
  root.style.setProperty("--brand-header-to", bannerTo);
  root.style.setProperty("--brand-banner-text", bannerText);
  root.style.setProperty("--brand-banner-pill-bg", bannerPillBg);
  root.style.setProperty("--brand-banner-pill-border", bannerPillBorder);
  root.style.setProperty(
    "--brand-soft-bg",
    isPrimaryDark
      ? `color-mix(in srgb, ${safeAccent} 16%, transparent)`
      : `color-mix(in srgb, ${safePrimary} 26%, transparent)`
  );
  root.style.setProperty(
    "--brand-border",
    isPrimaryDark
      ? `color-mix(in srgb, ${safeAccent} 45%, transparent)`
      : `color-mix(in srgb, ${safePrimary} 65%, ${resolvedDark} 20%)`
  );
  root.style.setProperty("--brand-dark", resolvedDark);
  root.style.setProperty("--brand-light", resolvedLight);
  root.style.setProperty("--on-primary", onButton);
  root.style.setProperty("--on-accent", onButton);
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
      clearBrandThemeFromRoot(root, resolvedTheme);
      applyFaviconToDocument(null);
      document.title = "Vin's Survival Gids";
    };

    const applyTheme = () => {
      try {
        if (isPublicRoute) {
          resetToDefault();
          return;
        }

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
          logo?: {
            uploadedLogoUrl?: string;
            selectedLogoUrl?: string;
            faviconDataUrl?: string;
          };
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
        const isStyleExplicitlyOff = stylePref === "false";
        const uploadedLogo = activeH3?.logo?.uploadedLogoUrl || "";
        const faviconUrl =
          uploadedLogo ||
          activeH3?.logo?.faviconDataUrl ||
          activeH3?.logo?.selectedLogoUrl ||
          null;

        if (activeH3 && isStyleActive && activeH3.colors?.primary) {
          applyBrandPaletteToRoot(
            root,
            {
              primary: activeH3.colors.primary,
              accent: activeH3.colors.accent,
              dark: activeH3.colors.dark,
              light: activeH3.colors.light,
            },
            activeH3.typography
          );

          applyFaviconToDocument(faviconUrl);

          if (activeH3.companyName) {
            document.title = `${activeH3.companyName} • Vin's Survival Gids`;
          }
        } else {
          clearBrandThemeFromRoot(root, resolvedTheme);

          // Geüpload eigen logo direct als favicon tonen, tenzij gebruiker eigen stijl bewust uitzet
          if (uploadedLogo && !isStyleExplicitlyOff) {
            applyFaviconToDocument(faviconUrl);
            if (activeH3?.companyName) {
              document.title = `${activeH3.companyName} • Vin's Survival Gids`;
            }
          } else {
            applyFaviconToDocument(null);
            document.title = "Vin's Survival Gids";
          }
        }
      } catch (e) {
        console.error("Fout in BrandThemeSync:", e);
      }
    };

    applyTheme();

    window.addEventListener("vsg_brand_style_changed", applyTheme);
    window.addEventListener("storage", applyTheme);

    return () => {
      window.removeEventListener("vsg_brand_style_changed", applyTheme);
      window.removeEventListener("storage", applyTheme);
    };
  }, [resolvedTheme, pathname]);

  return null;
}
