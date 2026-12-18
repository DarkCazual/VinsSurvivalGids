"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PersonaKompas } from "@/components/h2/PersonaKompas";
import { LogoLijst } from "@/components/h3/LogoLijst";
import { LogoGenerator } from "@/components/h3/LogoGenerator";
import { KleurenPalet } from "@/components/h3/KleurenPalet";
import { TypografieMatcher } from "@/components/h3/TypografieMatcher";
import { FotografiePatronen } from "@/components/h3/FotografiePatronen";
import { SchrijfstijlTool } from "@/components/h3/SchrijfstijlTool";
import { HuisstijlDocument } from "@/components/h3/HuisstijlDocument";
import { BrandRevealModal } from "@/components/h3/BrandRevealModal";
import {
  H3Data,
  DEFAULT_H3_DATA,
  LogoLijstData,
  LogoGeneratorData,
  ColorPaletteData,
  TypographyData,
  BrandImageryData,
  ToneOfVoiceData
} from "@/components/h3/types";
import { getBestTextColor } from "@/lib/color/colorUtils";
import { fetchAndHydrateProgress, saveProgressToServer } from "@/lib/progressClient";
import {
  ArrowLeft,
  Save,
  Sparkles,
  ListFilter,
  Palette,
  Type,
  Camera,
  FileText,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  Layers,
  Check,
  MessageSquareText
} from "lucide-react";

export type H3Tab = "lijst" | "generator" | "kleuren" | "typografie" | "beeld" | "schrijfstijl" | "huisstijl";

interface H3ClientProps {
  userId: string;
  userEmail: string;
  initialTab?: H3Tab;
}

