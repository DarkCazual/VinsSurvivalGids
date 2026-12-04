"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ColorPaletteData, ColorHarmony, LogoType } from "./types";
import { InteractiveColorWheel } from "./InteractiveColorWheel";
import {
  hexToRgb,
  hexToCmyk,
  hexToHsl,
  hslToHex,
  normalizeHex,
  getContrastRatio,
  getContrastGrade,
  getHarmonyColors,
  calculateDarkReplacement,
  calculateLightReplacement,
  hasVibratingContrast,
  fixVibratingAccent,
  ensureAccessibleDarkLight,
  getBestTextColor,
  getReadableBrandColor,
  mixHex,
  extractColorsFromImage,
} from "@/lib/color/colorUtils";
import {
  Check,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Eye,
  Upload,
  Pipette,
  Image as ImageIcon,
  RotateCcw,
  Wand2,
  Sun,
  Moon,
  ArrowLeftRight,
  Copy,
  CreditCard,
  Monitor,
  ShieldCheck,
} from "lucide-react";

interface KleurenPaletProps {
  data: ColorPaletteData;
  companyName: string;
  selectedLogoType: LogoType | "";
  logoUrl?: string;
  onChange: (updated: ColorPaletteData) => void;
  onNext: () => void;
  onBack: () => void;
}

const COLOR_MEANINGS = [
  { name: "Blauw", hex: "#1E3A8A", meaning: "Vertrouwen, autoriteit, degelijkheid, stabiliteit (tech, finance, zorg)." },
  { name: "Groen", hex: "#059669", meaning: "Groei, duurzaamheid, rust, natuurlijk, gezondheid (duurzaam, tuin, bio)." },
  { name: "Oker / Goud", hex: "#C9922E", meaning: "Kwaliteit, ambacht, warmte, premium gevoel (horeca, meubelmaker, directie)." },
  { name: "Oranje", hex: "#EA580C", meaning: "Energie, nuchterheid, actie, toegankelijk, vrolijk (bouw, sport, jeugd)." },
  { name: "Rood", hex: "#DC2626", meaning: "Passie, urgentie, daadkracht, warmte (eten, hulpdiensten, sport)." },
  { name: "Paars", hex: "#7C3AED", meaning: "Luxe, creativiteit, wijsheid, innovatie (coaching, design, creatief)." },
  { name: "Bruin", hex: "#78350F", meaning: "Aards, robuust, ambachtelijk, betrouwbaar (hout, koffie, outdoor)." },
  { name: "Antraciet", hex: "#1F2937", meaning: "Modern, strak, zakelijk, tijdloos, minimalistisch (architectuur, SaaS)." },
];

const DARK_PRESETS = [
  { label: "Espresso", hex: "#1A0F08" },
  { label: "Nachtblauw", hex: "#0F172A" },
  { label: "Antraciet", hex: "#18181B" },
  { label: "Bosdonker", hex: "#0D1F17" },
  { label: "Puur Zwart", hex: "#111111" },
];

const LIGHT_PRESETS = [
  { label: "Warm Crème", hex: "#FAF8F5" },
  { label: "Sneeuwwit", hex: "#F8FAFC" },
  { label: "Zacht Zand", hex: "#F5F1E8" },
  { label: "Koel Mist", hex: "#F1F5F9" },
  { label: "Puur Wit", hex: "#FFFFFF" },
];

const HARMONY_DESCRIPTIONS: Record<ColorHarmony, string> = {
  complementair: "Tegenover elkaar op het wiel (180°) — maximaal contrast en directe aandacht.",
  monochroom: "Tinten uit dezelfde kleurfamilie — maximale rust, luxe en eenheid.",
  analoog: "Buurkleuren (±30°) — harmonieus, natuurlijk en toegankelijk.",
  triadisch: "Gelijkzijdige driehoek (120°) — levendig, creatief en gebalanceerd.",
  tetradisch: "Vierhoek op het wiel — rijk palet voor speelse, veelzijdige merken.",
};

/** Veilig HEX-invoerveld dat tussentijds typen toestaat zonder kleuren kapot te maken */
function SafeHexInput({
  value,
  onCommit,
  ariaLabel,
  className = "",
}: {
  value: string;
  onCommit: (validHex: string) => void;
  ariaLabel: string;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const displayValue = draft ?? value.toUpperCase();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.toUpperCase();
    setDraft(raw);
    const normalized = normalizeHex(raw);
    if (normalized) {
      onCommit(normalized);
    }
  };

  const handleBlur = () => {
    if (draft !== null) {
      const normalized = normalizeHex(draft);
      if (normalized) {
        onCommit(normalized);
      }
      setDraft(null);
    }
  };

  return (
    <input
      type="text"
      value={displayValue}
      onChange={handleChange}
      onBlur={handleBlur}
      maxLength={7}
      aria-label={ariaLabel}
      spellCheck={false}
      className={`font-mono font-bold uppercase focus:outline-none ${className}`}
    />
  );
}

