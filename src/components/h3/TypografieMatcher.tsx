"use client";

import React, { useState, useEffect } from "react";
import { TypographyData, ColorPaletteData } from "./types";
import { getBestTextColor, getReadableBrandColor } from "@/lib/color/colorUtils";
import { 
  Type, 
  Sparkles, 
  Check, 
  HelpCircle, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp,
  Layers
} from "lucide-react";

interface TypografieMatcherProps {
  data: TypographyData;
  colors: ColorPaletteData;
  companyName: string;
  onChange: (updated: TypographyData) => void;
  onNext: () => void;
  onBack: () => void;
}

interface FontOption {
  name: string;
  category: "serif" | "sans" | "script";
  cssFamily: string;
  vibe: string;
  idealFor: string;
}

export const FONTS: FontOption[] = [
  // 1. Serif - Volledig verschillende stijlen
  { name: "Playfair Display", category: "serif", cssFamily: "'Playfair Display', Georgia, serif", vibe: "Luxe & Haute Couture", idealFor: "Mode, high-end horeca, cosmetica, luxe merken" },
  { name: "Cinzel", category: "serif", cssFamily: "'Cinzel', Georgia, serif", vibe: "Klassiek & Monumentaal", idealFor: "Advocatuur, consultancy, directie, statige merken" },
  { name: "Abril Fatface", category: "serif", cssFamily: "'Abril Fatface', serif", vibe: "Vintage & Krachtig", idealFor: "Creatieve bureaus, ambacht, magazine-koppen" },
  { name: "DM Serif Display", category: "serif", cssFamily: "'DM Serif Display', Georgia, serif", vibe: "Warm & Authentiek", idealFor: "Koffiebranderijen, uitgeverijen, journalistiek" },

  // 2. Sans-serif & Display - Volledig verschillende stijlen
  { name: "Bebas Neue", category: "sans", cssFamily: "'Bebas Neue', sans-serif", vibe: "Impactvol & Stoer (All-Caps)", idealFor: "Bouw, fitness, automotive, no-nonsense merken" },
  { name: "Montserrat", category: "sans", cssFamily: "'Montserrat', sans-serif", vibe: "Modern & Geometrisch", idealFor: "Architectuur, design, startups, e-commerce" },
  { name: "Space Grotesk", category: "sans", cssFamily: "'Space Grotesk', sans-serif", vibe: "Futuristisch & Tech", idealFor: "SaaS, AI, software, innovatieve platforms" },
  { name: "Work Sans", category: "sans", cssFamily: "'Work Sans', sans-serif", vibe: "Vriendelijk & Zakelijk", idealFor: "Dienstverlening, HR, onderwijs, finance" },

  // 3. Script & Karakter - Volledig verschillende stijlen
  { name: "Pacifico", category: "script", cssFamily: "'Pacifico', cursive", vibe: "Retro & Zomers", idealFor: "Foodtrucks, ijssalons, outdoor, festivals" },
  { name: "Caveat", category: "script", cssFamily: "'Caveat', cursive", vibe: "Persoonlijk & Spontaan", idealFor: "Koffiebarretjes, illustratoren, workshops" },
  { name: "Dancing Script", category: "script", cssFamily: "'Dancing Script', cursive", vibe: "Sierlijk & Feestelijk", idealFor: "Patisserie, bloemisten, styling, bruiloften" },
  { name: "Permanent Marker", category: "script", cssFamily: "'Permanent Marker', cursive", vibe: "Rauw & Gedurfd", idealFor: "Streetwear, barber shops, craft beer, actie" },
];

