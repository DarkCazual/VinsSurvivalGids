"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PersonaData } from "@/components/persona/types";
import { AvatarDisplay } from "@/components/persona/AvatarDisplay";
import { getContrastRatio, getReadableBrandColor, normalizeHex } from "@/lib/color/colorUtils";
import {
  Compass,
  ChevronLeft,
  X,
  Target,
  Zap,
  DollarSign,
  UserCheck,
} from "lucide-react";

interface PersonaKompasProps {
  userId: string;
}

interface BrandPaletteSlice {
  primary: string;
  accent: string;
  dark: string;
  light: string;
}

export function PersonaKompas({ userId }: PersonaKompasProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [persona, setPersona] = useState<PersonaData | null>(null);
  const [brandColors, setBrandColors] = useState<BrandPaletteSlice | null>(null);

  useEffect(() => {
    if (!userId) return;

    const loadData = () => {
      try {
        const storageKey = `vsg_h1_data_${userId}`;
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.persona && parsed.persona.name?.trim()) {
            setPersona(parsed.persona);
          } else {
            setPersona(null);
          }
        } else {
          setPersona(null);
        }

        // H3 Merkkleuren laden (alleen actief als custom style aan staat)
        const isCustomActive = localStorage.getItem(`vsg_custom_style_active_${userId}`) === "true";
        const h3Raw = localStorage.getItem(`vsg_h3_data_${userId}`);
        if (h3Raw && isCustomActive) {
          const parsedH3 = JSON.parse(h3Raw);
          if (parsedH3.colors?.primary) {
            setBrandColors({
              primary: normalizeHex(parsedH3.colors.primary) || "#26160D",
              accent: normalizeHex(parsedH3.colors.accent || "") || "#DFB25A",
              dark: normalizeHex(parsedH3.colors.dark || "") || "#160C05",
              light: normalizeHex(parsedH3.colors.light || "") || "#FFFFFF",
            });
            return;
          }
        }
        setBrandColors(null);
      } catch (e) {
        console.error("Fout bij laden van persona/kleuren voor kompas:", e);
        setBrandColors(null);
      }
    };

    loadData();
    window.addEventListener("vsg_brand_style_changed", loadData);
    window.addEventListener("storage", loadData);
    return () => {
      window.removeEventListener("vsg_brand_style_changed", loadData);
      window.removeEventListener("storage", loadData);
    };
  }, [userId]);

  // Achtergrond van de zwevende knop = altijd de echte hoofdkleur.
  // Tekstkleur (wit of zwart-vervanger) past zich automatisch aan de helderheid van de hoofdkleur aan.
  // Rand = steunkleur. Label "Persona Kompas" + icoon = steunkleur (of wit/zwart-vervanger bij laag contrast).
  const rawPrimary = brandColors?.primary || "#26160D";
  const rawAccent = brandColors?.accent || "#DFB25A";
  const rawDark = brandColors?.dark || "#160C05";
  const rawLight = brandColors?.light || "#FFFFFF";

  const isPrimaryDark = getContrastRatio("#FFFFFF", rawPrimary) >= 4.5;
  const tabBg = rawPrimary;
  const tabBorder =
    getContrastRatio(rawAccent, tabBg) >= 2.0
      ? rawAccent
      : isPrimaryDark
      ? rawLight
      : rawDark;
  const nameColor = isPrimaryDark ? "#FFFFFF" : rawDark;
  const subTextMuted = isPrimaryDark ? "rgba(255,255,255,0.78)" : "rgba(0,0,0,0.72)";
  const statBoxBg = isPrimaryDark ? "rgba(0,0,0,0.25)" : "rgba(0,0,0,0.08)";
  const statBoxBorder = isPrimaryDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)";
  const labelColor =
    getContrastRatio(rawAccent, tabBg) >= 4.5
      ? rawAccent
      : getContrastRatio(isPrimaryDark ? rawLight : rawDark, tabBg) >= 4.5
      ? isPrimaryDark
        ? rawLight
        : rawDark
      : getReadableBrandColor(rawAccent, tabBg, 4.8);

  return (
    <>
      {/* Vaste zwevende tab aan de rechterkant van het scherm */}
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40 print:hidden">
        {!isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="group flex items-center gap-2.5 pl-3.5 pr-2.5 py-3 rounded-l-2xl border-y-2 border-l-2 shadow-2xl hover:brightness-110 transition-all duration-300 backdrop-blur-md cursor-pointer"
            style={{
              backgroundColor: tabBg,
              borderColor: tabBorder,
            }}
            title="Open Persona-Kompas"
          >
            <Compass className="w-5 h-5 shrink-0" style={{ color: labelColor }} />
            <div className="hidden sm:flex flex-col text-left">
              <span
                className="text-[10px] font-mono font-extrabold tracking-widest uppercase"
                style={{ color: labelColor }}
              >
                Persona Kompas
              </span>
              <span className="text-xs font-bold" style={{ color: nameColor }}>
                {persona?.name || "Nog niet ontworpen"}
              </span>
            </div>
            <ChevronLeft className="w-4 h-4 shrink-0" style={{ color: labelColor }} />
          </button>
        )}
      </div>

      {/* Uitklappend paneel (Drawer) */}
      {isOpen && (
        <div
          className="print:hidden fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-[var(--surface)] border-l-2 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300"
          style={{ borderColor: tabBorder }}
        >
          <div className="p-5 sm:p-6 space-y-5">
            {/* Drawer Header */}
            <div className="flex justify-between items-center pb-3 border-b border-black/10 dark:border-white/15">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-brand-accent" />
                <h3 className="font-black text-base text-[var(--text)] tracking-tight">
                  Persona-Kompas
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 transition text-[var(--text)] cursor-pointer"
                aria-label="Sluit Persona-Kompas"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {persona ? (
              <>
                {/* Check-in Vraag uit het boek */}
                <div className="p-3.5 rounded-xl text-xs leading-relaxed space-y-1 border border-brand-soft bg-brand-soft">
                  <div className="font-extrabold flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-brand-accent">
                    <Target className="w-3.5 h-3.5" /> De Gouden Vraag:
                  </div>
                  <p className="text-[var(--text)] italic font-medium">
                    &ldquo;Zou <strong>{persona.name}</strong> dit ontwerp en deze kleuren direct snappen, vertrouwen en aanbevelen aan een vriend?&rdquo;
                  </p>
                </div>

                {/* Mini Avatar Kaartje (hoofdkleur met steunkleur-rand en automatische contrasttekst) */}
                <div
                  className="rounded-2xl p-4 border-2 space-y-3 shadow-lg"
                  style={{
                    backgroundColor: tabBg,
                    borderColor: tabBorder,
                    color: nameColor,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2"
                      style={{ borderColor: tabBorder, backgroundColor: rawDark }}
                    >
                      <AvatarDisplay persona={persona} compact />
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-sm font-extrabold" style={{ color: nameColor }}>{persona.name}</div>
                      <div
                        className="text-[11px] capitalize font-bold"
                        style={{ color: labelColor }}
                      >
                        {persona.gender === "man" ? "Mannelijk" : persona.gender === "vrouw" ? "Vrouwelijk" : ""} &middot; {persona.ageGroup ? `${persona.ageGroup} jr` : ""}
                      </div>
                      <div className="text-[10px] capitalize" style={{ color: subTextMuted }}>
                        {persona.jobSector} &middot; {persona.housing}
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t text-[10px]" style={{ borderColor: statBoxBorder }}>
                    <div className="p-2 rounded-lg border space-y-0.5" style={{ backgroundColor: statBoxBg, borderColor: statBoxBorder }}>
                      <span className="flex items-center gap-1" style={{ color: subTextMuted }}>
                        <DollarSign className="w-3 h-3" style={{ color: labelColor }} /> Koopkracht:
                      </span>
                      <span className="font-bold capitalize" style={{ color: nameColor }}>
                        {persona.incomeLevel}
                      </span>
                    </div>

                    <div className="p-2 rounded-lg border space-y-0.5" style={{ backgroundColor: statBoxBg, borderColor: statBoxBorder }}>
                      <span className="flex items-center gap-1" style={{ color: subTextMuted }}>
                        <Zap className="w-3 h-3" style={{ color: labelColor }} /> Motief:
                      </span>
                      <span className="font-bold capitalize" style={{ color: nameColor }}>
                        {persona.coreMotivation || "Kwaliteit"}
                      </span>
                    </div>
                  </div>

                  {/* Context of Frustratie Citaat */}
                  {persona.customContext && (
                    <div className="pt-1.5 text-[11px] italic border-t" style={{ borderColor: statBoxBorder, color: subTextMuted }}>
                      &ldquo;{persona.customContext}&rdquo;
                    </div>
                  )}
                </div>

                {/* Toetsvragen voor dit hoofdstuk */}
                <div className="space-y-2 text-xs">
                  <span className="font-extrabold text-[var(--text)] uppercase text-[10px] tracking-wider block">
                    Checklist voor jouw doelgroep:
                  </span>
                  <ul className="space-y-1.5 text-xs text-[var(--text)] opacity-90">
                    <li className="flex items-start gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-brand-accent shrink-0 mt-0.5" />
                      <span>Past dit logo-type bij de leefwereld van {persona.name}?</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-brand-accent shrink-0 mt-0.5" />
                      <span>Stralen deze kleuren de juiste emotie en betrouwbaarheid uit?</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-brand-accent shrink-0 mt-0.5" />
                      <span>Is de gekozen typografie helder en direct leesbaar?</span>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <div className="p-5 rounded-2xl border border-brand-soft bg-brand-soft text-xs space-y-4">
                <div className="flex items-center gap-2 font-extrabold text-sm text-brand-accent">
                  <Compass className="w-4 h-4" />
                  <span>Geen Klantpersona Opgeslagen</span>
                </div>
                <p className="opacity-85 leading-relaxed text-xs text-[var(--text)]">
                  Je hebt in Hoofdstuk 1 nog geen klantpersona opgeslagen voor dit account.
                  Zodra je in Hoofdstuk 1 je ideale klant ontwerpt, kijkt deze hier realtime met je mee over je schouder bij het ontwerpen van je huisstijl!
                </p>
                <div>
                  <Link
                    href="/h1"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-brand text-[var(--on-primary)] font-bold text-xs shadow-md transition"
                  >
                    Open Hoofdstuk 1 (Persona Studio) →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          <div className="p-5 border-t border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/5">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-full py-2.5 rounded-xl border border-black/15 dark:border-white/20 text-xs font-bold transition hover:opacity-85 cursor-pointer"
              style={{
                backgroundColor: "var(--surface)",
                color: "var(--text)",
              }}
            >
              Sluit kompas
            </button>
          </div>
        </div>
      )}
    </>
  );
}
