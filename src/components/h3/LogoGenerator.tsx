"use client";

import React, { useState } from "react";
import { LogoGeneratorData, LogoLijstData, LogoType, ColorPaletteData } from "./types";
import { FamousBrandLogo, FAMOUS_BRAND_EXAMPLES } from "./FamousBrandLogos";
import { Check, ShieldAlert, Palette } from "lucide-react";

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
  onChange,
  onNext,
  onBack,
}: LogoGeneratorProps) {
  const [colorMode, setColorMode] = useState<"brand" | "bw">("brand");
  const isBw = colorMode === "bw";

  const handleSelectType = (type: LogoType) => {
    onChange({
      ...data,
      selectedLogoType: type,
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
      <div className="bg-gradient-to-r from-[#2a170b] to-[#160b06] border-2 border-brand-soft rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#f0c975] block mb-1">
              Stap 2 • Hoofdstuk 3: De Visuele Identiteit
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              De 7 Logo Archetypes
            </h1>
            <p className="text-white/80 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Bekijk de 7 officiële bekende voorbeelden en kies welk logo-type het beste past bij jouw
              onderneming. Hierna kies je eerst je kleurenpalet en lettertype.
            </p>
          </div>

          {/* Kleur / Zwart-wit Schakelaar (werkt op alle 7 logo's incl. Vin's Mascotte) */}
          <div className="flex items-center gap-2 p-1.5 rounded-xl bg-black/40 border border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setColorMode("brand")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                !isBw
                  ? "bg-gradient-brand text-[var(--on-primary)] font-black shadow-sm"
                  : "text-white/75 hover:text-white"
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
                  : "text-white/75 hover:text-white"
              }`}
            >
              <span>Zwart-wit</span>
            </button>
          </div>
        </div>
      </div>

      {/* Vaste Boek Waarschuwing */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-xs text-[var(--text)] flex items-start gap-3 leading-relaxed">
        <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="block font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide text-[11px]">
            Belangrijke regel uit het boek:
          </strong>
          <p className="opacity-90 mt-0.5">
            Een sterk logo werkt óók in <strong>zwart-wit</strong> (test de schakelaar rechtsboven!).
            Kies eerst de richting die past bij jouw merk en{" "}
            <strong>eis bij het uiteindelijke ontwerp altijd een vectorbestand (.svg, .ai of .eps)</strong>.
          </p>
        </div>
      </div>

      {/* Grid met de 7 Officiële Bekende Merkvoorbeelden */}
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
          disabled={!data.selectedLogoType}
          className={`w-full sm:w-auto px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
            data.selectedLogoType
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