export function TypografieMatcher({
  data,
  colors,
  companyName,
  onChange,
  onNext,
  onBack,
}: TypografieMatcherProps) {
  const [headingFont, setHeadingFont] = useState(data.headingFont || "Montserrat");
  const [bodyFont, setBodyFont] = useState(data.bodyFont || "Inter");
  const [headline, setHeadline] = useState(
    data.headlineText || `Welkom bij ${companyName || "Jouw Bedrijf"}`
  );
  const [subline, setSubline] = useState(data.sublineText || "");
  const [showExplanation, setShowExplanation] = useState(false);
  const [activeCategory, setActiveCategory] = useState<"all" | "serif" | "sans" | "script">("all");

  // Laad de voorbeeld-lettertypes alleen wanneer de Typografie Matcher actief is (niet render-blocking op de homepage)
  useEffect(() => {
    const id = "vsg-h3-google-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Bebas+Neue&family=Caveat:wght@700&family=Cinzel:wght@700;900&family=Dancing+Script:wght@700&family=DM+Serif+Display&family=Lora:ital,wght@0,600;1,600&family=Montserrat:wght@800;900&family=Oswald:wght@700&family=Pacifico&family=Permanent+Marker&family=Playfair+Display:ital,wght@0,700;1,700&family=Space+Grotesk:wght@700&family=Work+Sans:wght@700&family=Zilla+Slab:wght@700&display=swap";
    document.head.appendChild(link);
  }, []);

  const selectedHeadingOption = FONTS.find(f => f.name === headingFont) || FONTS[4];
  const isScript = selectedHeadingOption.category === "script";

  const handleSelectHeading = (fontName: string) => {
    setHeadingFont(fontName);
    onChange({
      ...data,
      headingFont: fontName,
      bodyFont,
      headlineText: headline,
      sublineText: subline,
    });
  };

  const handleSelectBody = (fontName: string) => {
    setBodyFont(fontName);
    onChange({
      ...data,
      headingFont,
      bodyFont: fontName,
      headlineText: headline,
      sublineText: subline,
    });
  };

  const confirmTypography = () => {
    onChange({
      ...data,
      headingFont,
      bodyFont,
      headlineText: headline,
      sublineText: subline,
      isConfirmed: true,
    });
    onNext();
  };

  const filteredFonts = activeCategory === "all" 
    ? FONTS 
    : FONTS.filter(f => f.category === activeCategory);

  const bannerTextColor = getBestTextColor(colors.primary, colors.dark, colors.light).textColor;
  const bannerAccentColor = getReadableBrandColor(colors.accent || colors.primary, colors.primary, 4.5);

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="bg-brand-banner border-2 border-brand-soft rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-on-dark block mb-1">
              Stap 4 • Hoofdstuk 3: De Visuele Identiteit
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              De Typografie Matcher: Banners in jouw merkkleuren
            </h1>
            <p className="opacity-85 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Kies het lettertype voor je <strong>titels</strong> (karakter en herkenbaarheid) en voor je <strong>platte tekst</strong> (maximale leesbaarheid).
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowExplanation(!showExplanation)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-banner-pill hover:opacity-90 border text-xs font-bold transition-all text-brand-on-dark cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{showExplanation ? "Verberg Fontgids" : "Fontgids uit het boek"}</span>
            {showExplanation ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Uitleg uit het boek */}
        {showExplanation && (
          <div className="mt-5 pt-4 border-t border-white/15 grid sm:grid-cols-3 gap-4 text-xs text-white/90 bg-black/40 p-4 rounded-xl">
            <div>
              <span className="font-bold text-brand-on-dark block mb-1">1. Serif (met schreven):</span>
              <p className="opacity-80 leading-relaxed">
                Klassiek, gezag, geschiedenis en luxe. Geeft een gevoel van traditie en betrouwbaarheid.
              </p>
            </div>
            <div>
              <span className="font-bold text-cyan-400 block mb-1">2. Sans-serif (schreefloos):</span>
              <p className="opacity-80 leading-relaxed">
                Modern, strak, no-nonsense en digitaal. Onmisbaar voor vlot leesbare broodtekst.
              </p>
            </div>
            <div>
              <span className="font-bold text-rose-400 block mb-1">3. Script (handgeschreven):</span>
              <p className="opacity-80 leading-relaxed">
                Persoonlijk en creatief. <em>Let op:</em> gebruik dit alleen voor korte titels of accenten, nooit voor lange alinea&apos;s!
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Waarschuwing bij Script lettertype */}
      {isScript && (
        <div className="p-4 rounded-xl bg-blue-500/10 border-2 border-blue-500/30 text-blue-900 dark:text-blue-200 text-xs flex gap-3 items-center shadow-sm">
          <AlertCircle className="w-5 h-5 text-blue-500 shrink-0" />
          <div>
            <strong className="font-bold">Tip uit het boek:</strong>
            <p className="text-[11px] mt-0.5">
              Je hebt gekozen voor een sierlijk scriptlettertype ({headingFont}). Prima voor een krachtige titel of logo-accent, maar houd het daarbij! Voor je lopende tekst gebruiken we automatisch een strakke sans-serif.
            </p>
          </div>
        </div>
      )}

      {/* Tekst Invoer & Categorie Filter */}
      <div className="bg-[var(--section-bg)] p-6 rounded-2xl border border-black/5 dark:border-white/10 shadow-sm space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-[var(--text)] block mb-1">Jouw test-titel / Slogan:</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[var(--surface)] text-sm font-medium focus:border-[var(--brand-primary-start)] outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[var(--text)] block mb-1">Jouw ondertitel (optioneel, in hoofdletters):</label>
            <input
              type="text"
              value={subline}
              onChange={(e) => setSubline(e.target.value)}
              placeholder="Bijv. jouw specialisatie of korte tagline"
              className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[var(--surface)] text-sm font-medium focus:border-[var(--brand-primary-start)] outline-none"
            />
          </div>
        </div>

        {/* Categorie Tabs */}
        <div className="flex gap-2 pt-2 border-t border-black/5 dark:border-white/5">
          <span className="text-xs font-bold opacity-60 self-center mr-1">Filter stijl:</span>
          {(
            [
              { id: "all", label: "Alle 12 lettertypes" },
              { id: "serif", label: "Serif (Klassiek)" },
              { id: "sans", label: "Sans-serif (Modern)" },
              { id: "script", label: "Script (Sierlijk)" },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeCategory === cat.id
                  ? "bg-gradient-brand text-[var(--on-primary)] shadow-sm font-black"
                  : "bg-black/5 dark:bg-white/5 opacity-75 hover:opacity-100"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* De 12 Banners in Merkkleuren van de Gebruiker */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredFonts.map((f) => {
          const isSelected = headingFont === f.name;
          return (
            <div
              key={f.name}
              onClick={() => handleSelectHeading(f.name)}
              className={`rounded-2xl p-5 border-2 cursor-pointer transition-all flex flex-col justify-between relative overflow-hidden shadow-md group ${
                isSelected
                  ? "ring-4 ring-[var(--brand-primary-start)]/45 border-[var(--brand-primary-start)] scale-[1.01]"
                  : "border-black/15 hover:border-[var(--brand-primary-start)]/60 hover:shadow-xl"
              }`}
              style={{ backgroundColor: colors.primary, color: bannerTextColor }}
            >
              {isSelected && (
                <div className="absolute top-3 right-3 bg-gradient-brand text-[var(--on-primary)] px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md z-10">
                  <Check className="w-3 h-3" /> Gekozen Titel Font
                </div>
              )}

              {/* Banner Top Info */}
              <div className="flex justify-between items-center mb-3 pb-2 border-b border-current/20">
                <span className="text-[11px] font-mono uppercase tracking-wider font-bold opacity-80">
                  {f.name} • {f.vibe}
                </span>
                <span className="text-[10px] opacity-70 italic">{f.idealFor}</span>
              </div>

              {/* Grote Titel in dit specifieke font */}
              <div className="my-3">
                <h3 
                  className="text-xl sm:text-2xl font-black leading-tight"
                  style={{ fontFamily: f.cssFamily }}
                >
                  {headline}
                </h3>
                
                {/* Ondertitel in gekozen sans-serif met gegarandeerd contrast */}
                {subline.trim() && (
                  <p 
                    className="text-[11px] font-bold tracking-[0.2em] uppercase mt-2"
                    style={{ color: bannerAccentColor }}
                  >
                    {subline}
                  </p>
                )}
              </div>

              {/* Banner Voet */}
              <div className="pt-3 border-t border-current/15 flex justify-between items-center text-[10px]">
                <span className="opacity-80">
                  Geschikt voor headers, uithangbord &amp; visitekaartje
                </span>
                <span
                  className="font-bold underline group-hover:translate-x-0.5 transition-transform"
                  style={{ color: bannerAccentColor }}
                >
                  {isSelected ? "Geselecteerd ✓" : "Kies dit lettertype →"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Secundair: Tekstlettertype kiezen (Broodtekst) */}
      <div className="bg-[var(--section-bg)] p-6 rounded-2xl border border-black/5 dark:border-white/10 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-black text-[var(--text)]">2. Kies jouw Secundaire Tekstlettertype (voor alinea&apos;s &amp; website)</h2>
          <p className="text-xs opacity-75 mt-0.5">
            Volgens het boek gebruik je voor alinea&apos;s en documenten altijd een hyperleesbare sans-serif.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {["Inter", "Montserrat", "Work Sans", "Archivo"].map((font) => {
            const isSelected = bodyFont === font;
            return (
              <button
                key={font}
                type="button"
                onClick={() => handleSelectBody(font)}
                className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                  isSelected
                    ? "border-[var(--brand-primary-start)] bg-brand-soft font-black shadow-sm"
                    : "border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 bg-[var(--surface)] font-medium"
                }`}
              >
                <span className="text-sm block text-[var(--text)]">{font}</span>
                <span className="text-[10px] opacity-60 block mt-0.5">
                  {isSelected ? "Gekozen broodtekst ✓" : "Kies als broodtekst"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigatie Knoppen */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-black/10 dark:border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 text-xs font-bold"
        >
          ← Terug naar Kleurenpalet
        </button>

        <button
          type="button"
          onClick={confirmTypography}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-brand text-[var(--on-primary)] font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg transition-all flex items-center justify-center gap-2"
        >
          <span>Bevestig Typografie &amp; Naar Stap 5: Fotografie</span>
          <span>→</span>
        </button>
      </div>

    </div>
  );
}
