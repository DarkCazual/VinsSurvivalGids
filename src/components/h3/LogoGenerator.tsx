"use client";

import React, { useRef, useState } from "react";
import { LogoGeneratorData, LogoLijstData, LogoType, ColorPaletteData } from "./types";
import { FamousBrandLogo, FAMOUS_BRAND_EXAMPLES } from "./FamousBrandLogos";
import { processUploadedLogoFile } from "@/lib/logoUpload";
import {
  Check,
  CheckCircle2,
  ShieldAlert,
  Palette,
  Upload,
  Trash2,
  Globe,
  Image as ImageIcon,
} from "lucide-react";

interface LogoGeneratorProps {
  data: LogoGeneratorData;
  lijst: LogoLijstData;
  colors?: ColorPaletteData;
  companyName: string;
  onChange: (updated: LogoGeneratorData) => void;
  onNext: () => void;
  onBack: () => void;
}

const LOGO_DESCRIPTIONS: Record<
  LogoType,
  { title: string; shortTitle: string; subtitle: string }
> = {
  beeldmerk: {
    title: "Beeldmerk (Pictorial Mark)",
    shortTitle: "Beeldmerk",
    subtitle: "Puur één herkenbaar icoon of symbool zonder tekst.",
  },
  lettermerk: {
    title: "Lettermerk (Monogram)",
    shortTitle: "Lettermerk",
    subtitle: "Alleen de initialen in een krachtige typografische stijl.",
  },
  woordmerk: {
    title: "Woordmerk (Wordmark)",
    shortTitle: "Woordmerk",
    subtitle: "De volledige bedrijfsnaam in een uniek ontworpen lettertype.",
  },
  combinatiemerk: {
    title: "Combinatiemerk (Combination Mark)",
    shortTitle: "Combinatiemerk",
    subtitle: "Een herkenbare vorm en woordmerk harmonieus gecombineerd.",
  },
  embleem: {
    title: "Embleem (Emblem / Seal)",
    shortTitle: "Embleem",
    subtitle: "De naam en initialen strak omsloten in een schild, zegel of badge.",
  },
  abstract: {
    title: "Abstract Merk (Abstract Mark)",
    shortTitle: "Abstract Merk",
    subtitle: "Een unieke geometrische vorm die emotie en betekenis oproept.",
  },
  mascotte: {
    title: "Mascotte Logo (Mascot)",
    shortTitle: "Mascotte",
    subtitle: "Een herkenbaar karakter dat jouw merk direct een gezicht geeft.",
  },
};