export function H3Client({ userId, userEmail, initialTab = "lijst" }: H3ClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<H3Tab>(initialTab);
  const [h3Data, setH3Data] = useState<H3Data>(DEFAULT_H3_DATA);
  const [savedStatus, setSavedStatus] = useState<string | null>(null);
  const hasAutoActivatedRef = useRef(false);

  const [useCustomStyle, setUseCustomStyle] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const pref = localStorage.getItem(`vsg_custom_style_active_${userId}`);
    if (initialTab === "huisstijl" && pref !== "false") return true;
    return pref === "true";
  });
  const [showRevealModal, setShowRevealModal] = useState(false);

  // Laad data per gebruiker uit localStorage én Plesk-database
  useEffect(() => {
    const loadLocal = () => {
      try {
        localStorage.setItem("vsg_active_user_id", userId);
        const storedBrandName = localStorage.getItem(`vsg_brand_name_${userId}`) || "";
        const storageKey = `vsg_h3_data_${userId}`;
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          setH3Data({
            ...DEFAULT_H3_DATA,
            ...parsed,
            toneOfVoice: {
              ...DEFAULT_H3_DATA.toneOfVoice,
              ...(parsed.toneOfVoice || {}),
            },
            companyName: parsed.companyName || storedBrandName,
          });

          const storedStylePref = localStorage.getItem(`vsg_custom_style_active_${userId}`);
          if (storedStylePref === "true" || (storedStylePref === null && initialTab === "huisstijl")) {
            setUseCustomStyle(true);
          }
        } else {
          setH3Data({
            ...DEFAULT_H3_DATA,
            companyName: storedBrandName,
          });
        }
      } catch (e) {
        console.error("Fout bij laden van H3 data:", e);
      }
    };

    loadLocal();
    void fetchAndHydrateProgress(userId).then((synced) => {
      if (synced?.h3 || synced?.brandName) loadLocal();
    });
  }, [userId, initialTab]);

  // Navigeer naar een tabblad; activeer bij eerste bezoek aan "huisstijl" automatisch de nieuwe huisstijlkleuren
  const navigateToTab = (tab: H3Tab) => {
    setActiveTab(tab);
    if (tab === "huisstijl" && h3Data.colors.primary && !hasAutoActivatedRef.current) {
      hasAutoActivatedRef.current = true;
      try {
        const pref = localStorage.getItem(`vsg_custom_style_active_${userId}`);
        if (pref !== "false") {
          setUseCustomStyle(true);
          localStorage.setItem(`vsg_custom_style_active_${userId}`, "true");
          window.dispatchEvent(new Event("vsg_brand_style_changed"));
        }
      } catch { }
    }
  };

  // Synchroniseer state met localStorage en trigger BrandThemeSync
  useEffect(() => {
    try {
      localStorage.setItem("vsg_active_user_id", userId);
      localStorage.setItem(`vsg_custom_style_active_${userId}`, String(useCustomStyle));
      window.dispatchEvent(new Event("vsg_brand_style_changed"));
    } catch (e) { }
  }, [useCustomStyle, userId]);

  const toggleCustomStyle = () => {
    setUseCustomStyle(prev => {
      const next = !prev;
      try {
        localStorage.setItem(`vsg_custom_style_active_${userId}`, String(next));
        window.dispatchEvent(new Event("vsg_brand_style_changed"));
      } catch { }
      void saveProgressToServer({ customStyleActive: next });
      return next;
    });
  };

  const handleSave = () => {
    try {
      const updated = {
        ...h3Data,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(`vsg_h3_data_${userId}`, JSON.stringify(updated));
      void saveProgressToServer({ h3: updated, customStyleActive: useCustomStyle });
      setSavedStatus("Alles succesvol opgeslagen! 🎉");
      setTimeout(() => setSavedStatus(null), 4000);
    } catch (e) {
      console.error("Fout bij opslaan:", e);
    }
  };

  // State update helpers met directe localStorage + Plesk DB synchronisatie
  const updateLijst = (updatedLijst: LogoLijstData) => {
    setH3Data((prev) => {
      const next = { ...prev, lijst: updatedLijst, updatedAt: new Date().toISOString() };
      try {
        localStorage.setItem(`vsg_h3_data_${userId}`, JSON.stringify(next));
      } catch { }
      void saveProgressToServer({ h3: next });
      return next;
    });
  };

  const updateLogo = (updatedLogo: LogoGeneratorData) => {
    setH3Data((prev) => {
      const next = { ...prev, logo: updatedLogo, updatedAt: new Date().toISOString() };
      try {
        localStorage.setItem(`vsg_h3_data_${userId}`, JSON.stringify(next));
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("vsg_brand_style_changed"));
        }
      } catch { }
      void saveProgressToServer({ h3: next });
      return next;
    });
  };

  const updateColors = (updatedColors: ColorPaletteData) => {
    setH3Data((prev) => {
      const next = { ...prev, colors: updatedColors, updatedAt: new Date().toISOString() };
      try {
        localStorage.setItem(`vsg_h3_data_${userId}`, JSON.stringify(next));
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("vsg_brand_style_changed"));
        }
      } catch { }
      void saveProgressToServer({ h3: next });
      return next;
    });
  };

  const updateTypography = (updatedTypography: TypographyData) => {
    setH3Data((prev) => {
      const next = { ...prev, typography: updatedTypography, updatedAt: new Date().toISOString() };
      try {
        localStorage.setItem(`vsg_h3_data_${userId}`, JSON.stringify(next));
      } catch { }
      void saveProgressToServer({ h3: next });
      return next;
    });
  };

  const updateImagery = (updatedImagery: BrandImageryData) => {
    setH3Data((prev) => {
      const next = { ...prev, imagery: updatedImagery, updatedAt: new Date().toISOString() };
      try {
        localStorage.setItem(`vsg_h3_data_${userId}`, JSON.stringify(next));
      } catch { }
      void saveProgressToServer({ h3: next });
      return next;
    });
  };

  const updateToneOfVoice = (updatedTone: ToneOfVoiceData) => {
    setH3Data((prev) => {
      const next = { ...prev, toneOfVoice: updatedTone, updatedAt: new Date().toISOString() };
      try {
        localStorage.setItem(`vsg_h3_data_${userId}`, JSON.stringify(next));
      } catch { }
      void saveProgressToServer({ h3: next });
      return next;
    });
  };

  // Automatische check of alle stappen klaar zijn voor het onthulmoment
  const activeUploadedLogo = h3Data.logo.uploadedLogoUrl || h3Data.logo.selectedLogoUrl || "";
  const isCoreReady = Boolean(
    h3Data.companyName &&
    (h3Data.logo.selectedLogoType || activeUploadedLogo) &&
    h3Data.colors.isConfirmed &&
    h3Data.typography.isConfirmed
  );

  const navItems: { id: H3Tab; label: string; icon: React.ReactNode; isReady: boolean }[] = [
    {
      id: "lijst",
      label: "1. Jouw LIJST",
      icon: <ListFilter className="w-4 h-4" />,
      isReady: h3Data.lijst.welTags.length >= 1 && h3Data.lijst.nietTags.length >= 1
    },
    {
      id: "generator",
      label: "2. Logo & Upload",
      icon: <Layers className="w-4 h-4" />,
      isReady: Boolean(h3Data.logo.selectedLogoType || activeUploadedLogo)
    },
    {
      id: "kleuren",
      label: "3. Kleurenpalet",
      icon: <Palette className="w-4 h-4" />,
      isReady: h3Data.colors.isConfirmed
    },
    {
      id: "typografie",
      label: "4. Typografie",
      icon: <Type className="w-4 h-4" />,
      isReady: h3Data.typography.isConfirmed
    },
    {
      id: "beeld",
      label: "5. Fotografie & Patronen",
      icon: <Camera className="w-4 h-4" />,
      isReady: h3Data.imagery.photos.length >= 1
    },
    {
      id: "schrijfstijl",
      label: "6. Schrijfstijl",
      icon: <MessageSquareText className="w-4 h-4" />,
      isReady: h3Data.toneOfVoice.isConfirmed
    },
    {
      id: "huisstijl",
      label: "7. Huisstijl & Reveal",
      icon: <FileText className="w-4 h-4" />,
      isReady: h3Data.isRevealed || isCoreReady
    },
  ];

  const handleRevealClose = () => {
    setShowRevealModal(false);
    setH3Data(prev => {
      const next = { ...prev, isRevealed: true, updatedAt: new Date().toISOString() };
      try {
        localStorage.setItem(`vsg_h3_data_${userId}`, JSON.stringify(next));
      } catch (e) { }
      void saveProgressToServer({ h3: next });
      return next;
    });
  };

  const handleCompleteChapter = (destination: "/h5" | "/dashboard") => {
    const updated: H3Data = {
      ...h3Data,
      isCompleted: true,
      isRevealed: true,
      updatedAt: new Date().toISOString(),
    };
    setH3Data(updated);
    try {
      localStorage.setItem(`vsg_h3_data_${userId}`, JSON.stringify(updated));
    } catch { }
    void saveProgressToServer({ h3: updated, customStyleActive: useCustomStyle });
    router.push(destination);
  };

  const handleRevealViewDocument = () => {
    setUseCustomStyle(true);
    try {
      localStorage.setItem(`vsg_custom_style_active_${userId}`, "true");
      window.dispatchEvent(new Event("vsg_brand_style_changed"));
    } catch (e) { }
    handleRevealClose();
    setActiveTab("huisstijl");
  };

  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--text)] pb-24 print:min-h-0 print:bg-white print:text-slate-900 print:pb-0 transition-colors duration-500">

      {/* Zwevend Persona Kompas aan de zijkant */}
      <PersonaKompas userId={userId} />

      {/* Brand Reveal Onthulmoment Modal */}
      <BrandRevealModal
        isOpen={showRevealModal}
        data={h3Data}
        onClose={handleRevealClose}
        onViewDocument={handleRevealViewDocument}
      />

      {/* Top Header */}
      <header className="print:hidden border-b border-black/10 dark:border-white/15 bg-[var(--section-bg)]/95 backdrop-blur-md sticky top-0 z-30 px-4 py-3.5 shadow-sm transition-colors">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all text-sm font-bold flex items-center gap-1.5 opacity-80 hover:opacity-100"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <div className="h-4 w-px bg-black/10 dark:bg-white/10" />
            {activeUploadedLogo && (
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/15 p-1 flex items-center justify-center shrink-0">
                <img
                  src={activeUploadedLogo}
                  alt={h3Data.companyName || "Logo"}
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-brand-accent block">
                Hoofdstuk 3
              </span>
              <h1 className="font-extrabold text-sm sm:text-base tracking-tight leading-none">
                De Visuele Identiteit
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {h3Data.companyName && (
              <span className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft text-brand-accent text-xs font-extrabold border border-brand-soft shadow-xs">
                <Crown className="w-3.5 h-3.5" />
                {h3Data.companyName}
              </span>
            )}

            {/* "Bekijk in mijn stijl" / "Bekijk in basisstijl" toggle uit sectie 5.3 van de master spec */}
            {Boolean(h3Data.colors.primary) && (
              <button
                type="button"
                onClick={toggleCustomStyle}
                title="Wissel tussen de standaard stijl en jouw eigen gekozen huisstijl"
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs ${useCustomStyle
                    ? "bg-[var(--brand-primary-start,#dfb25a)] text-[var(--on-primary)] border-[var(--brand-primary-start,#dfb25a)] font-black"
                    : "bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 opacity-80 hover:opacity-100"
                  }`}
              >
                {useCustomStyle ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span className="hidden lg:inline">
                  {useCustomStyle ? "Mijn stijl actief" : "Bekijk in mijn stijl"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              className="px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-emerald-500/20 hover:text-emerald-500 border border-black/10 dark:border-white/10 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Opslaan</span>
            </button>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hoofdcontainer */}
      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6 print:max-w-none print:px-0 print:pt-0 print:space-y-0">

        {/* Notificatie Toast */}
        {savedStatus && (
          <div className="print:hidden p-3.5 rounded-xl bg-gradient-brand text-[var(--on-primary)] font-black text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4" />
            <span>{savedStatus}</span>
          </div>
        )}

        {/* Stappen Navigatie Tab Bar */}
        <div className="print:hidden bg-[var(--section-bg)] p-2 rounded-2xl border border-black/10 dark:border-white/15 shadow-sm overflow-x-auto">
          <div className="flex gap-1.5 min-w-max">
            {navItems.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateToTab(tab.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 relative cursor-pointer ${isActive
                      ? "bg-gradient-brand text-[var(--on-primary)] shadow-md font-black"
                      : "hover:bg-black/5 dark:hover:bg-white/10 opacity-80 hover:opacity-100"
                    }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.isReady && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-current" : "bg-[var(--brand-btn-bg)]"}`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stap 1: Jouw LIJST */}
        {activeTab === "lijst" && (
          <LogoLijst
            data={h3Data.lijst}
            companyName={h3Data.companyName}
            onChange={updateLijst}
            onNext={() => setActiveTab("generator")}
          />
        )}

        {/* Stap 2: Logo Concepten Generator (Zwart-wit / Merkkleur) */}
        {activeTab === "generator" && (
          <LogoGenerator
            data={h3Data.logo}
            lijst={h3Data.lijst}
            companyName={h3Data.companyName}
            colors={h3Data.colors}
            onChange={updateLogo}
            onNext={() => setActiveTab("kleuren")}
            onBack={() => setActiveTab("lijst")}
          />
        )}

        {/* Stap 3: Kleurenpalet & Harmonie-wiel */}
        {activeTab === "kleuren" && (
          <KleurenPalet
            data={h3Data.colors}
            companyName={h3Data.companyName}
            selectedLogoType={h3Data.logo.selectedLogoType}
            logoUrl={activeUploadedLogo}
            onChange={updateColors}
            onNext={() => setActiveTab("typografie")}
            onBack={() => setActiveTab("generator")}
          />
        )}

        {/* Stap 4: Typografie Matcher */}
        {activeTab === "typografie" && (
          <TypografieMatcher
            data={h3Data.typography}
            colors={h3Data.colors}
            companyName={h3Data.companyName}
            onChange={updateTypography}
            onNext={() => {
              // Als kleuren en logo er al zijn, toon het onthulmoment!
              if (isCoreReady && !h3Data.isRevealed) {
                setShowRevealModal(true);
              }
              setActiveTab("beeld");
            }}
            onBack={() => setActiveTab("kleuren")}
          />
        )}

        {/* Stap 5: Fotografie & Patronen */}
        {activeTab === "beeld" && (
          <FotografiePatronen
            data={h3Data.imagery}
            onChange={updateImagery}
            onNext={() => setActiveTab("schrijfstijl")}
            onBack={() => setActiveTab("typografie")}
          />
        )}

        {/* Stap 6: Schrijfstijl (Tone of Voice) */}
        {activeTab === "schrijfstijl" && (
          <SchrijfstijlTool
            data={h3Data.toneOfVoice}
            companyName={h3Data.companyName}
            sfeerWoorden={h3Data.lijst.sfeerWoorden}
            onChange={updateToneOfVoice}
            onNext={() => {
              if (isCoreReady && !h3Data.isRevealed) {
                setShowRevealModal(true);
              }
              navigateToTab("huisstijl");
            }}
            onBack={() => setActiveTab("beeld")}
          />
        )}

        {/* Stap 7: Huisstijldocument & De Brand Reveal */}
        {activeTab === "huisstijl" && (
          <HuisstijlDocument
            data={h3Data}
            userId={userId}
            isCustomStyleActive={useCustomStyle}
            onToggleCustomStyle={toggleCustomStyle}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onTriggerReveal={() => setShowRevealModal(true)}
            onCompleteChapter={handleCompleteChapter}
          />
        )}

      </main>
    </div>
  );
}
