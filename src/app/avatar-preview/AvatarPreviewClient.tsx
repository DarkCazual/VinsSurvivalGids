"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { PersonaWizard } from "@/components/persona/PersonaWizard";
import { AvatarDisplay } from "@/components/persona/AvatarDisplay";
import { PersonaData, DEFAULT_PERSONA } from "@/components/persona/types";
import { LogoGenerator } from "@/components/h3/LogoGenerator";
import { KleurenPalet } from "@/components/h3/KleurenPalet";
import { SchrijfstijlTool } from "@/components/h3/SchrijfstijlTool";
import { SitemapMaker } from "@/components/h5/SitemapMaker";
import { DEFAULT_H3_DATA, LogoGeneratorData, ColorPaletteData, ToneOfVoiceData } from "@/components/h3/types";
import { DEFAULT_H5_DATA, H5Data } from "@/components/h5/types";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  applyBrandPaletteToRoot,
  applyFaviconToDocument,
  clearBrandThemeFromRoot,
} from "@/components/BrandThemeSync";
import { Eye, EyeOff } from "lucide-react";

const SAMPLE_COMBINATIONS: { label: string; patch: Partial<PersonaData> }[] = [
  { label: "Man • Hoog • Vakman", patch: { name: "Bram", gender: "man", ageGroup: "26-40", incomeLevel: "hoog", jobSector: "vakman" } },
  { label: "Man • Hoog • Ondernemer", patch: { name: "Daan", gender: "man", ageGroup: "26-40", incomeLevel: "hoog", jobSector: "ondernemer" } },
  { label: "Vrouw • Hoog • Ondernemer", patch: { name: "Sanne", gender: "vrouw", ageGroup: "26-40", incomeLevel: "hoog", jobSector: "ondernemer" } },
  { label: "Man • Hoog • Tech", patch: { name: "Lucas", gender: "man", ageGroup: "18-25", incomeLevel: "hoog", jobSector: "tech" } },
  { label: "Man • Modaal • Kantoor", patch: { name: "Mark", gender: "man", ageGroup: "26-40", incomeLevel: "modaal", jobSector: "kantoor" } },
  { label: "Vrouw • Budget • Student", patch: { name: "Lotte", gender: "vrouw", ageGroup: "18-25", incomeLevel: "budget", jobSector: "student" } },
  { label: "Man • Hoog • Politie", patch: { name: "Jeroen", gender: "man", ageGroup: "26-40", incomeLevel: "hoog", jobSector: "hulpdiensten" } },
  { label: "Man • Modaal • Horeca", patch: { name: "Marco", gender: "man", ageGroup: "41-64", incomeLevel: "modaal", jobSector: "horeca" } },
  { label: "Vrouw • Modaal • Zorg", patch: { name: "Emma", gender: "vrouw", ageGroup: "26-40", incomeLevel: "modaal", jobSector: "zorg" } },
  { label: "Man • 65+ • Politiek", patch: { name: "Hendrik", gender: "man", ageGroup: "65+", incomeLevel: "hoog", jobSector: "politiek" } },
  { label: "Vrouw • 65+ • Gepensioneerd", patch: { name: "Ria", gender: "vrouw", ageGroup: "65+", incomeLevel: "modaal", jobSector: "gepensioneerd" } },
  { label: "Vrouw • 12-18 • Budget", patch: { name: "Mila", gender: "vrouw", ageGroup: "12-18", incomeLevel: "budget", jobSector: "student" } },
];

