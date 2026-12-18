"use client";

import React from "react";
import { H3Data } from "./types";
import { getBestTextColor, getContrastRatio, getReadableBrandColor } from "@/lib/color/colorUtils";
import { Sparkles, ArrowRight, X } from "lucide-react";

interface BrandRevealModalProps {
  isOpen: boolean;
  data: H3Data;
  onClose: () => void;
  onViewDocument: () => void;
}

export function BrandRevealModal({
  isOpen,
  data,
  onClose,
  onViewDocument,
}: BrandRevealModalProps) {
  if (!isOpen) return null;

  const companyName = data.companyName || "Jouw Bedrijf";
  const subtitle = data.logo.subtitle?.trim() || "";
  const { primary, accent, dark, light } = data.colors;
  const logoUrl = data.logo.uploadedLogoUrl || data.colors.recoloredLogoUrl || data.logo.selectedLogoUrl;

  // Achtergrond van het onthulmoment = Hoofdkleur; hoofdknop = egaal in de Steunkleur
  const modalBg = primary;
  const modalText = getBestTextColor(modalBg, dark, "#FFFFFF").textColor;
  const isModalTextLight = getContrastRatio("#FFFFFF", modalBg) >= getContrastRatio("#000000", modalBg);
  const badgeColor = getReadableBrandColor(accent, modalBg, 4.5);

  const accentBtnText = getBestTextColor(accent, dark, "#FFFFFF").textColor;
  const accentBtnBorder =
    getContrastRatio(accent, modalBg) < 2.2
      ? `1.5px solid ${modalText}`
      : "none";

  const textOnLight = getBestTextColor(light, dark, "#FFFFFF").textColor;
  const textOnPrimary = getBestTextColor(primary, dark, "#FFFFFF").textColor;
  const readablePrimaryOnLight = getReadableBrandColor(primary, light, 4.5);

  return (
    <div className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fadeIn">
      {/* Achtergrond Glow in de merkkleuren van de gebruiker */}
      <div
        className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-30 pointer-events-none transition-all duration-1000 -top-20 -left-20"
        style={{ backgroundColor: primary }}
      />
      <div
        className="absolute w-[450px] h-[450px] rounded-full blur-3xl opacity-25 pointer-events-none transition-all duration-1000 -bottom-20 -right-20"
        style={{ backgroundColor: accent }}
      />

      <div
        className="relative w-full max-w-2xl rounded-3xl p-6 sm:p-10 shadow-2xl overflow-hidden text-center space-y-6 border-2"
        style={{
          backgroundColor: modalBg,
          color: modalText,
          borderColor: accent,
        }}
      >
        {/* Sluitknop */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Sluiten"
          className="absolute top-4 right-4 p-2 rounded-full transition-all cursor-pointer opacity-75 hover:opacity-100"
          style={{
            backgroundColor: isModalTextLight ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)",
            color: modalText,
          }}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Badge in steunkleur */}
        <div
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black tracking-wider uppercase border"
          style={{
            backgroundColor: isModalTextLight ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
            borderColor: badgeColor,
            color: badgeColor,
          }}
        >
          <Sparkles className="w-4 h-4" />
          <span>Huisstijl Onthulmoment</span>
        </div>

        {/* DE GROTE ZIN UIT HET BOEK */}
        <div className="space-y-2">
          <h2
            className="text-3xl sm:text-5xl font-black tracking-tight"
            style={{ color: modalText }}
          >
            Dit is jouw bedrijf.
          </h2>
          <p
            className="text-xs sm:text-sm max-w-md mx-auto leading-relaxed opacity-85"
            style={{ color: modalText }}
          >
            Je hebt het denkwerk gedaan, je naam vastgesteld en je visuele fundament gelegd. Vanaf dit moment heeft jouw onderneming een tastbaar gezicht.
          </p>
        </div>

        {/* LOGO & NAAM ETALAGE CARD */}
        <div
          className="p-8 rounded-2xl border shadow-inner relative overflow-hidden transition-all duration-700"
          style={{
            backgroundColor: light,
            color: textOnLight,
            borderColor: isModalTextLight ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.12)",
          }}
        >
          <div className="space-y-4">
            {/* Logo Container */}
            <div className="flex justify-center">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={companyName}
                  className="max-h-28 rounded-2xl object-contain drop-shadow-md"
                />
              ) : (
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg"
                  style={{ backgroundColor: primary, color: textOnPrimary }}
                >
                  {companyName.charAt(0)}
                </div>
              )}
            </div>

            {/* Bedrijfsnaam in het gekozen Heading Font */}
            <div className="space-y-1">
              <h3
                className="text-2xl sm:text-3xl font-extrabold tracking-tight"
                style={{
                  fontFamily: data.typography.headingFont,
                  color: readablePrimaryOnLight,
                }}
              >
                {companyName}
              </h3>

              {/* Ondertitel in gekozen Sans-serif met letter-spacing */}
              {subtitle && (
                <p
                  className="text-xs uppercase font-bold tracking-widest"
                  style={{
                    fontFamily: data.typography.bodyFont,
                    letterSpacing: "0.15em",
                    color: textOnLight,
                    opacity: 0.8,
                  }}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* 4 Merkkleuren bolletjes onderin de kaart */}
          <div className="pt-6 flex flex-wrap justify-center items-center gap-3 border-t border-black/10 mt-6">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold" style={{ color: textOnLight }}>
              <span className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: primary }} />
              <span>{primary}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold" style={{ color: textOnLight }}>
              <span className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: accent }} />
              <span>{accent}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold" style={{ color: textOnLight }}>
              <span className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: dark }} />
              <span>{dark}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold" style={{ color: textOnLight }}>
              <span className="w-4 h-4 rounded-full border border-black/20 shadow-sm" style={{ backgroundColor: light }} />
              <span>{light}</span>
            </div>
          </div>
        </div>

        {/* ACTIEKNOPPEN: Hoofdknop strak egaal in de STEUNKLEUR */}
        <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
          <button
            type="button"
            onClick={onViewDocument}
            style={{
              backgroundColor: accent,
              color: accentBtnText,
              border: accentBtnBorder,
            }}
            className="px-6 py-3.5 rounded-2xl hover:brightness-105 font-black text-sm tracking-wide uppercase transition-all shadow-lg flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>Bekijk je Huisstijldocument</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            type="button"
            onClick={onClose}
            style={{
              backgroundColor: isModalTextLight ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)",
              color: modalText,
              borderColor: isModalTextLight ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.18)",
            }}
            className="px-5 py-3 rounded-2xl border text-xs font-bold transition-all hover:opacity-90 cursor-pointer"
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
}