export function LogoGenerator({
  data,
  companyName,
  onChange,
  onNext,
  onBack,
}: LogoGeneratorProps) {
  const [colorMode, setColorMode] = useState<"brand" | "bw">("brand");
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingUpload, setIsProcessingUpload] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isBw = colorMode === "bw";
  const uploadedLogoUrl = data.uploadedLogoUrl || data.selectedLogoUrl || "";
  const faviconPreviewUrl = data.faviconDataUrl || uploadedLogoUrl;
  const displayBrand = companyName?.trim() || "Jouw Bedrijf";
  const canProceed = Boolean(data.selectedLogoType || uploadedLogoUrl);

  const handleSelectType = (type: LogoType) => {
    onChange({
      ...data,
      selectedLogoType: type,
    });
  };

  const handleLogoFile = async (file: File | null | undefined) => {
    if (!file) return;
    setUploadError(null);
    setIsProcessingUpload(true);
    try {
      const processed = await processUploadedLogoFile(file);
      onChange({
        ...data,
        uploadedLogoUrl: processed.logoDataUrl,
        uploadedLogoName: processed.fileName,
        faviconDataUrl: processed.faviconDataUrl,
        selectedLogoUrl: processed.logoDataUrl,
      });
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Het logo kon niet worden verwerkt. Probeer een PNG, SVG of JPG bestand."
      );
    } finally {
      setIsProcessingUpload(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveUploadedLogo = () => {
    setUploadError(null);
    onChange({
      ...data,
      uploadedLogoUrl: "",
      uploadedLogoName: "",
      faviconDataUrl: "",
      selectedLogoUrl: "",
    });
  };

  const types: LogoType[] = [
    "beeldmerk",
    "lettermerk",
    "woordmerk",
    "combinatiemerk",
    "embleem",
    "abstract",
    "mascotte",
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header & Kleur/Zwart-wit Toggle */}
      <div className="bg-brand-banner border-2 border-brand-soft rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-on-dark block mb-1">
              Stap 2 • Hoofdstuk 3: De Visuele Identiteit
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Jouw Logo &amp; de 7 Logo Archetypes
            </h1>
            <p className="opacity-85 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Heb je al een logo? Upload hem hieronder zodat het platform jouw logo direct gebruikt als website-logo en favicon.
              Nog geen logo? Kies dan één van de 7 logo-types als richting voor je ontwerp.
            </p>
          </div>

          {/* Kleur / Zwart-wit Schakelaar */}
          <div className="flex items-center gap-2 p-1.5 rounded-xl bg-brand-banner-pill border shrink-0">
            <button
              type="button"
              onClick={() => setColorMode("brand")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                !isBw
                  ? "bg-gradient-brand text-[var(--on-primary)] font-black shadow-sm"
                  : "opacity-75 hover:opacity-100"
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Kleur</span>
            </button>

            <button
              type="button"
              onClick={() => setColorMode("bw")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                isBw
                  ? "bg-white text-black font-black shadow-sm"
                  : "opacity-75 hover:opacity-100"
              }`}
            >
              <span>Zwart-wit</span>
            </button>
          </div>
        </div>
      </div>

      {/* EIGEN LOGO UPLOADEN (SITE-LOGO & FAVICON) */}
      <section className="bg-[var(--section-bg)] rounded-2xl border-2 border-brand-soft p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-black text-[var(--text)] flex items-center gap-2">
                <Upload className="w-4 h-4 text-brand-accent" />
                <span>Heb je al een eigen logo? Upload hem hier</span>
              </h2>
              {uploadedLogoUrl && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Actief als site-logo &amp; favicon</span>
                </span>
              )}
            </div>
            <p className="text-xs opacity-80 leading-relaxed max-w-2xl">
              Upload je logo (PNG, SVG, JPG of WebP). We gebruiken hem automatisch als jouw logo bovenaan het platform, als favicon in je browsertabblad, in je kleurenpalet-preview en in je huisstijldocument.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".svg,.png,.jpg,.jpeg,.webp,image/svg+xml,image/png,image/jpeg,image/webp"
            onChange={(e) => void handleLogoFile(e.target.files?.[0])}
            className="hidden"
          />

          {uploadedLogoUrl && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessingUpload}
                className="px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 hover:border-[var(--brand-primary-start)] text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Vervang logo</span>
              </button>
              <button
                type="button"
                onClick={handleRemoveUploadedLogo}
                className="px-3 py-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/10 border border-red-500/20 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Verwijder</span>
              </button>
            </div>
          )}
        </div>

        {uploadError && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-bold text-red-600 dark:text-red-300">
            {uploadError}
          </div>
        )}

        {!uploadedLogoUrl ? (
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void handleLogoFile(e.dataTransfer.files?.[0]);
            }}
            className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition cursor-pointer flex flex-col items-center justify-center gap-2.5 ${
              isDragging
                ? "border-[var(--brand-primary-start)] bg-brand-soft"
                : "border-black/20 dark:border-white/20 bg-[var(--surface)] hover:border-[var(--brand-primary-start)]"
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-brand-soft text-brand-accent flex items-center justify-center">
              <ImageIcon className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-black text-[var(--text)]">
                {isProcessingUpload
                  ? "Logo verwerken en favicon maken..."
                  : "Klik om je logo te uploaden of sleep het bestand hierheen"}
              </p>
              <p className="text-xs opacity-70">
                PNG, SVG, JPG of WebP (max. 5 MB). Tip: een PNG of SVG met transparante achtergrond geeft het strakste resultaat.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            {/* Preview 1: Licht */}
            <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-[var(--surface)] p-3.5 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider opacity-65 block">
                Op lichte achtergrond
              </span>
              <div className="h-28 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-4">
                <img
                  src={uploadedLogoUrl}
                  alt={displayBrand}
                  className={`max-h-20 max-w-full rounded-xl object-contain transition ${
                    isBw ? "grayscale contrast-125" : ""
                  }`}
                />
              </div>
            </div>

            {/* Preview 2: Donker */}
            <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-[var(--surface)] p-3.5 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider opacity-65 block">
                Op donkere achtergrond
              </span>
              <div className="h-28 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-center p-4">
                <img
                  src={uploadedLogoUrl}
                  alt={displayBrand}
                  className={`max-h-20 max-w-full rounded-xl object-contain transition ${
                    isBw ? "grayscale contrast-125" : ""
                  }`}
                />
              </div>
            </div>

            {/* Preview 3: Favicon & Site-header */}
            <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-[var(--surface)] p-3.5 space-y-2.5">
              <span className="text-[10px] font-black uppercase tracking-wider opacity-65 flex items-center gap-1">
                <Globe className="w-3 h-3" />
                <span>Browsertabblad (Favicon) &amp; Site</span>
              </span>

              {/* Mini browsertab */}
              <div className="rounded-xl bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 p-2 space-y-2">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/10 max-w-full shadow-xs">
                  <img
                    src={faviconPreviewUrl}
                    alt="Favicon preview"
                    className="w-4 h-4 rounded-[4px] object-contain shrink-0"
                  />
                  <span className="text-[11px] font-bold truncate max-w-[150px]">
                    {displayBrand}
                  </span>
                </div>

                {/* Mini site-logo balk */}
                <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-[var(--section-bg)] border border-black/10 dark:border-white/10">
                  <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                    <img
                      src={uploadedLogoUrl}
                      alt="Site logo preview"
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">{displayBrand}</div>
                    {data.uploadedLogoName && (
                      <div className="text-[10px] opacity-60 truncate">
                        {data.uploadedLogoName}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Vaste Boek Waarschuwing */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-xs text-[var(--text)] flex items-start gap-3 leading-relaxed">
        <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="block font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide text-[11px]">
            Belangrijke regel uit het boek:
          </strong>
          <p className="opacity-90 mt-0.5">
            Een sterk logo werkt óók in <strong>zwart-wit</strong> (test de schakelaar rechtsboven!).
            Kies hieronder eventueel welk logo-type bij jouw bedrijf past en{" "}
            <strong>eis bij een definitief ontwerp altijd een vectorbestand (.svg, .ai of .eps)</strong>.
          </p>
        </div>
      </div>

      {/* Grid met de 7 Officiële Bekende Merkvoorbeelden */}
      <div className="space-y-3">
        <div>
          <h2 className="text-base font-black text-[var(--text)]">
            De 7 Logo Archetypes (ter inspiratie of voor je briefing)
          </h2>
          <p className="text-xs opacity-75">
            Heb je nog geen logo of laat je er één ontwerpen? Kies het type dat het beste aansluit bij jouw merk.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {types.map((type, idx) => {
            const info = LOGO_DESCRIPTIONS[type];
            const famous = FAMOUS_BRAND_EXAMPLES[type];
            const isSelected = data.selectedLogoType === type;

            return (
              <div
                key={type}
                className={`rounded-2xl border-2 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md ${
                  isSelected
                    ? "border-[var(--brand-primary-start)] ring-2 ring-[var(--brand-primary-start)]/30 bg-[var(--surface)]"
                    : "border-black/10 dark:border-white/10 bg-[var(--surface)] hover:border-black/30 dark:hover:border-white/30"
                }`}
              >
                {/* Type Titel & Korte Uitleg */}
                <div className="p-4 border-b border-black/5 dark:border-white/5 space-y-1">
                  <div className="flex justify-between items-center gap-2">
                    <h3 className="font-extrabold text-sm text-[var(--text)] tracking-tight">
                      <span className="text-brand-accent mr-1">{idx + 1}.</span>
                      {info.shortTitle}
                    </h3>
                    {isSelected && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-black text-[10px] flex items-center gap-1 shrink-0">
                        <Check className="w-3 h-3" /> Gekozen
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] opacity-75 leading-snug min-h-[30px]">
                    {info.subtitle}
                  </p>
                </div>

                {/* Officiële Bekend Merk Logo Showcase */}
                <div className="aspect-[4/3] bg-white flex items-center justify-center p-6 transition-colors relative">
                  <FamousBrandLogo type={type} bw={isBw} className="w-full h-full max-h-36" />
                </div>

                {/* Merknaam + Waarom dit type */}
                <div className="px-4 py-3 border-t border-black/5 dark:border-white/5 bg-[var(--section-bg)] space-y-0.5 flex-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-brand-accent">
                    Voorbeeld: {famous.brand}
                  </div>
                  <p className="text-[11px] opacity-80 leading-relaxed text-[var(--text)]">
                    {famous.why}
                  </p>
                </div>

                {/* Selectieknop onderaan kaart */}
                <div className="p-3 border-t border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5">
                  <button
                    type="button"
                    onClick={() => handleSelectType(type)}
                    className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-sm cursor-pointer ${
                      isSelected
                        ? "bg-emerald-600 text-white"
                        : "bg-gradient-brand text-[var(--on-primary)]"
                    }`}
                  >
                    {isSelected ? "Gekozen Type ✓" : "Dit type kies ik"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigatie Knoppen */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-black/10 dark:border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 text-xs font-bold text-[var(--text)] cursor-pointer"
        >
          ← Terug naar Jouw LIJST
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!canProceed}
          className={`w-full sm:w-auto px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
            canProceed
              ? "bg-gradient-brand text-[var(--on-primary)]"
              : "bg-black/10 dark:bg-white/10 opacity-50 cursor-not-allowed text-[var(--text)]"
          }`}
        >
          <span>Naar Stap 3: Kleurenpalet</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