export function AvatarPreviewClient() {
  const { resolvedTheme } = useTheme();
  const [view, setView] = useState<"sitemap" | "tone" | "colors" | "logos" | "studio" | "grid">("sitemap");
  const [logoData, setLogoData] = useState<LogoGeneratorData>(DEFAULT_H3_DATA.logo);
  const [colorData, setColorData] = useState<ColorPaletteData>(DEFAULT_H3_DATA.colors);
  const [toneData, setToneData] = useState<ToneOfVoiceData>(DEFAULT_H3_DATA.toneOfVoice);
  const [h5Data, setH5Data] = useState<H5Data>(DEFAULT_H5_DATA);
  const [applyToPlatform, setApplyToPlatform] = useState(false);

  // Pas gekozen kleuren live toe op de hele preview-pagina (licht/donker wordt bepaald door de hoofdkleur!)
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (applyToPlatform) {
      applyBrandPaletteToRoot(root, colorData);
    } else {
      clearBrandThemeFromRoot(root, resolvedTheme);
    }

    return () => {
      if (!applyToPlatform) {
        clearBrandThemeFromRoot(root, resolvedTheme);
      }
    };
  }, [applyToPlatform, colorData, resolvedTheme]);

  // Test geüpload eigen logo direct live als favicon in preview-modus
  useEffect(() => {
    applyFaviconToDocument(logoData.faviconDataUrl || logoData.uploadedLogoUrl || null);
    return () => applyFaviconToDocument(null);
  }, [logoData.faviconDataUrl, logoData.uploadedLogoUrl]);

  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--text)] pb-16 print:min-h-0 print:bg-white print:text-slate-900 print:pb-0 transition-colors duration-300">
      <header className="print:hidden border-b border-black/10 dark:border-white/10 bg-[var(--section-bg)]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap justify-between items-center gap-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-brand-accent block">
              Lokale Testmodus (zonder login)
            </span>
            <h1 className="text-base font-black">Sitemap, Schrijfstijl, Kleuren &amp; Persona Preview</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap rounded-xl bg-[var(--surface)] p-1 border border-black/10 dark:border-white/10 text-xs font-bold">
              <button
                type="button"
                onClick={() => setView("sitemap")}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  view === "sitemap"
                    ? "bg-gradient-brand text-[var(--on-primary)]"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                H5: Sitemap Maker
              </button>
              <button
                type="button"
                onClick={() => setView("tone")}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  view === "tone"
                    ? "bg-gradient-brand text-[var(--on-primary)]"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                Schrijfstijl
              </button>
              <button
                type="button"
                onClick={() => setView("colors")}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  view === "colors"
                    ? "bg-gradient-brand text-[var(--on-primary)]"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                Kleurenpalet &amp; Wiel
              </button>
              <button
                type="button"
                onClick={() => setView("logos")}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  view === "logos"
                    ? "bg-gradient-brand text-[var(--on-primary)]"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                7 Logo Archetypes
              </button>
              <button
                type="button"
                onClick={() => setView("studio")}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  view === "studio"
                    ? "bg-gradient-brand text-[var(--on-primary)]"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                Persona Studio
              </button>
              <button
                type="button"
                onClick={() => setView("grid")}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  view === "grid"
                    ? "bg-gradient-brand text-[var(--on-primary)]"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                12 Avatars
              </button>
            </div>

            {(view === "sitemap" || view === "colors" || view === "tone") && (
              <button
                type="button"
                onClick={() => setApplyToPlatform((v) => !v)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  applyToPlatform
                    ? "bg-gradient-brand text-[var(--on-primary)] border-transparent font-black"
                    : "bg-[var(--surface)] border-black/15 dark:border-white/15 opacity-85 hover:opacity-100"
                }`}
              >
                {applyToPlatform ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{applyToPlatform ? "Mijn stijl LIVE" : "Test op platform"}</span>
              </button>
            )}

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 print:max-w-none print:px-0 print:pt-0">
        {view === "sitemap" ? (
          <SitemapMaker
            data={h5Data}
            companyName="Vin's Survival Gids"
            logoUrl={logoData.uploadedLogoUrl || logoData.selectedLogoUrl}
            onChange={setH5Data}
          />
        ) : view === "tone" ? (
          <SchrijfstijlTool
            data={toneData}
            companyName="Vin's Survival Gids"
            sfeerWoorden={["Nuchter", "Eerlijk", "Praktisch"]}
            onChange={setToneData}
            onNext={() => setView("colors")}
            onBack={() => setView("colors")}
          />
        ) : view === "colors" ? (
          <KleurenPalet
            data={colorData}
            companyName="Vin's Survival Gids"
            selectedLogoType={logoData.selectedLogoType}
            logoUrl={logoData.uploadedLogoUrl || logoData.selectedLogoUrl}
            onChange={setColorData}
            onNext={() => {}}
            onBack={() => setView("logos")}
          />
        ) : view === "logos" ? (
          <LogoGenerator
            data={logoData}
            lijst={DEFAULT_H3_DATA.lijst}
            companyName="Vin's Survival Gids"
            onChange={setLogoData}
            onNext={() => setView("colors")}
            onBack={() => {}}
          />
        ) : view === "studio" ? (
          <PersonaWizard />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SAMPLE_COMBINATIONS.map((item) => {
              const persona: PersonaData = {
                ...DEFAULT_PERSONA,
                housing: "stad",
                familySituation: "single",
                platforms: ["linkedin"],
                coreMotivation: "kwaliteit",
                ...item.patch,
              };
              return (
                <div
                  key={item.label}
                  className="bg-[var(--section-bg)] rounded-2xl p-3 border border-black/10 dark:border-white/10 space-y-2"
                >
                  <div className="rounded-xl overflow-hidden">
                    <AvatarDisplay persona={persona} passport />
                  </div>
                  <div className="text-center text-xs font-extrabold text-[var(--text)]">
                    {item.label}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
