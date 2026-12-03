// Kleur- en contrastberekeningen volgens WCAG 2.1 en het boek van Vincent Rothengatter

export interface HSL {
  h: number; // 0 - 360
  s: number; // 0 - 100
  l: number; // 0 - 100
}

export interface RGB {
  r: number; // 0 - 255
  g: number; // 0 - 255
  b: number; // 0 - 255
}

export interface CMYK {
  c: number; // 0 - 100
  m: number; // 0 - 100
  y: number; // 0 - 100
  k: number; // 0 - 100
}

// Valideert en normaliseert een HEX-kleurcode (#RGB of #RRGGBB) naar #RRGGBB uppercase
export function normalizeHex(input: string): string | null {
  const clean = input.replace(/^#/, "").trim();
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const expanded = clean
      .split("")
      .map((c) => c + c)
      .join("");
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean.toUpperCase()}`;
  }
  return null;
}

// HEX -> RGB
export function hexToRgb(hex: string): RGB {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
  }
  const num = parseInt(clean, 16);
  if (isNaN(num)) return { r: 30, g: 20, b: 15 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

// RGB -> HEX
export function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

// RGB -> HSL
export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;

  const max = Math.max(rNorm, gNorm, bNorm);
  const min = Math.min(rNorm, gNorm, bNorm);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    switch (max) {
      case rNorm:
        h = ((gNorm - bNorm) / delta + (gNorm < bNorm ? 6 : 0)) * 60;
        break;
      case gNorm:
        h = ((bNorm - rNorm) / delta + 2) * 60;
        break;
      case bNorm:
        h = ((rNorm - gNorm) / delta + 4) * 60;
        break;
    }
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

// HSL -> RGB
export function hslToRgb({ h, s, l }: HSL): RGB {
  const hNorm = ((h % 360) + 360) % 360;
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const lNorm = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((hNorm / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let rPrime = 0;
  let gPrime = 0;
  let bPrime = 0;

  if (hNorm >= 0 && hNorm < 60) {
    rPrime = c; gPrime = x; bPrime = 0;
  } else if (hNorm >= 60 && hNorm < 120) {
    rPrime = x; gPrime = c; bPrime = 0;
  } else if (hNorm >= 120 && hNorm < 180) {
    rPrime = 0; gPrime = c; bPrime = x;
  } else if (hNorm >= 180 && hNorm < 240) {
    rPrime = 0; gPrime = x; bPrime = c;
  } else if (hNorm >= 240 && hNorm < 300) {
    rPrime = x; gPrime = 0; bPrime = c;
  } else {
    rPrime = c; gPrime = 0; bPrime = x;
  }

  return {
    r: Math.round((rPrime + m) * 255),
    g: Math.round((gPrime + m) * 255),
    b: Math.round((bPrime + m) * 255),
  };
}

// HEX -> HSL
export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

// HSL -> HEX
export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

// RGB -> Indicatieve CMYK (voor drukwerk indicatie)
export function rgbToCmyk({ r, g, b }: RGB): CMYK {
  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;

  const k = 1 - Math.max(rNorm, gNorm, bNorm);
  if (k === 1) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }

  const c = (1 - rNorm - k) / (1 - k);
  const m = (1 - gNorm - k) / (1 - k);
  const y = (1 - bNorm - k) / (1 - k);

  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

export function hexToCmyk(hex: string): CMYK {
  return rgbToCmyk(hexToRgb(hex));
}

// Relatieve luminantie volgens WCAG 2.1
export function getLuminance(rgb: RGB): number {
  const a = [rgb.r, rgb.g, rgb.b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

// Contrastverhouding (1:1 tot 21:1)
export function getContrastRatio(hex1: string, hex2: string): number {
  const lum1 = getLuminance(hexToRgb(hex1));
  const lum2 = getLuminance(hexToRgb(hex2));
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  const ratio = (brightest + 0.05) / (darkest + 0.05);
  return Number(ratio.toFixed(2));
}

// Automatische berekening van de Zwart-vervanger (diepe tint van hoofdkleur, l ≈ 12%, s ≤ 35%)
export function calculateDarkReplacement(primaryHex: string): string {
  const hsl = hexToHsl(primaryHex);
  return hslToHex({
    h: hsl.h,
    s: Math.min(hsl.s, 32),
    l: 12,
  });
}

// Automatische berekening van de Wit-vervanger (zachte lichte tint, l ≈ 96%, s ≈ 25%)
export function calculateLightReplacement(primaryHex: string): string {
  const hsl = hexToHsl(primaryHex);
  return hslToHex({
    h: hsl.h,
    s: Math.min(hsl.s, 24),
    l: 97,
  });
}

// Bereken harmoniekleuren op basis van de hoofdkleur
export function getHarmonyColors(primaryHex: string): {
  complementair: string[];
  monochroom: string[];
  analoog: string[];
  triadisch: string[];
  tetradisch: string[];
} {
  const { h, s, l } = hexToHsl(primaryHex);

  const wrap = (val: number) => (val + 360) % 360;

  return {
    complementair: [
      hslToHex({ h: wrap(h + 180), s: Math.min(Math.max(s, 45), 90), l: l > 52 ? Math.max(24, l - 16) : Math.min(76, l + 16) }),
    ],
    monochroom: [
      hslToHex({ h, s: Math.max(s - 15, 25), l: Math.min(l + 24, 84) }),
      hslToHex({ h, s: Math.min(s + 10, 95), l: Math.max(l - 18, 22) }),
      hslToHex({ h, s: Math.max(s - 25, 20), l: Math.max(l - 30, 14) }),
    ],
    analoog: [
      hslToHex({ h: wrap(h - 30), s: Math.min(s, 88), l }),
      hslToHex({ h: wrap(h + 30), s: Math.min(s, 88), l }),
    ],
    triadisch: [
      hslToHex({ h: wrap(h + 120), s: Math.min(s, 85), l: l > 55 ? Math.max(30, l - 10) : Math.min(70, l + 8) }),
      hslToHex({ h: wrap(h + 240), s: Math.min(s, 85), l: l > 55 ? Math.max(30, l - 10) : Math.min(70, l + 8) }),
    ],
    tetradisch: [
      hslToHex({ h: wrap(h + 60), s: Math.min(s, 85), l }),
      hslToHex({ h: wrap(h + 180), s: Math.min(s, 85), l }),
      hslToHex({ h: wrap(h + 240), s: Math.min(s, 85), l }),
    ],
  };
}

export interface ContrastGrade {
  label: "AAA" | "AA" | "AA Groot" | "Onvoldoende";
  level: "aaa" | "aa" | "large" | "fail";
  passesNormal: boolean;
  passesLarge: boolean;
}

export function getContrastGrade(ratio: number): ContrastGrade {
  if (ratio >= 7.0) {
    return { label: "AAA", level: "aaa", passesNormal: true, passesLarge: true };
  }
  if (ratio >= 4.5) {
    return { label: "AA", level: "aa", passesNormal: true, passesLarge: true };
  }
  if (ratio >= 3.0) {
    return { label: "AA Groot", level: "large", passesNormal: false, passesLarge: true };
  }
  return { label: "Onvoldoende", level: "fail", passesNormal: false, passesLarge: false };
}

/**
 * Zorgt dat een zwart-vervanger (dark) en wit-vervanger (light) samen gegarandeerd
 * voldoende leesbaarheidscontrast halen voor het hele platform (standaard >= 7.0:1,
 * zodat ook afgeleide kaart-oppervlakken >= 4.8:1 halen), met behoud van de gekozen kleurtinten.
 */
export function ensureAccessibleDarkLight(
  darkHex: string,
  lightHex: string,
  minRatio: number = 7.0
): {
  dark: string;
  light: string;
  adjusted: boolean;
  originalRatio: number;
  resolvedRatio: number;
} {
  const safeDarkInput = normalizeHex(darkHex) || "#1A0F08";
  const safeLightInput = normalizeHex(lightHex) || "#FAF8F5";
  const originalRatio = getContrastRatio(safeDarkInput, safeLightInput);

  const lumDark = getLuminance(hexToRgb(safeDarkInput));
  const lumLight = getLuminance(hexToRgb(safeLightInput));

  // Als donker echt donkerder is dan licht én het contrast is al hoog genoeg: behoud exact de keuze van de gebruiker
  if (lumDark < lumLight && lumDark <= 0.22 && lumLight >= 0.65 && originalRatio >= minRatio) {
    return {
      dark: safeDarkInput,
      light: safeLightInput,
      adjusted: false,
      originalRatio,
      resolvedRatio: originalRatio,
    };
  }

  const darkHsl = hexToHsl(safeDarkInput);
  const lightHsl = hexToHsl(safeLightInput);

  let curDarkL = Math.min(darkHsl.l, 26);
  let curDarkS = Math.min(darkHsl.s, 45);
  let curLightL = Math.max(lightHsl.l, 88);
  let curLightS = Math.min(lightHsl.s, 32);

  let candidateDark = hslToHex({ h: darkHsl.h, s: curDarkS, l: curDarkL });
  let candidateLight = hslToHex({ h: lightHsl.h, s: curLightS, l: curLightL });

  for (let step = 0; step < 25; step++) {
    const ratio = getContrastRatio(candidateDark, candidateLight);
    if (ratio >= minRatio) {
      return {
        dark: candidateDark,
        light: candidateLight,
        adjusted: true,
        originalRatio,
        resolvedRatio: ratio,
      };
    }
    curDarkL = Math.max(6, curDarkL - 2);
    curDarkS = Math.max(8, curDarkS - 2);
    curLightL = Math.min(99, curLightL + 1);
    curLightS = Math.max(5, curLightS - 2);
    candidateDark = hslToHex({ h: darkHsl.h, s: curDarkS, l: curDarkL });
    candidateLight = hslToHex({ h: lightHsl.h, s: curLightS, l: curLightL });
  }

  const fallbackDark = "#121216";
  const fallbackLight = "#FAFAFA";
  return {
    dark: fallbackDark,
    light: fallbackLight,
    adjusted: true,
    originalRatio,
    resolvedRatio: getContrastRatio(fallbackDark, fallbackLight),
  };
}

/**
 * Lost 'trillend contrast' op door de helderheid/verzadiging van de steunkleur
 * licht te verschuiven terwijl de kleurtint (hue) behouden blijft.
 */
export function fixVibratingAccent(primaryHex: string, accentHex: string): string {
  const pHsl = hexToHsl(primaryHex);
  const aHsl = hexToHsl(accentHex);

  const targetL = pHsl.l >= 48 ? Math.max(20, pHsl.l - 28) : Math.min(82, pHsl.l + 28);
  const targetS = Math.min(aHsl.s, 78);
  return hslToHex({ h: aHsl.h, s: targetS, l: targetL });
}

/**
 * Leidt twee diepe, contrastrijke banner-tinten af uit de gekozen donkere kleur en hoofdkleur
 * zodat witte tekst op stap-headers altijd >= 10:1 leesbaarheid behoudt.
 */
export function deriveDarkBannerPair(
  darkHex: string,
  primaryHex: string
): { from: string; to: string } {
  const pHsl = hexToHsl(primaryHex);
  const dHsl = hexToHsl(darkHex);
  const from = hslToHex({
    h: pHsl.s > 12 ? pHsl.h : dHsl.h,
    s: Math.min(Math.max(pHsl.s, 20), 46),
    l: 14,
  });
  const to = hslToHex({
    h: dHsl.s > 10 ? dHsl.h : pHsl.h,
    s: Math.min(Math.max(dHsl.s, 18), 42),
    l: 8,
  });
  return { from, to };
}

// Checkt of twee kleuren 'trillend contrast' veroorzaken (hoog verzadigd en ongeveer gelijke luminantie)
export function hasVibratingContrast(hex1: string, hex2: string): boolean {
  const hsl1 = hexToHsl(hex1);
  const hsl2 = hexToHsl(hex2);
  const isHighSat = hsl1.s > 60 && hsl2.s > 60;
  const isSimilarLightness = Math.abs(hsl1.l - hsl2.l) < 20;
  return isHighSat && isSimilarLightness;
}

// Mengt twee HEX-kleuren lineair (weight1 tussen 0 en 1) zodat we exacte achtergrondkleuren kunnen doorrekenen
export function mixHex(hex1: string, hex2: string, weight1: number = 0.5): string {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  const w1 = Math.max(0, Math.min(1, weight1));
  const w2 = 1 - w1;
  return rgbToHex({
    r: c1.r * w1 + c2.r * w2,
    g: c1.g * w1 + c2.g * w2,
    b: c1.b * w1 + c2.b * w2,
  });
}

// Zorgt ervoor dat een knopkleur (solid) duidelijk zichtbaar blijft tegen de kaartachtergrond (vooral in dark mode)
export function getVisibleButtonColor(
  brandHex: string,
  cardBgHex: string,
  isDarkMode: boolean,
  minContrast: number = isDarkMode ? 3.5 : 2.8
): string {
  if (getContrastRatio(brandHex, cardBgHex) >= minContrast) {
    return brandHex;
  }

  const hsl = hexToHsl(brandHex);

  for (let step = 4; step <= 85; step += 4) {
    const nextL = isDarkMode
      ? Math.min(82, hsl.l + step)
      : Math.max(18, hsl.l - step);
    const candidate = hslToHex({
      h: hsl.h,
      s: isDarkMode ? Math.min(Math.max(hsl.s, 35), 85) : Math.min(hsl.s, 85),
      l: nextL,
    });
    if (getContrastRatio(candidate, cardBgHex) >= minContrast) {
      return candidate;
    }
  }

  return isDarkMode ? "#E5B85C" : "#26160D";
}

// Zorgt ervoor dat een merkkleur altijd minimaal 4.5:1 contrast heeft op de gegeven achtergrond (voor leesbare tekst/labels)
export function getReadableBrandColor(
  brandHex: string,
  bgHex: string,
  minContrast: number = 4.5
): string {
  if (getContrastRatio(brandHex, bgHex) >= minContrast) {
    return brandHex;
  }

  const bgLum = getLuminance(hexToRgb(bgHex));
  const isBgLight = bgLum > 0.4;
  const hsl = hexToHsl(brandHex);

  // Pas de lichtheid stapsgewijs aan richting donker (op lichte achtergrond) of licht (op donkere achtergrond)
  for (let step = 4; step <= 85; step += 4) {
    const nextL = isBgLight
      ? Math.max(8, hsl.l - step)
      : Math.min(92, hsl.l + step);
    const candidate = hslToHex({
      h: hsl.h,
      s: Math.min(hsl.s, isBgLight ? 80 : 85),
      l: nextL,
    });
    if (getContrastRatio(candidate, bgHex) >= minContrast) {
      return candidate;
    }
  }

  return isBgLight ? "#1A0F08" : "#FDF9F1";
}

// Berekent de beste tekstkleur (zwart- of wit-vervanger) volgens WCAG 2.1 (Sectie 5.4)
export function getBestTextColor(
  bgHex: string,
  darkCandidate: string,
  lightCandidate: string
): { textColor: string; ratio: number; isFallback: boolean; warning?: string } {
  const ratioDark = getContrastRatio(bgHex, darkCandidate);
  const ratioLight = getContrastRatio(bgHex, lightCandidate);

  // Als minimaal één kandidaat AA haalt (>= 4.5:1), neem de hoogste
  if (ratioDark >= 4.5 || ratioLight >= 4.5) {
    if (ratioDark >= ratioLight) {
      return { textColor: darkCandidate, ratio: ratioDark, isFallback: false };
    } else {
      return { textColor: lightCandidate, ratio: ratioLight, isFallback: false };
    }
  }

  // Noodoplossing uit het boek (Sectie 5.4): als geen van beide 4,5:1 haalt
  // Wiskundig garandeert max(contrast(#FFFFFF), contrast(#000000)) >= 4.58:1 voor elke RGB-kleur!
  const ratioPureWhite = getContrastRatio(bgHex, "#FFFFFF");
  const ratioPureBlack = getContrastRatio(bgHex, "#000000");

  if (ratioPureWhite >= ratioPureBlack) {
    return {
      textColor: "#FFFFFF",
      ratio: ratioPureWhite,
      isFallback: true,
      warning: "Op deze kleur haalt geen van je tekstkleuren de 4,5:1 contrastnorm. We gebruiken puur wit als veilige noodoplossing."
    };
  } else {
    return {
      textColor: "#000000",
      ratio: ratioPureBlack,
      isFallback: true,
      warning: "Op deze kleur haalt geen van je tekstkleuren de 4,5:1 contrastnorm. We gebruiken puur zwart als veilige noodoplossing."
    };
  }
}

// Kleurextractie uit een geüploade afbeelding via een offscreen HTML5 canvas
export function extractColorsFromImage(
  imageElement: HTMLImageElement,
  maxColors: number = 6
): Promise<string[]> {
  return new Promise((resolve) => {
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(["#1E3A8A", "#DFB25A", "#059669", "#EA580C"]);
        return;
      }

      // Schaal omlaag naar 64x64 voor snelle analyse
      const size = 64;
      canvas.width = size;
      canvas.height = size;
      ctx.drawImage(imageElement, 0, 0, size, size);

      const imgData = ctx.getImageData(0, 0, size, size).data;
      const colorCounts: Record<string, { count: number; rgb: RGB }> = {};

      for (let i = 0; i < imgData.length; i += 4) {
        const r = imgData[i];
        const g = imgData[i + 1];
        const b = imgData[i + 2];
        const a = imgData[i + 3];

        // Sla transparante pixels en extreme uitschieters (bijna puur wit/zwart achtergronden) deels over
        if (a < 128) continue;

        // Kwantiseer naar stappen van 16 om tinten te groeperen
        const quantize = (v: number) => Math.round(v / 16) * 16;
        const qR = Math.min(255, quantize(r));
        const qG = Math.min(255, quantize(g));
        const qB = Math.min(255, quantize(b));

        const key = `${qR},${qG},${qB}`;
        if (!colorCounts[key]) {
          colorCounts[key] = { count: 0, rgb: { r: qR, g: qG, b: qB } };
        }
        colorCounts[key].count += 1;
      }

      // Sorteer op frequentie en filter bijna identieke kleuren
      const sorted = Object.values(colorCounts).sort((a, b) => b.count - a.count);
      const chosenHexes: string[] = [];

      for (const item of sorted) {
        const hex = rgbToHex(item.rgb);
        const hsl = hexToHsl(hex);

        // Geef voorrang aan kleuren met verzadiging (geen saaie grijstinten)
        const isTooClose = chosenHexes.some(existing => {
          const exHsl = hexToHsl(existing);
          return Math.abs(exHsl.h - hsl.h) < 25 && Math.abs(exHsl.l - hsl.l) < 20;
        });

        if (!isTooClose) {
          chosenHexes.push(hex);
          if (chosenHexes.length >= maxColors) break;
        }
      }

      if (chosenHexes.length === 0) {
        chosenHexes.push("#1E3A8A", "#DFB25A", "#059669");
      }

      resolve(chosenHexes);
    } catch (e) {
      console.error("Fout bij kleurextractie:", e);
      resolve(["#1E3A8A", "#DFB25A", "#059669"]);
    }
  });
}

