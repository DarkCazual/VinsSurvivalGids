"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PersonaKompas } from "@/components/h2/PersonaKompas";
import { SitemapMaker } from "@/components/h5/SitemapMaker";
import { H5Data, DEFAULT_H5_DATA } from "@/components/h5/types";
import { fetchAndHydrateProgress, saveProgressToServer } from "@/lib/progressClient";
import { ArrowLeft, Save, CheckCircle2, Eye, EyeOff } from "lucide-react";

interface H5ClientProps {
  userId: string;
  userEmail: string;
}

export function H5Client({ userId, userEmail }: H5ClientProps) {
  const [h5Data, setH5Data] = useState<H5Data>(DEFAULT_H5_DATA);
  const [companyName, setCompanyName] = useState<string>("");
  const [logoUrl, setLogoUrl] = useState<string>("");
  const [hasCustomPalette, setHasCustomPalette] = useState<boolean>(false);
  const [useCustomStyle, setUseCustomStyle] = useState<boolean>(false);
  const [savedStatus, setSavedStatus] = useState<string | null>(null);

  useEffect(() => {
    const loadLocal = () => {
      try {
        localStorage.setItem("vsg_active_user_id", userId);

        const storedBrandName = localStorage.getItem(`vsg_brand_name_${userId}`) || "";
        const h3Raw = localStorage.getItem(`vsg_h3_data_${userId}`);
        let h3Company = storedBrandName;
        let h3Logo = "";
        if (h3Raw) {
          const h3Parsed = JSON.parse(h3Raw);
          if (h3Parsed.companyName) h3Company = h3Parsed.companyName;
          h3Logo = h3Parsed.logo?.uploadedLogoUrl || h3Parsed.logo?.selectedLogoUrl || "";
          setHasCustomPalette(Boolean(h3Parsed.colors?.isConfirmed));
        }
        setCompanyName(h3Company);
        setLogoUrl(h3Logo);

        const pref = localStorage.getItem(`vsg_custom_style_active_${userId}`);
        setUseCustomStyle(pref === "true");

        const savedH5 = localStorage.getItem(`vsg_h5_data_${userId}`);
        if (savedH5) {
          const parsed = JSON.parse(savedH5);
          setH5Data({
            ...DEFAULT_H5_DATA,
            ...parsed,
            pages: Array.isArray(parsed.pages) && parsed.pages.length > 0
              ? parsed.pages
              : DEFAULT_H5_DATA.pages,
          });
        }
      } catch (e) {
        console.error("Fout bij laden van H5 data:", e);
      }
    };

    loadLocal();
    void fetchAndHydrateProgress(userId).then((synced) => {
      if (synced?.h5 || synced?.h3 || synced?.brandName) {
        loadLocal();
      }
    });
  }, [userId]);

  const toggleCustomStyle = () => {
    setUseCustomStyle((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(`vsg_custom_style_active_${userId}`, String(next));
        window.dispatchEvent(new Event("vsg_brand_style_changed"));
      } catch {}
      void saveProgressToServer({ customStyleActive: next });
      return next;
    });
  };

  const handleChange = (updated: H5Data) => {
    setH5Data(updated);
    try {
      localStorage.setItem(`vsg_h5_data_${userId}`, JSON.stringify(updated));
    } catch {}
    void saveProgressToServer({ h5: updated });
  };

  const handleSave = () => {
    try {
      const updated: H5Data = {
        ...h5Data,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(`vsg_h5_data_${userId}`, JSON.stringify(updated));
      void saveProgressToServer({ h5: updated });
      setSavedStatus("Sitemap opgeslagen");
      setTimeout(() => setSavedStatus(null), 3500);
    } catch (e) {
      console.error("Fout bij opslaan van H5:", e);
    }
  };

  return (
    <div className="pb-16 print:pb-0 transition-colors duration-500">
      {/* Zwevend Persona Kompas */}
      <PersonaKompas userId={userId} />

      {/* Sticky Top Header */}
      <header className="print:hidden border-b border-black/10 dark:border-white/15 bg-[var(--section-bg)]/95 backdrop-blur-md sticky top-0 z-30 px-4 py-3.5 shadow-sm transition-colors">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all text-sm font-bold flex items-center gap-1.5 opacity-80 hover:opacity-100"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <div className="h-4 w-px bg-black/10 dark:bg-white/10" />
            {logoUrl && (
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/15 p-1 flex items-center justify-center shrink-0">
                <img
                  src={logoUrl}
                  alt={companyName || "Logo"}
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-brand-accent block">
                Hoofdstuk 5 • Website Ondersteuning
              </span>
              <h1 className="text-sm sm:text-base font-black text-[var(--text)] leading-tight">
                Sitemap Maker &amp; Paginaplan
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {hasCustomPalette && (
              <button
                type="button"
                onClick={toggleCustomStyle}
                title="Wissel tussen de standaard stijl en jouw eigen huisstijl"
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  useCustomStyle
                    ? "bg-gradient-brand text-[var(--on-primary)] border-transparent font-black shadow-xs"
                    : "bg-[var(--surface)] border-black/15 dark:border-white/15 opacity-85 hover:opacity-100"
                }`}
              >
                {useCustomStyle ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span className="hidden md:inline">
                  {useCustomStyle ? "Mijn stijl actief" : "Mijn stijl"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-brand text-[var(--on-primary)] text-xs font-black shadow-xs hover:brightness-105 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Opslaan</span>
            </button>

            <ThemeToggle />

            {userEmail && (
              <span className="text-xs opacity-65 hidden lg:inline truncate max-w-[160px]">
                {userEmail}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Opslaan toast */}
      {savedStatus && (
        <div className="print:hidden fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-2xl bg-[var(--section-bg)] border border-brand-soft shadow-xl flex items-center gap-2 text-xs font-black text-[var(--text)]">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>{savedStatus}</span>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 print:max-w-none print:px-0 print:pt-0">
        <SitemapMaker
          data={h5Data}
          companyName={companyName}
          logoUrl={logoUrl}
          onChange={handleChange}
        />
      </main>
    </div>
  );
}