function ContrastBadge({ ratio, soft = false }: { ratio: number; soft?: boolean }) {
  const grade = getContrastGrade(ratio);

  if (soft && !grade.passesNormal) {
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap bg-black/5 dark:bg-white/10 text-[var(--text)] opacity-85 border-black/15 dark:border-white/20">
        {ratio.toFixed(1)}:1 ({ratio < 3.0 ? "Toon-op-toon ✓" : "Grote tekst ✓"})
      </span>
    );
  }

  const styles =
    grade.level === "aaa" || grade.level === "aa"
      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
      : grade.level === "large"
        ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35"
        : "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/35";

  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap ${styles}`}>
      {ratio.toFixed(1)}:1 ({grade.label}
      {grade.passesNormal ? " ✓" : " !"})
    </span>
  );
}

export function KleurenPalet({
  data,
  companyName,
  logoUrl,
  onChange,
  onNext,
  onBack,
}: KleurenPaletProps) {
  const initPrimary = normalizeHex(data.primary || "#1E3A8A") || "#1E3A8A";
  const initAccent = normalizeHex(data.accent || "#DFB25A") || "#DFB25A";
  const initDark = normalizeHex(data.dark || "") || calculateDarkReplacement(initPrimary);
  const initLight = normalizeHex(data.light || "") || calculateLightReplacement(initPrimary);

  const [primary, setPrimary] = useState(initPrimary);
  const [accent, setAccent] = useState(initAccent);
  const [dark, setDark] = useState(initDark);
  const [light, setLight] = useState(initLight);
  const [harmony, setHarmony] = useState<ColorHarmony>(data.harmony || "complementair");

  // Houd bij of zwart/wit-vervanger handmatig aangepast is, zodat het kleurenwiel ze niet ongevraagd overschrijft
  const [darkManual, setDarkManual] = useState(
    () => initDark.toUpperCase() !== calculateDarkReplacement(initPrimary).toUpperCase()
  );
  const [lightManual, setLightManual] = useState(
    () => initLight.toUpperCase() !== calculateLightReplacement(initPrimary).toUpperCase()
  );

  // Kleurenwiel interactie state
  const [activeWheelHandle, setActiveWheelHandle] = useState<"primary" | "accent">("primary");
  const [linkHarmony, setLinkHarmony] = useState(true);

  // Preview state
  const [previewMode, setPreviewMode] = useState<"light" | "dark">("light");
  const [previewTab, setPreviewTab] = useState<"website" | "card">("website");
  const [showPsychology, setShowPsychology] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  // Kleurextractie uit afbeelding
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Synchroniseer met async geladen data uit localStorage / database (zonder cascading effect)
  const makeSig = (c: Pick<ColorPaletteData, "primary" | "accent" | "dark" | "light" | "harmony">) =>
    `${c.primary || ""}|${c.accent || ""}|${c.dark || ""}|${c.light || ""}|${c.harmony || ""}`;

  const incomingSig = makeSig(data);
  const [lastPropSig, setLastPropSig] = useState(incomingSig);
  const [lastEmittedSig, setLastEmittedSig] = useState(incomingSig);

  if (incomingSig !== lastPropSig) {
    setLastPropSig(incomingSig);
    if (incomingSig !== lastEmittedSig) {
      setLastEmittedSig(incomingSig);
      const p = normalizeHex(data.primary || "") || primary;
      const a = normalizeHex(data.accent || "") || accent;
      const d = normalizeHex(data.dark || "") || calculateDarkReplacement(p);
      const l = normalizeHex(data.light || "") || calculateLightReplacement(p);
      setPrimary(p);
      setAccent(a);
      setDark(d);
      setLight(l);
      if (data.harmony) setHarmony(data.harmony);
    }
  }

  const emitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingEmitRef = useRef<ColorPaletteData | null>(null);

  useEffect(() => {
    return () => {
      if (emitTimerRef.current) {
        clearTimeout(emitTimerRef.current);
      }
      if (pendingEmitRef.current) {
        onChange(pendingEmitRef.current);
        pendingEmitRef.current = null;
      }
    };
  }, [onChange]);

  const emitChange = useCallback(
    (patch: Partial<ColorPaletteData>, immediate: boolean = false) => {
      const next: ColorPaletteData = {
        ...data,
        primary,
        accent,
        dark,
        light,
        harmony,
        ...patch,
      };
      const nextSig = `${next.primary || ""}|${next.accent || ""}|${next.dark || ""}|${next.light || ""}|${next.harmony || ""}`;

      if (emitTimerRef.current) {
        clearTimeout(emitTimerRef.current);
        emitTimerRef.current = null;
      }

      if (immediate) {
        pendingEmitRef.current = null;
        setLastEmittedSig(nextSig);
        onChange(next);
      } else {
        pendingEmitRef.current = next;
        emitTimerRef.current = setTimeout(() => {
          emitTimerRef.current = null;
          const payload = pendingEmitRef.current;
          pendingEmitRef.current = null;
          if (payload) {
            setLastEmittedSig(nextSig);
            onChange(payload);
          }
        }, 160);
      }
    },
    [data, primary, accent, dark, light, harmony, onChange]
  );

  // Bereken harmoniekleuren op basis van hoofdkleur
  const harmonies = getHarmonyColors(primary);
  const activeHarmonies = harmonies[harmony] || [];

  // WCAG 2.1 contrastberekeningen
  const contrastDarkOnLight = getContrastRatio(dark, light);
  const darkLightGrade = getContrastGrade(contrastDarkOnLight);
  const bestTextOnPrimary = getBestTextColor(primary, dark, light);
  const bestTextOnAccent = getBestTextColor(accent, dark, light);
  const bestTextOnDark = getBestTextColor(dark, dark, light);
  const bestTextOnLight = getBestTextColor(light, dark, light);
  const contrastPrimaryOnLight = getContrastRatio(primary, light);
  const contrastPrimaryOnDark = getContrastRatio(primary, dark);
  const isVibrating = hasVibratingContrast(primary, accent);
  const hasAnyContrastIssue =
    !darkLightGrade.passesNormal ||
    isVibrating ||
    bestTextOnPrimary.isFallback ||
    bestTextOnAccent.isFallback;

  // Live handlers
  const handlePrimaryChange = useCallback(
    (newHex: string) => {
      const valid = normalizeHex(newHex);
      if (!valid) return;
      setPrimary(valid);

      const nextDark = darkManual ? dark : calculateDarkReplacement(valid);
      const nextLight = lightManual ? light : calculateLightReplacement(valid);
      if (!darkManual) setDark(nextDark);
      if (!lightManual) setLight(nextLight);

      let nextAccent = accent;
      if (linkHarmony) {
        const newHarmonies = getHarmonyColors(valid);
        nextAccent = newHarmonies[harmony]?.[0] || accent;
        setAccent(nextAccent);
      }

      emitChange({
        primary: valid,
        accent: nextAccent,
        dark: nextDark,
        light: nextLight,
      });
    },
    [darkManual, dark, lightManual, light, accent, linkHarmony, harmony, emitChange]
  );

  const handleAccentChange = useCallback(
    (newHex: string, detachHarmony: boolean = false) => {
      const valid = normalizeHex(newHex);
      if (!valid) return;
      setAccent(valid);
      if (detachHarmony && linkHarmony) {
        setLinkHarmony(false);
      }
      emitChange({ accent: valid });
    },
    [linkHarmony, emitChange]
  );

  const handleDarkChange = useCallback(
    (newHex: string, isAutoReset: boolean = false) => {
      const valid = normalizeHex(newHex);
      if (!valid) return;
      setDark(valid);
      setDarkManual(!isAutoReset);
      emitChange({ dark: valid });
    },
    [emitChange]
  );

  const handleLightChange = useCallback(
    (newHex: string, isAutoReset: boolean = false) => {
      const valid = normalizeHex(newHex);
      if (!valid) return;
      setLight(valid);
      setLightManual(!isAutoReset);
      emitChange({ light: valid });
    },
    [emitChange]
  );

  const handleSelectHarmony = (newHarmony: ColorHarmony) => {
    setHarmony(newHarmony);
    setLinkHarmony(true);
    const cand = harmonies[newHarmony]?.[0];
    if (cand) {
      setAccent(cand);
      emitChange({ harmony: newHarmony, accent: cand });
    } else {
      emitChange({ harmony: newHarmony });
    }
  };

  const handleSwapPrimaryAccent = () => {
    const nextPrimary = accent;
    const nextAccent = primary;
    setPrimary(nextPrimary);
    setAccent(nextAccent);
    setLinkHarmony(false);
    const nextDark = darkManual ? dark : calculateDarkReplacement(nextPrimary);
    const nextLight = lightManual ? light : calculateLightReplacement(nextPrimary);
    if (!darkManual) setDark(nextDark);
    if (!lightManual) setLight(nextLight);
    emitChange({
      primary: nextPrimary,
      accent: nextAccent,
      dark: nextDark,
      light: nextLight,
    });
  };

  // 1-klik automatische contrastreparatie met behoud van gekozen kleurtinten
  const handleAutoFixContrast = () => {
    const fixedPair = ensureAccessibleDarkLight(dark, light, 7.5);
    const fixedAccent = isVibrating ? fixVibratingAccent(primary, accent) : accent;

    setDark(fixedPair.dark);
    setLight(fixedPair.light);
    setAccent(fixedAccent);
    if (fixedPair.adjusted) {
      setDarkManual(true);
      setLightManual(true);
    }

    emitChange({
      dark: fixedPair.dark,
      light: fixedPair.light,
      accent: fixedAccent,
    });
  };

  const handleCopyHex = (hex: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => { });
    }
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1600);
  };

  // Upload & extractie handler
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setUploadPreview(result);
      processImageForColors(result);
    };
    reader.readAsDataURL(file);
  };

  const processImageForColors = (imageUrl: string) => {
    setIsExtracting(true);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = async () => {
      const colors = await extractColorsFromImage(img, 6);
      setExtractedColors(colors);
      setIsExtracting(false);
      if (colors.length >= 1) {
        handlePrimaryChange(colors[0]);
      }
      if (colors.length >= 2) {
        handleAccentChange(colors[1], true);
      }
    };
    img.onerror = () => setIsExtracting(false);
    img.src = imageUrl;
  };

  const handleEyeDropper = async () => {
    if (typeof window !== "undefined" && "EyeDropper" in window) {
      try {
        const eyeDropper = new (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex?: string }> } }).EyeDropper();
        const result = await eyeDropper.open();
        if (result?.sRGBHex) {
          if (activeWheelHandle === "primary") {
            handlePrimaryChange(result.sRGBHex);
          } else {
            handleAccentChange(result.sRGBHex, true);
          }
        }
      } catch {
        // geannuleerd
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const confirmPalette = () => {
    if (emitTimerRef.current) {
      clearTimeout(emitTimerRef.current);
      emitTimerRef.current = null;
    }
    pendingEmitRef.current = null;
    const next: ColorPaletteData = {
      ...data,
      primary,
      accent,
      dark,
      light,
      harmony,
      isConfirmed: true,
    };
    setLastEmittedSig(makeSig(next));
    onChange(next);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("vsg_brand_style_changed"));
    }

    onNext();
  };

  const rgbPrimary = hexToRgb(primary);
  const cmykPrimary = hexToCmyk(primary);
  const rgbAccent = hexToRgb(accent);
  const cmykAccent = hexToCmyk(accent);
  const darkHsl = hexToHsl(dark);
  const lightHsl = hexToHsl(light);

  // Live preview berekende kleuren (puur wit + wit-vervanger in licht; zwart-vervanger + hoofdkleur in donker zonder rare mengkleuren!)
  const isPreviewDark = previewMode === "dark";
  const isPrimaryDark = getContrastRatio("#FFFFFF", primary) >= 4.5;
  const primaryDarkCard = isPrimaryDark ? primary : mixHex(dark, "#FFFFFF", 0.91);

  const previewBg = isPreviewDark ? dark : "#FFFFFF";
  const previewCardBg = isPreviewDark
    ? primaryDarkCard
    : light.toUpperCase() === "#FFFFFF"
    ? "#F4F5F7"
    : light;
  const previewText = isPreviewDark ? "#FFFFFF" : dark;
  const previewHeadingColor = isPreviewDark
    ? getReadableBrandColor(isPrimaryDark ? accent : primary, previewCardBg, 4.5)
    : getReadableBrandColor(
        getContrastRatio(primary, previewBg) >= getContrastRatio(accent, previewBg)
          ? primary
          : accent,
        previewBg,
        4.5
      );

  // Knoppen tonen altijd de EXACTE gekozen hoofd- en steunkleur (nooit verminkt naar een andere kleur!)
  const previewPrimaryBtnBg = primary;
  const previewPrimaryBtnText = getBestTextColor(primary, dark, "#FFFFFF").textColor;
  const previewPrimaryBorder =
    getContrastRatio(primary, previewBg) < 2.2
      ? `1.5px solid ${isPreviewDark ? "rgba(255,255,255,0.45)" : dark}`
      : "none";

  const previewAccentBtnBg = accent;
  const previewAccentBtnText = getBestTextColor(accent, dark, "#FFFFFF").textColor;
  const previewAccentBorder =
    getContrastRatio(accent, previewBg) < 2.2
      ? `1.5px solid ${isPreviewDark ? "rgba(255,255,255,0.45)" : dark}`
      : "none";

  const brandDisplayName = companyName || "Jouw Onderneming";
  const brandInitials = brandDisplayName
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-7 animate-fadeIn">
      {/* Header Banner (volgt exact de gekozen hoofdkleur met automatische contrasttekst) */}
      <div className="bg-brand-banner border-2 border-brand-soft rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-on-dark block mb-1">
              Stap 3 • Hoofdstuk 3: De Visuele Identiteit
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Het Kleurenpalet &amp; Interactief Kleurenwiel
            </h1>
            <p className="opacity-85 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Draai live aan het kleurenwiel, verfijn alle 4 huisstijlkleuren — inclusief je{" "}
              <strong>zwart-</strong> en <strong>wit-vervanger</strong> — en controleer direct het
              contrast op je live voorbeeld.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPsychology(!showPsychology)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-banner-pill hover:opacity-90 border text-xs font-bold transition-all text-brand-on-dark shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{showPsychology ? "Verberg Kleurenpsychologie" : "Kleurenpsychologie"}</span>
            {showPsychology ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Uitklapbaar kleurenpsychologie blok uit het boek */}
        {showPsychology && (
          <div className="mt-5 pt-4 border-t border-white/15 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {COLOR_MEANINGS.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => handlePrimaryChange(c.hex)}
                className="p-3 rounded-xl bg-black/40 border border-white/15 hover:border-white/50 text-left cursor-pointer transition-all flex items-start gap-2.5"
              >
                <span
                  className="w-4 h-4 rounded-full mt-0.5 shrink-0 ring-2 ring-white/30"
                  style={{ backgroundColor: c.hex }}
                />
                <div>
                  <h4 className="font-extrabold text-xs text-white flex items-center gap-1.5">
                    {c.name}
                    <span className="font-mono text-[10px] text-white/60">{c.hex}</span>
                  </h4>
                  <p className="text-[11px] text-white/75 leading-snug mt-0.5">{c.meaning}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Actieve Contrast- & Leesbaarheidswaarschuwingen (leesbaar in Light én Dark Mode!) */}
      {hasAnyContrastIssue && (
        <div className="p-4 rounded-2xl bg-amber-500/12 border-2 border-amber-500/45 text-[var(--text)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs leading-relaxed">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="block font-extrabold text-amber-800 dark:text-amber-300">
                Contrast-aandachtspunt gedetecteerd
              </strong>
              <ul className="space-y-0.5 opacity-90 list-disc pl-4">
                {!darkLightGrade.passesNormal && (
                  <li>
                    Je <strong>zwart-vervanger ({dark})</strong> en{" "}
                    <strong>wit-vervanger ({light})</strong> hebben te weinig contrast (
                    <strong>{contrastDarkOnLight.toFixed(1)}:1</strong> — minimaal 4,5:1 nodig voor
                    goed leesbare tekst).
                  </li>
                )}
                {isVibrating && (
                  <li>
                    <strong>Trillend contrast:</strong> je hoofd- en steunkleur zijn allebei fel en
                    ongeveer even licht. Maak één van beide iets donkerder of rustiger.
                  </li>
                )}
                {(bestTextOnPrimary.isFallback || bestTextOnAccent.isFallback) && (
                  <li>
                    {bestTextOnPrimary.isFallback
                      ? bestTextOnPrimary.warning
                      : bestTextOnAccent.warning}
                  </li>
                )}
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAutoFixContrast}
            className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs whitespace-nowrap flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Herstel contrast (1 klik)</span>
          </button>
        </div>
      )}

      {/* Kleuren uit afbeelding / logo extraheren */}
      <div className="bg-[var(--section-bg)] p-4 sm:p-5 rounded-2xl border border-black/10 dark:border-white/10 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand-accent flex items-center justify-center shrink-0">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[var(--text)]">
                Kleuren halen uit een foto, sfeerbeeld of logo
              </h3>
              <p className="text-xs opacity-75">
                Upload een afbeelding of gebruik de pipet om direct een bestaande merkkleur over te nemen.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:border-[var(--brand-primary-start)] border border-black/15 dark:border-white/15 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-brand-accent" />
              <span>{isExtracting ? "Analyseren..." : "Upload Afbeelding"}</span>
            </button>

            {logoUrl && (
              <button
                type="button"
                onClick={() => {
                  setUploadPreview(logoUrl);
                  processImageForColors(logoUrl);
                }}
                className="px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:border-[var(--brand-primary-start)] border border-black/15 dark:border-white/15 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5 text-brand-accent" />
                <span>Uit mijn logo</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleEyeDropper}
              title="Kies een kleur direct van het scherm (Pipet)"
              className="px-2.5 py-1.5 rounded-xl bg-[var(--surface)] hover:border-[var(--brand-primary-start)] border border-black/15 dark:border-white/15 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Pipette className="w-3.5 h-3.5 text-brand-accent" />
              <span className="hidden sm:inline">Pipet</span>
            </button>
          </div>
        </div>

        {extractedColors.length > 0 && (
          <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-2">
            <span className="text-[11px] font-bold opacity-75 uppercase tracking-wider block">
              Gevonden kleuren (wijs toe aan één van je 4 kleurvakken):
            </span>
            <div className="flex flex-wrap gap-2 items-center">
              {uploadPreview && (
                <div className="w-10 h-10 rounded-lg overflow-hidden border border-black/20 shrink-0">
                  <img src={uploadPreview} alt="Upload preview" className="w-full h-full object-cover" />
                </div>
              )}
              {extractedColors.map((hex, i) => (
                <div
                  key={`${hex}-${i}`}
                  className="flex items-center gap-2 p-1.5 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/10 shadow-xs"
                >
                  <span
                    className="w-7 h-7 rounded-lg border border-black/10 shrink-0"
                    style={{ backgroundColor: hex }}
                  />
                  <div className="text-[10px] space-y-1">
                    <span className="font-mono font-bold block">{hex}</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handlePrimaryChange(hex)}
                        className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 hover:bg-gradient-brand hover:text-[var(--on-primary)] font-bold text-[9px] transition cursor-pointer"
                      >
                        Hoofd
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAccentChange(hex, true)}
                        className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 hover:bg-gradient-brand hover:text-[var(--on-primary)] font-bold text-[9px] transition cursor-pointer"
                      >
                        Steun
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDarkChange(hex)}
                        className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 hover:bg-gradient-brand hover:text-[var(--on-primary)] font-bold text-[9px] transition cursor-pointer"
                      >
                        Donker
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLightChange(hex)}
                        className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 hover:bg-gradient-brand hover:text-[var(--on-primary)] font-bold text-[9px] transition cursor-pointer"
                      >
                        Licht
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Hoofd-werkruimte: Links Kleurenwiel + 4 Bewerkbare Kleuren | Rechts Sticky Live Preview + WCAG Contrast */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LINKERKOLOM (7 cols): Interactief Kleurenwiel + Alle 4 Bewerkbare Huisstijlkleuren */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Interactief 360° Kleurenwiel & Harmonieën */}
          <div className="bg-[var(--section-bg)] p-5 sm:p-6 rounded-2xl border border-black/10 dark:border-white/10 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-[var(--text)]">
                  1. Interactief Kleurenwiel &amp; Harmonieën
                </h2>
                <p className="text-xs opacity-75">
                  Sleep direct op het wiel om je hoofd- en steunkleur te kiezen — de live preview rechts verandert direct mee.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSwapPrimaryAccent}
                className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 hover:border-[var(--brand-primary-start)] text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0"
                title="Wissel hoofdkleur en steunkleur om"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-brand-accent" />
                <span>Wissel 1 ↔ 2</span>
              </button>
            </div>

            {/* Harmonie Selector */}
            <div className="space-y-1.5">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {(["complementair", "monochroom", "analoog", "triadisch", "tetradisch"] as ColorHarmony[]).map(
                  (h) => {
                    const isSelected = harmony === h;
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => handleSelectHarmony(h)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold capitalize transition-all border cursor-pointer ${isSelected
                          ? "bg-gradient-brand text-[var(--on-primary)] border-transparent shadow-sm font-black"
                          : "bg-[var(--surface)] border-black/10 dark:border-white/10 hover:border-[var(--brand-primary-start)] text-[var(--text)] opacity-85 hover:opacity-100"
                          }`}
                      >
                        {h}
                      </button>
                    );
                  }
                )}
              </div>
              <p className="text-[11px] opacity-75">{HARMONY_DESCRIPTIONS[harmony]}</p>
            </div>

            {/* Wiel + Harmonie suggesties */}
            <div className="grid md:grid-cols-12 gap-5 items-center bg-[var(--surface)]/70 rounded-2xl p-4 sm:p-5 border border-black/5 dark:border-white/10">
              <div className="md:col-span-7">
                <InteractiveColorWheel
                  primary={primary}
                  accent={accent}
                  harmony={harmony}
                  harmonyCandidates={activeHarmonies}
                  linkHarmony={linkHarmony}
                  onToggleLinkHarmony={() => setLinkHarmony((v) => !v)}
                  onChangePrimary={handlePrimaryChange}
                  onChangeAccent={(hex) => handleAccentChange(hex, true)}
                  activeHandle={activeWheelHandle}
                  onChangeActiveHandle={setActiveWheelHandle}
                />
              </div>

              {/* Harmonie-suggesties + Snelle sector-inspiratie */}
              <div className="md:col-span-5 space-y-4">
                <div className="space-y-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-75 block">
                    Harmonie-steunkleuren ({activeHarmonies.length})
                  </span>
                  <div className="space-y-1.5">
                    {activeHarmonies.map((hex, idx) => {
                      const isSelected = accent.toLowerCase() === hex.toLowerCase();
                      return (
                        <button
                          key={`${hex}-${idx}`}
                          type="button"
                          onClick={() => {
                            setLinkHarmony(true);
                            handleAccentChange(hex, false);
                          }}
                          className={`w-full p-2 rounded-xl border flex items-center justify-between text-left transition-all cursor-pointer ${isSelected
                            ? "border-[var(--brand-primary-start)] ring-2 ring-[var(--brand-primary-start)]/25 bg-[var(--surface)] shadow-xs"
                            : "border-black/10 dark:border-white/10 hover:border-[var(--brand-primary-start)]/60 bg-[var(--section-bg)]/60"
                            }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-6 h-6 rounded-lg border border-black/15 shrink-0"
                              style={{ backgroundColor: hex }}
                            />
                            <span className="font-mono text-xs font-bold text-[var(--text)] uppercase">
                              {hex}
                            </span>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-brand-accent" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Snelle startkleuren */}
                <div className="space-y-2 pt-3 border-t border-black/10 dark:border-white/10">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-75 block">
                    Snelle startkleuren
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: "Oker", hex: "#C9922E" },
                      { label: "Navy", hex: "#1E3A8A" },
                      { label: "Groen", hex: "#059669" },
                      { label: "Bordeaux", hex: "#881337" },
                      { label: "Cyan", hex: "#0284C7" },
                      { label: "Antraciet", hex: "#1F2937" },
                    ].map((p) => (
                      <button
                        key={p.hex}
                        type="button"
                        onClick={() => handlePrimaryChange(p.hex)}
                        className="px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 bg-[var(--section-bg)] border border-black/10 dark:border-white/10 hover:border-[var(--brand-primary-start)] transition cursor-pointer"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/15"
                          style={{ backgroundColor: p.hex }}
                        />
                        <span>{p.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. ALLE 4 HUISSTIJLKLEUREN VOLLEDIG BEWERKBAAR (incl. Zwart- en Wit-vervanger!) */}
          <div className="bg-[var(--section-bg)] p-5 sm:p-6 rounded-2xl border border-black/10 dark:border-white/10 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-black text-[var(--text)]">
                2. Bewerk al je 4 Huisstijlkleuren (incl. Zwart- &amp; Wit-vervanger)
              </h2>
              <p className="text-xs opacity-75">
                Pas elke kleur direct aan met de kleurkiezer, HEX-code of schuifregelaar. Handmatig aangepaste zwart- en wit-vervangers blijven netjes behouden.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {/* KAART 1: HOOFDKLEUR */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-[var(--surface)] overflow-hidden shadow-xs flex flex-col">
                <div
                  className="p-3.5 flex items-start justify-between gap-2"
                  style={{ backgroundColor: primary, color: bestTextOnPrimary.textColor }}
                >
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider opacity-85 block">
                      1. Hoofdkleur
                    </span>
                    <span className="font-mono text-base font-black block mt-0.5">{primary}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyHex(primary)}
                    title="Kopieer HEX"
                    className="p-1.5 rounded-lg bg-black/15 hover:bg-black/25 transition cursor-pointer"
                  >
                    {copiedHex === primary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="p-3.5 space-y-2.5 flex-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={primary}
                      onChange={(e) => handlePrimaryChange(e.target.value)}
                      aria-label="Kies hoofdkleur"
                      className="w-9 h-9 rounded-lg cursor-pointer border border-black/15 dark:border-white/20 bg-transparent shrink-0"
                    />
                    <SafeHexInput
                      value={primary}
                      onCommit={handlePrimaryChange}
                      ariaLabel="Hoofdkleur HEX-code"
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[var(--section-bg)] text-xs text-[var(--text)]"
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono opacity-70">
                    <span>RGB {rgbPrimary.r},{rgbPrimary.g},{rgbPrimary.b}</span>
                    <span>CMYK {cmykPrimary.c},{cmykPrimary.m},{cmykPrimary.y},{cmykPrimary.k}</span>
                  </div>
                </div>
              </div>

              {/* KAART 2: STEUNKLEUR */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-[var(--surface)] overflow-hidden shadow-xs flex flex-col">
                <div
                  className="p-3.5 flex items-start justify-between gap-2"
                  style={{ backgroundColor: accent, color: bestTextOnAccent.textColor }}
                >
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider opacity-85 block">
                      2. Steunkleur (Accent)
                    </span>
                    <span className="font-mono text-base font-black block mt-0.5">{accent}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyHex(accent)}
                    title="Kopieer HEX"
                    className="p-1.5 rounded-lg bg-black/15 hover:bg-black/25 transition cursor-pointer"
                  >
                    {copiedHex === accent ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="p-3.5 space-y-2.5 flex-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={accent}
                      onChange={(e) => handleAccentChange(e.target.value, true)}
                      aria-label="Kies steunkleur"
                      className="w-9 h-9 rounded-lg cursor-pointer border border-black/15 dark:border-white/20 bg-transparent shrink-0"
                    />
                    <SafeHexInput
                      value={accent}
                      onCommit={(hex) => handleAccentChange(hex, true)}
                      ariaLabel="Steunkleur HEX-code"
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[var(--section-bg)] text-xs text-[var(--text)]"
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono opacity-70">
                    <span>RGB {rgbAccent.r},{rgbAccent.g},{rgbAccent.b}</span>
                    <span>CMYK {cmykAccent.c},{cmykAccent.m},{cmykAccent.y},{cmykAccent.k}</span>
                  </div>
                </div>
              </div>

              {/* KAART 3: ZWART-VERVANGER (NU VOLLEDIG BEWERKBAAR!) */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-[var(--surface)] overflow-hidden shadow-xs flex flex-col">
                <div
                  className="p-3.5 flex items-start justify-between gap-2"
                  style={{ backgroundColor: dark, color: bestTextOnDark.textColor }}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider opacity-85">
                        3. Zwart-vervanger
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/25 font-bold">
                        {darkManual ? "Aangepast" : "Auto"}
                      </span>
                    </div>
                    <span className="font-mono text-base font-black block mt-0.5">{dark}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    {darkManual && (
                      <button
                        type="button"
                        onClick={() => handleDarkChange(calculateDarkReplacement(primary), true)}
                        title="Herstel automatische zwart-vervanger vanuit hoofdkleur"
                        className="p-1.5 rounded-lg bg-black/20 hover:bg-black/35 transition cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopyHex(dark)}
                      title="Kopieer HEX"
                      className="p-1.5 rounded-lg bg-black/20 hover:bg-black/35 transition cursor-pointer"
                    >
                      {copiedHex === dark ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 space-y-3 flex-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={dark}
                      onChange={(e) => handleDarkChange(e.target.value)}
                      aria-label="Kies zwart-vervanger"
                      className="w-9 h-9 rounded-lg cursor-pointer border border-black/15 dark:border-white/20 bg-transparent shrink-0"
                    />
                    <SafeHexInput
                      value={dark}
                      onCommit={(hex) => handleDarkChange(hex)}
                      ariaLabel="Zwart-vervanger HEX-code"
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[var(--section-bg)] text-xs text-[var(--text)]"
                    />
                  </div>

                  {/* Donkerte-slider voor snelle fijnafstemming */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold opacity-75">
                      <span>Diepte (donkerte)</span>
                      <span className="font-mono">L {darkHsl.l}%</span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={42}
                      value={Math.min(42, Math.max(4, darkHsl.l))}
                      onChange={(e) =>
                        handleDarkChange(
                          hslToHex({ h: darkHsl.h, s: darkHsl.s, l: Number(e.target.value) })
                        )
                      }
                      aria-label="Donkerte zwart-vervanger"
                      className="color-range-slider w-full h-2.5 rounded-full appearance-none cursor-pointer border border-black/15"
                      style={{
                        background: `linear-gradient(to right, ${hslToHex({
                          h: darkHsl.h,
                          s: darkHsl.s,
                          l: 4,
                        })}, ${hslToHex({ h: darkHsl.h, s: darkHsl.s, l: 42 })})`,
                      }}
                    />
                  </div>

                  {/* Snelle zwart-vervanger presets */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    <button
                      type="button"
                      onClick={() => handleDarkChange(calculateDarkReplacement(primary), true)}
                      className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/5 dark:bg-white/10 hover:border-[var(--brand-primary-start)] border border-transparent cursor-pointer"
                    >
                      Auto
                    </button>
                    {DARK_PRESETS.map((p) => (
                      <button
                        key={p.hex}
                        type="button"
                        onClick={() => handleDarkChange(p.hex)}
                        className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/5 dark:bg-white/10 hover:border-[var(--brand-primary-start)] border border-transparent flex items-center gap-1 cursor-pointer"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/30"
                          style={{ backgroundColor: p.hex }}
                        />
                        <span>{p.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* KAART 4: WIT-VERVANGER (NU VOLLEDIG BEWERKBAAR!) */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-[var(--surface)] overflow-hidden shadow-xs flex flex-col">
                <div
                  className="p-3.5 flex items-start justify-between gap-2 border-b border-black/10"
                  style={{ backgroundColor: light, color: bestTextOnLight.textColor }}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider opacity-85">
                        4. Wit-vervanger
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/10 font-bold">
                        {lightManual ? "Aangepast" : "Auto"}
                      </span>
                    </div>
                    <span className="font-mono text-base font-black block mt-0.5">{light}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    {lightManual && (
                      <button
                        type="button"
                        onClick={() => handleLightChange(calculateLightReplacement(primary), true)}
                        title="Herstel automatische wit-vervanger vanuit hoofdkleur"
                        className="p-1.5 rounded-lg bg-black/10 hover:bg-black/20 transition cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopyHex(light)}
                      title="Kopieer HEX"
                      className="p-1.5 rounded-lg bg-black/10 hover:bg-black/20 transition cursor-pointer"
                    >
                      {copiedHex === light ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 space-y-3 flex-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={light}
                      onChange={(e) => handleLightChange(e.target.value)}
                      aria-label="Kies wit-vervanger"
                      className="w-9 h-9 rounded-lg cursor-pointer border border-black/15 dark:border-white/20 bg-transparent shrink-0"
                    />
                    <SafeHexInput
                      value={light}
                      onCommit={(hex) => handleLightChange(hex)}
                      ariaLabel="Wit-vervanger HEX-code"
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[var(--section-bg)] text-xs text-[var(--text)]"
                    />
                  </div>

                  {/* Lichtheid-slider voor snelle fijnafstemming */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold opacity-75">
                      <span>Helderheid (zachtheid)</span>
                      <span className="font-mono">L {lightHsl.l}%</span>
                    </div>
                    <input
                      type="range"
                      min={74}
                      max={100}
                      value={Math.min(100, Math.max(74, lightHsl.l))}
                      onChange={(e) =>
                        handleLightChange(
                          hslToHex({ h: lightHsl.h, s: lightHsl.s, l: Number(e.target.value) })
                        )
                      }
                      aria-label="Helderheid wit-vervanger"
                      className="color-range-slider w-full h-2.5 rounded-full appearance-none cursor-pointer border border-black/15"
                      style={{
                        background: `linear-gradient(to right, ${hslToHex({
                          h: lightHsl.h,
                          s: Math.min(lightHsl.s, 45),
                          l: 74,
                        })}, #FFFFFF)`,
                      }}
                    />
                  </div>

                  {/* Snelle wit-vervanger presets */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    <button
                      type="button"
                      onClick={() => handleLightChange(calculateLightReplacement(primary), true)}
                      className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/5 dark:bg-white/10 hover:border-[var(--brand-primary-start)] border border-transparent cursor-pointer"
                    >
                      Auto
                    </button>
                    {LIGHT_PRESETS.map((p) => (
                      <button
                        key={p.hex}
                        type="button"
                        onClick={() => handleLightChange(p.hex)}
                        className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/5 dark:bg-white/10 hover:border-[var(--brand-primary-start)] border border-transparent flex items-center gap-1 cursor-pointer"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/25"
                          style={{ backgroundColor: p.hex }}
                        />
                        <span>{p.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RECHTERKOLOM (5 cols, sticky op desktop): Live Voorbeeld + Echte WCAG Contrast-Audit */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          {/* LIVE VOORBEELD (Website & Visitekaartje + Light/Dark switch) */}
          <div className="bg-[var(--section-bg)] p-5 rounded-2xl border border-black/10 dark:border-white/10 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-[var(--text)] flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-brand-accent" />
                <span>Live Voorbeeld</span>
              </span>

              <div className="flex items-center gap-1.5">
                {/* Website vs Visitekaartje */}
                <div className="inline-flex rounded-lg p-0.5 bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewTab("website")}
                    className={`px-2 py-1 rounded-md flex items-center gap-1 transition cursor-pointer ${previewTab === "website"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                      : "opacity-70 hover:opacity-100"
                      }`}
                  >
                    <Monitor className="w-3 h-3" />
                    <span>Site</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("card")}
                    className={`px-2 py-1 rounded-md flex items-center gap-1 transition cursor-pointer ${previewTab === "card"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                      : "opacity-70 hover:opacity-100"
                      }`}
                  >
                    <CreditCard className="w-3 h-3" />
                    <span>Kaart</span>
                  </button>
                </div>

                {/* Light vs Dark Mode op de Live Preview */}
                <div className="inline-flex rounded-lg p-0.5 bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("light")}
                    title="Test met Wit-vervanger als achtergrond"
                    className={`px-2 py-1 rounded-md flex items-center gap-1 transition cursor-pointer ${previewMode === "light"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                      : "opacity-70 hover:opacity-100"
                      }`}
                  >
                    <Sun className="w-3 h-3" />
                    <span>Licht</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("dark")}
                    title="Test met Zwart-vervanger als achtergrond"
                    className={`px-2 py-1 rounded-md flex items-center gap-1 transition cursor-pointer ${previewMode === "dark"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                      : "opacity-70 hover:opacity-100"
                      }`}
                  >
                    <Moon className="w-3 h-3" />
                    <span>Donker</span>
                  </button>
                </div>
              </div>
            </div>

            {previewTab === "website" ? (
              /* LIVE MINI-WEBSITE PREVIEW */
              <div
                className="rounded-2xl overflow-hidden shadow-lg border border-black/15 dark:border-white/15 transition-colors duration-200"
                style={{ backgroundColor: previewBg, color: previewText }}
              >
                {/* Navigatiebalk */}
                <div
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2"
                  style={{ backgroundColor: primary, color: bestTextOnPrimary.textColor }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {logoUrl ? (
                      <img
                        src={logoUrl}
                        alt={brandDisplayName}
                        className="w-6 h-6 rounded-md object-contain bg-white/90 p-0.5 shrink-0"
                      />
                    ) : (
                      <span
                        className="w-6 h-6 rounded-md font-black text-[10px] flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: accent,
                          color: bestTextOnAccent.textColor,
                        }}
                      >
                        {brandInitials || "VB"}
                      </span>
                    )}
                    <span className="font-extrabold text-xs truncate">{brandDisplayName}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[10px] font-bold opacity-90 shrink-0">
                    <span>Aanbod</span>
                    <span>Over ons</span>
                    <span
                      className="px-2 py-0.5 rounded-md font-black"
                      style={{
                        backgroundColor: accent,
                        color: bestTextOnAccent.textColor,
                      }}
                    >
                      Contact
                    </span>
                  </div>
                </div>

                {/* Hero-sectie */}
                <div className="p-4 space-y-3">
                  <span
                    className="inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider"
                    style={{
                      backgroundColor: previewCardBg,
                      color: previewHeadingColor,
                      border: `1px solid ${mixHex(previewHeadingColor, previewBg, 0.35)}`,
                    }}
                  >
                    {isPreviewDark ? "Donkere weergave" : "Lichte weergave"} • Huisstijl Preview
                  </span>

                  <h4
                    className="font-black text-base leading-tight tracking-tight"
                    style={{ color: previewText }}
                  >
                    Sterk vakmanschap met een{" "}
                    <span style={{ color: previewHeadingColor }}>herkenbare uitstraling.</span>
                  </h4>

                  <p className="text-[11px] leading-relaxed opacity-85" style={{ color: previewText }}>
                    Zo zien koppen, broodtekst, kaarten en knoppen er direct uit met jouw gekozen
                    4-kleurenpalet.
                  </p>

                  {/* Twee knoppen naast elkaar: Primaire + Steunkleur */}
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <span
                      className="px-3 py-1.5 rounded-lg font-black text-[11px] shadow-xs"
                      style={{
                        backgroundColor: previewPrimaryBtnBg,
                        color: previewPrimaryBtnText,
                        border: previewPrimaryBorder,
                      }}
                    >
                      Bekijk aanbod →
                    </span>
                    <span
                      className="px-3 py-1.5 rounded-lg font-black text-[11px] shadow-xs"
                      style={{
                        backgroundColor: previewAccentBtnBg,
                        color: previewAccentBtnText,
                        border: previewAccentBorder,
                      }}
                    >
                      Plan kennismaking
                    </span>
                  </div>

                  {/* Twee mini-kaarten om achtergrond vs kaart-tint te beoordelen */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div
                      className="p-2.5 rounded-xl border space-y-1"
                      style={{
                        backgroundColor: previewCardBg,
                        borderColor: mixHex(previewText, previewBg, 0.14),
                      }}
                    >
                      <span
                        className="text-[10px] font-black block"
                        style={{ color: previewHeadingColor }}
                      >
                        01. Kwaliteit
                      </span>
                      <p className="text-[10px] opacity-80 leading-snug" style={{ color: previewText }}>
                        Rustige kaarttint met scherp leesbare tekst.
                      </p>
                    </div>
                    <div
                      className="p-2.5 rounded-xl border space-y-1"
                      style={{
                        backgroundColor: previewCardBg,
                        borderColor: mixHex(previewText, previewBg, 0.14),
                      }}
                    >
                      <span
                        className="text-[10px] font-black block"
                        style={{ color: previewHeadingColor }}
                      >
                        02. Vertrouwen
                      </span>
                      <p className="text-[10px] opacity-80 leading-snug" style={{ color: previewText }}>
                        Hoofd- en steunkleur altijd in balans.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* LIVE VISITEKAARTJE PREVIEW (Voor- en achterkant) */
              <div className="space-y-3">
                {/* Voorkant (Donker / Hoofdkleur) */}
                <div
                  className="aspect-[1.75/1] rounded-2xl p-5 shadow-lg border border-black/15 flex flex-col justify-between relative overflow-hidden"
                  style={{
                    backgroundColor: isPreviewDark ? dark : primary,
                    color: isPreviewDark ? bestTextOnDark.textColor : bestTextOnPrimary.textColor,
                  }}
                >
                  <div
                    className="absolute right-0 top-0 bottom-0 w-2"
                    style={{ backgroundColor: accent }}
                  />
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center shadow-sm"
                      style={{
                        backgroundColor: accent,
                        color: bestTextOnAccent.textColor,
                      }}
                    >
                      {brandInitials || "VB"}
                    </span>
                    <div>
                      <div className="font-black text-sm tracking-tight">{brandDisplayName}</div>
                      <div className="text-[10px] opacity-80 uppercase tracking-widest font-bold">
                        Huisstijl Concept
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] opacity-85 font-mono">
                    <span>www.{brandDisplayName.toLowerCase().replace(/[^a-z0-9]/g, "") || "mijnbedrijf"}.nl</span>
                    <span
                      className="px-2 py-0.5 rounded font-sans font-bold"
                      style={{
                        backgroundColor: isPreviewDark ? primary : dark,
                        color: isPreviewDark
                          ? bestTextOnPrimary.textColor
                          : bestTextOnDark.textColor,
                      }}
                    >
                      Voorkant
                    </span>
                  </div>
                </div>

                {/* Achterkant (Wit-vervanger) */}
                <div
                  className="aspect-[1.75/1] rounded-2xl p-5 shadow-md border border-black/15 flex flex-col justify-between"
                  style={{ backgroundColor: light, color: dark }}
                >
                  <div>
                    <div
                      className="font-black text-sm"
                      style={{ color: getReadableBrandColor(primary, light, 4.5) }}
                    >
                      {brandDisplayName}
                    </div>
                    <div className="text-[11px] opacity-80 mt-0.5">
                      info@{brandDisplayName.toLowerCase().replace(/[^a-z0-9]/g, "") || "mijnbedrijf"}.nl • 06 1234 5678
                    </div>
                  </div>

                  {/* 4-kleurenbalk onderaan kaartje */}
                  <div className="flex gap-1.5 h-2.5 rounded-full overflow-hidden">
                    <span className="flex-1" style={{ backgroundColor: primary }} />
                    <span className="flex-1" style={{ backgroundColor: accent }} />
                    <span className="flex-1" style={{ backgroundColor: dark }} />
                    <span
                      className="flex-1 border border-black/15"
                      style={{ backgroundColor: light }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* EERLIJKE WCAG 2.1 CONTRAST-AUDIT */}
          <div className="bg-[var(--section-bg)] p-5 rounded-2xl border border-black/10 dark:border-white/10 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text)] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-brand-accent" />
                <span>WCAG 2.1 Contrastcheck</span>
              </h3>
              {hasAnyContrastIssue && (
                <button
                  type="button"
                  onClick={handleAutoFixContrast}
                  className="text-[11px] font-black text-brand-accent hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>Fix contrast</span>
                </button>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 py-1 border-b border-black/5 dark:border-white/5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-5 h-5 rounded-md border border-black/15 flex items-center justify-center text-[10px] font-black shrink-0"
                    style={{ backgroundColor: light, color: dark }}
                  >
                    Aa
                  </span>
                  <span className="text-[11px] truncate opacity-85">
                    Zwart- op Wit-vervanger
                  </span>
                </div>
                <ContrastBadge ratio={contrastDarkOnLight} />
              </div>

              <div className="flex items-center justify-between gap-2 py-1 border-b border-black/5 dark:border-white/5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-5 h-5 rounded-md border border-black/15 flex items-center justify-center text-[10px] font-black shrink-0"
                    style={{ backgroundColor: primary, color: bestTextOnPrimary.textColor }}
                  >
                    Aa
                  </span>
                  <span className="text-[11px] truncate opacity-85">
                    Tekst op Hoofdkleur
                  </span>
                </div>
                <ContrastBadge ratio={bestTextOnPrimary.ratio} />
              </div>

              <div className="flex items-center justify-between gap-2 py-1 border-b border-black/5 dark:border-white/5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-5 h-5 rounded-md border border-black/15 flex items-center justify-center text-[10px] font-black shrink-0"
                    style={{ backgroundColor: accent, color: bestTextOnAccent.textColor }}
                  >
                    Aa
                  </span>
                  <span className="text-[11px] truncate opacity-85">
                    Tekst op Steunkleur
                  </span>
                </div>
                <ContrastBadge ratio={bestTextOnAccent.ratio} />
              </div>

              <div className="flex items-center justify-between gap-2 py-1 border-b border-black/5 dark:border-white/5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-5 h-5 rounded-md border border-black/15 flex items-center justify-center text-[10px] font-black shrink-0"
                    style={{ backgroundColor: light, color: primary }}
                  >
                    Aa
                  </span>
                  <span className="text-[11px] truncate opacity-85">
                    Hoofdkleur op Wit-vervanger
                  </span>
                </div>
                <ContrastBadge ratio={contrastPrimaryOnLight} />
              </div>

              <div className="flex items-center justify-between gap-2 py-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-5 h-5 rounded-md border border-black/15 flex items-center justify-center text-[10px] font-black shrink-0"
                    style={{ backgroundColor: dark, color: primary }}
                  >
                    Aa
                  </span>
                  <span className="text-[11px] truncate opacity-85">
                    Hoofdkleur bij Zwart-vervanger
                  </span>
                </div>
                <ContrastBadge ratio={contrastPrimaryOnDark} soft />
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-[11px] opacity-80 flex items-start gap-2 leading-snug">
              <Info className="w-3.5 h-3.5 text-brand-accent shrink-0 mt-0.5" />
              <span>
                Wanneer je jouw huisstijl op het platform activeert, waarborgen we automatisch
                minimaal <strong>WCAG AA-contrast</strong> voor knoppen, teksten en donkere headers.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigatie & Bevestiging */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-black/10 dark:border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 text-xs font-bold text-[var(--text)] cursor-pointer"
        >
          ← Terug naar Logo
        </button>

        <button
          type="button"
          onClick={confirmPalette}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-brand text-[var(--on-primary)] font-black text-xs uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Bevestig Palet &amp; Naar Stap 4: Typografie</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
