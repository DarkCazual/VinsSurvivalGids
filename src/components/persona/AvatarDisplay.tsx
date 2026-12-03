"use client";

import React from "react";
import { PersonaData } from "./types";
import { AvatarHead, resolveHeadVariant } from "./AvatarHead";
import { Sparkles, DollarSign, Zap, Target } from "lucide-react";

interface AvatarDisplayProps {
  persona: PersonaData;
  className?: string;
  showHud?: boolean;
  /** Compacte weergave (alleen de gecentreerde avatar-SVG, bijv. voor in het Persona-Kompas) */
  compact?: boolean;
  /** Paspoort-modus: strakke portretfoto zonder buitenkaart, HUD-balk of zwevende badges */
  passport?: boolean;
}

// De vectorkoppen (viewBox 448.68 x 531.57) schalen we in het 300x300 avatar-canvas
// zodat de kin op y=190 valt en de nek (x=127..173) op y=206 naadloos in de kraag verdwijnt.
const HEAD_TRANSFORM = "translate(60.1 31.5) scale(0.42)";
const HAT_TRANSFORM = "translate(150 101) scale(1.08) translate(-150 -106)";
const HEADPHONE_TRANSFORM = "translate(150 128) scale(1.06) translate(-150 -137)";
const HAT_CLIP_Y: Partial<Record<string, number>> = {
  vakman: 108,
  hulpdiensten: 99,
  horeca: 98,
  student: 105,
  gepensioneerd: 107,
};

// Eén uniform anatomisch bovenlichaam voor alle 8 koppen (bedekt nekbasis & schouders 100% zonder kieren)
const TORSO_PATH =
  "M 46 294 C 50 246, 72 215, 122 205 Q 150 214, 178 205 C 228 215, 250 246, 254 294 Z";

export function AvatarDisplay({
  persona,
  className = "",
  showHud = true,
  compact = false,
  passport = false,
}: AvatarDisplayProps) {
  const { gender, ageGroup, incomeLevel, jobSector, coreMotivation } = persona;

  // Unieke id's per avatar-instantie (meerdere avatars op één pagina mogen geen clip- of gradient-id's delen)
  const uid = "av" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "");

  // Vectorkop op basis van geslacht & leeftijd (bron: public/avatars/*.svg)
  const headVariant = resolveHeadVariant(gender, ageGroup);
  const wrinkleLevel = ageGroup === "65+" ? 2 : ageGroup === "41-64" ? 1 : 0;
  const isSenior = ageGroup === "65+";
  const hasGlasses =
    isSenior ||
    jobSector === "tech" ||
    jobSector === "ondernemer" ||
    jobSector === "onderwijs" ||
    jobSector === "politiek";
  const glassesColor = isSenior ? "#5B3A24" : "#C9973F";

  // Hoofddeksels: het haar wordt boven de rand weggeknipt zodat het niet door de pet heen steekt
  const isHigherStudent =
    (jobSector === "student" || jobSector === "scholier") && ageGroup !== "12-18";
  const hatClipY =
    jobSector && (jobSector !== "student" || isHigherStudent)
      ? HAT_CLIP_Y[jobSector]
      : undefined;
  const hasHat = hatClipY !== undefined;

  // Beroepen met een volledig eigen uniform (voorkomt botsende dubbele kragen/stropdassen)
  const isFullUniform =
    jobSector === "hulpdiensten" || jobSector === "horeca" || jobSector === "zorg";

  // Kledingtype op basis van koopkracht (alleen voor niet-uniform beroepen)
  const clothingType: "hoodie" | "sweater" | "suit" =
    incomeLevel === "hoog"
      ? "suit"
      : incomeLevel === "modaal"
      ? "sweater"
      : "hoodie";

  // Overlay-checks zodat borst-accessoires nooit met elkaar botsen
  const hasSafetyVest = jobSector === "vakman";
  const hasAcademicSash = isHigherStudent && !isFullUniform;
  const hasTechLanyard = jobSector === "tech";
  const hasChestOverlay = hasSafetyVest || hasAcademicSash;

  // RPG Koopkracht score (0-3)
  const purchasingPower =
    incomeLevel === "budget"
      ? 1
      : incomeLevel === "modaal"
      ? 2
      : incomeLevel === "hoog"
      ? 3
      : 0;

  // RPG Urgentiescore
  const urgencyLabel =
    coreMotivation === "snelheid"
      ? "Zeer Hoog ⚡"
      : coreMotivation === "kwaliteit"
      ? "Bewezen Kwaliteit 💎"
      : coreMotivation === "prijs"
      ? "Scherpe Prijs 🏷️"
      : coreMotivation === "ontzorging"
      ? "Totale Rust 🛡️"
      : coreMotivation === "vertrouwen"
      ? "Vertrouwen 🤝"
      : "Nog niet gekozen";

  // Unieke SVG-definitie IDs per instantie
  const idSpot = `${uid}-spot`;
  const idGold = `${uid}-gold`;
  const idSuit = `${uid}-suit`;
  const idSuitLapel = `${uid}-suitLapel`;
  const idHoodie = `${uid}-hoodie`;
  const idSweater = `${uid}-sweater`;
  const idPoliceCrown = `${uid}-policeCrown`;
  const idPoliceVisor = `${uid}-policeVisor`;
  const idPoliceGold = `${uid}-policeGold`;
  const idOovYellow = `${uid}-oovYellow`;
  const idHardHat = `${uid}-hardHat`;
  const idStethoTube = `${uid}-stethoTube`;
  const idStethoChrome = `${uid}-stethoChrome`;
  const idSoftShadow = `${uid}-softShadow`;
  const idCircleClip = `${uid}-circleClip`;
  const idTorsoClip = `${uid}-torsoClip`;
  const idVestClip = `${uid}-vestClip`;

  const showTieOnSuit =
    clothingType === "suit" &&
    !isFullUniform &&
    !hasTechLanyard &&
    (gender === "man" || jobSector === "politiek");

  const tieFill = jobSector === "politiek" ? "#B91C1C" : "#881337";
  const tieDark = jobSector === "politiek" ? "#7F1D1D" : "#581026";

  const avatarSvg = (
    <svg
      viewBox={compact ? "24 18 252 252" : passport ? "14 4 272 280" : "0 -6 300 300"}
      preserveAspectRatio="xMidYMid meet"
      className="w-full h-full drop-shadow-xl"
    >
      <defs>
        <radialGradient id={idSpot} cx="50%" cy="40%" r="62%">
          <stop offset="0%" stopColor="#FBE39C" stopOpacity="0.88" />
          <stop offset="38%" stopColor="#DFB25A" stopOpacity="0.76" />
          <stop offset="72%" stopColor="#8A5A22" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#301A0B" stopOpacity="0.92" />
        </radialGradient>
        <linearGradient id={idGold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f7d57f" />
          <stop offset="100%" stopColor="#b37c35" />
        </linearGradient>
        <linearGradient id={idHoodie} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#525D6E" />
          <stop offset="100%" stopColor="#333C49" />
        </linearGradient>
        <linearGradient id={idSweater} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#23428E" />
          <stop offset="100%" stopColor="#162A5E" />
        </linearGradient>
        <linearGradient id={idSuit} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={idSuitLapel} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#28354B" />
          <stop offset="100%" stopColor="#172033" />
        </linearGradient>

        {/* Beroeps- en uniformkleuren */}
        <linearGradient id={idPoliceCrown} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1C3056" />
          <stop offset="100%" stopColor="#0B1324" />
        </linearGradient>
        <linearGradient id={idPoliceVisor} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#222C3C" />
          <stop offset="100%" stopColor="#06090F" />
        </linearGradient>
        <linearGradient id={idPoliceGold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="45%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={idOovYellow} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E2F835" />
          <stop offset="100%" stopColor="#B4E300" />
        </linearGradient>
        <linearGradient id={idHardHat} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={idStethoTube} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0F766E" />
          <stop offset="100%" stopColor="#134E4A" />
        </linearGradient>
        <linearGradient id={idStethoChrome} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="50%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <filter id={idSoftShadow} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="3.5"
            floodColor="#000000"
            floodOpacity="0.32"
          />
        </filter>

        {/* Strakke ronde portret-clip zodat de schouders en onderkant altijd messcherp binnen de ring vallen */}
        <clipPath id={idCircleClip}>
          <circle cx="150" cy="150" r="127.5" />
        </clipPath>

        {/* Master torso-clip: voorkomt dat revers, hesjes, strepen of badges OOIT buiten de schouders steken */}
        <clipPath id={idTorsoClip}>
          <path d={TORSO_PATH} />
        </clipPath>

        {/* Veiligheidshesje-clip zodat reflectiestrepen strak binnen het hesje blijven */}
        <clipPath id={idVestClip}>
          <path d="M 46 294 L 46 204 L 116 204 L 138 294 Z M 254 294 L 254 204 L 184 204 L 162 294 Z" />
        </clipPath>

        {hasHat && (
          <clipPath id={`${uid}-hat`}>
            {/* Organische boog-clip die strak onder de hoedrand naar buiten afbuigt (voorkomt recht afgesneden dameshaar) */}
            <path
              d={`M 45 400 L 45 170 C 56 126, 82 ${hatClipY! + 4}, 106 ${hatClipY} L 194 ${hatClipY} C 218 ${hatClipY! + 4}, 244 126, 255 170 L 255 400 Z`}
            />
          </clipPath>
        )}
      </defs>

      {/* Achtergrond spotlight */}
      <circle cx="150" cy="150" r="129" fill={`url(#${idSpot})`} />

      {/* ===== VECTORKOP: hoofd, nek & haar (geclipt op de cirkel onderaan zodat lang haar netjes stopt) ===== */}
      <g clipPath={hasHat ? `url(#${uid}-hat)` : undefined}>
        <g transform={HEAD_TRANSFORM}>
          <AvatarHead
            variant={headVariant}
            wrinkleLevel={wrinkleLevel}
            showGlasses={hasGlasses}
            glassesColor={glassesColor}
            idPrefix={uid}
          />
        </g>
      </g>

      {/* ===== LICHAAM / SCHOUDERS / KLEDING (100% binnen ronde ring & torso-clip) ===== */}
      <g clipPath={`url(#${idCircleClip})`}>
        {/* Subtiele schaduw van de kraag op de nekbasis */}
        <path
          d="M 124 205 Q 150 218 176 205 Q 150 213 124 205 Z"
          fill="#000000"
          opacity="0.16"
        />

        {/* Alles binnen het anatomische bovenlichaam wordt strak op TORSO_PATH geclipt */}
        <g clipPath={`url(#${idTorsoClip})`}>
          {/* ==========================================================
              A. STANDAARD KLEDING (op basis van koopkracht)
             ========================================================== */}
          {!isFullUniform && clothingType === "hoodie" && (
            <g>
              {/* Basis hoodie */}
              <path d={TORSO_PATH} fill={`url(#${idHoodie})`} />
              {/* Capuchon-rand langs de halslijn (volgt de nek exact, geen rand over de kin) */}
              <path
                d="M 116 204 Q 150 227 184 204 L 188 214 Q 150 238 112 214 Z"
                fill="#374151"
              />
              <path
                d="M 121 205 Q 150 223 179 205"
                fill="none"
                stroke="#64748B"
                strokeWidth="1.6"
                opacity="0.7"
              />
              {/* Raglan schoudernaden */}
              <path
                d="M 116 212 Q 96 244 86 286"
                fill="none"
                stroke="#1F2937"
                strokeWidth="1.4"
                opacity="0.45"
              />
              <path
                d="M 184 212 Q 204 244 214 286"
                fill="none"
                stroke="#1F2937"
                strokeWidth="1.4"
                opacity="0.45"
              />
              {/* Koordjes met metalen uiteinden (verborgen bij stropdas) */}
              {jobSector !== "politiek" && (
                <g>
                  <circle cx="137" cy="222" r="2" fill="#1F2937" />
                  <circle cx="163" cy="222" r="2" fill="#1F2937" />
                  <path
                    d="M 137 223 Q 136 242 138 258"
                    stroke="#E2E8F0"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M 163 223 Q 164 242 162 258"
                    stroke="#E2E8F0"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <rect x="136.6" y="255" width="2.8" height="5" rx="1" fill="#94A3B8" />
                  <rect x="160.6" y="255" width="2.8" height="5" rx="1" fill="#94A3B8" />
                </g>
              )}
            </g>
          )}

          {!isFullUniform && clothingType === "sweater" && (
            <g>
              {/* Nette navy gebreide trui */}
              <path d={TORSO_PATH} fill={`url(#${idSweater})`} />
              {/* Subtiele schouder-highlight voor diepte */}
              <path
                d="M 76 226 Q 112 214 124 208 M 224 226 Q 188 214 176 208"
                stroke="#3B82F6"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
                opacity="0.22"
              />
              {/* Geribbelde V-boord */}
              <path
                d="M 121 204 L 150 232 L 179 204"
                fill="none"
                stroke="#13234E"
                strokeWidth="5.5"
                strokeLinejoin="round"
              />
              {/* Overhemd V-opening binnen de trui */}
              <path
                d="M 126 205 Q 150 214 174 205 L 150 229 Z"
                fill="#F8FAFC"
              />
              <line x1="150" y1="214" x2="150" y2="228" stroke="#CBD5E1" strokeWidth="1" />
              {/* Gevouwen witte overhemdkraag-punten */}
              <path
                d="M 126 205 L 146 218 L 134 224 L 123 213 Z"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="0.8"
                strokeLinejoin="round"
              />
              <path
                d="M 174 205 L 154 218 L 166 224 L 177 213 Z"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="0.8"
                strokeLinejoin="round"
              />
            </g>
          )}

          {!isFullUniform && clothingType === "suit" && (
            <g>
              {/* Tailored colbert/maatpak basis */}
              <path d={TORSO_PATH} fill={`url(#${idSuit})`} />

              {hasTechLanyard ? (
                /* Moderne tech-ondernemer: strak colbert over antraciet crewneck shirt (geen botsende stropdas) */
                <g>
                  <path
                    d="M 126 205 Q 150 215 174 205 L 150 264 Z"
                    fill="#334155"
                  />
                  <path
                    d="M 126 205 Q 150 217 174 205"
                    fill="none"
                    stroke="#475569"
                    strokeWidth="2.5"
                  />
                </g>
              ) : (
                /* Klassiek wit overhemd / zijden blouse — volgt de nekcurve y=205..214, NOOIT over de nek heen */
                <g>
                  <path
                    d="M 126 205 Q 150 214 174 205 L 150 268 Z"
                    fill="#F8FAFC"
                  />
                  {/* Overhemd knoopsluiting subtiel lijntje */}
                  <line
                    x1="150"
                    y1="215"
                    x2="150"
                    y2="266"
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />

                  {showTieOnSuit ? (
                    <g>
                      {/* Gevouwen overhemdkraag links & rechts (sluit strak aan bij de knoop) */}
                      <path
                        d="M 127 205 L 146 215 L 136 224 L 124 214 Z"
                        fill="#FFFFFF"
                        stroke="#CBD5E1"
                        strokeWidth="0.9"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M 173 205 L 154 215 L 164 224 L 176 214 Z"
                        fill="#FFFFFF"
                        stroke="#CBD5E1"
                        strokeWidth="0.9"
                        strokeLinejoin="round"
                      />
                      {/* Stropdas-blad */}
                      <polygon
                        points="146.5,219 153.5,219 156,262 150,271 144,262"
                        fill={tieFill}
                      />
                      {/* Subtiele zijde-schaduw op de stropdas */}
                      <polygon
                        points="150,219 153.5,219 156,262 150,271"
                        fill={tieDark}
                        opacity="0.35"
                      />
                      {/* Windsor-knoop precies tussen de kraagpunten */}
                      <polygon
                        points="144.5,212.5 155.5,212.5 153.5,221 146.5,221"
                        fill={tieFill}
                        stroke={tieDark}
                        strokeWidth="0.6"
                      />
                      {/* Gouden dasspeld bij politiek/directie */}
                      {jobSector === "politiek" && (
                        <rect
                          x="145"
                          y="239"
                          width="10"
                          height="2.2"
                          rx="1"
                          fill={`url(#${idGold})`}
                        />
                      )}
                    </g>
                  ) : (
                    /* Vrouwelijke zakelijke blouse met subtiele gouden hanger */
                    <g>
                      <path
                        d="M 131 206 Q 150 227 169 206"
                        fill="none"
                        stroke={`url(#${idGold})`}
                        strokeWidth="1.2"
                        opacity="0.9"
                      />
                      <circle cx="150" cy="224" r="3.2" fill={`url(#${idGold})`} />
                    </g>
                  )}
                </g>
              )}

              {/* Strakke getailleerde revers (geclipt binnen TORSO_PATH — steken NOOIT boven de schouders uit!) */}
              <path
                d="M 124 204 L 112 232 L 122 236 L 114 246 L 147 272 L 149 266 L 127 205 Z"
                fill={`url(#${idSuitLapel})`}
                stroke="#334155"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
              <path
                d="M 176 204 L 188 232 L 178 236 L 186 246 L 153 272 L 151 266 L 173 205 Z"
                fill={`url(#${idSuitLapel})`}
                stroke="#334155"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />

              {/* Borstzakje met pochet + gouden reversspeld (alleen als er geen hesje of sjerp overheen valt) */}
              {!hasChestOverlay && (
                <g>
                  <polygon points="184,248 192,240 201,248" fill="#FFFFFF" opacity="0.95" />
                  <line
                    x1="181"
                    y1="248.5"
                    x2="205"
                    y2="248.5"
                    stroke="#334155"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle cx="122" cy="238" r="2.6" fill={`url(#${idGold})`} />
                </g>
              )}

              {/* Knoop van het colbert */}
              <circle cx="150" cy="274" r="2.6" fill="#0B1120" stroke="#475569" strokeWidth="0.9" />
            </g>
          )}

          {/* Politiek stropdas wanneer inkomen NIET 'hoog' (pak) is */}
          {!isFullUniform && jobSector === "politiek" && clothingType !== "suit" && (
            <g>
              <polygon points="146,219 154,219 155.5,260 150,268 144.5,260" fill="#B91C1C" />
              <polygon points="145,214 155,214 153.5,221 146.5,221" fill="#991B1B" />
              <rect x="145.5" y="238" width="9" height="2" rx="1" fill={`url(#${idGold})`} />
            </g>
          )}

          {/* ==========================================================
              B. OVERLAYS OP DE KLEDING (allemaal netjes binnen TORSO_PATH!)
             ========================================================== */}

          {/* 1. VAKMAN: High-vis veiligheidshesje (strak geclipt binnen torso én eigen hesje-vorm) */}
          {hasSafetyVest && (
            <g>
              {/* Oranje linker- en rechterpand van het veiligheidshesje */}
              <path
                d="M 46 294 L 46 204 L 116 204 L 138 294 Z"
                fill="#EA580C"
              />
              <path
                d="M 254 294 L 254 204 L 184 204 L 162 294 Z"
                fill="#EA580C"
              />
              {/* Donkeroranje bies langs de V-opening */}
              <line x1="116" y1="204" x2="138" y2="294" stroke="#9A3412" strokeWidth="2.5" />
              <line x1="184" y1="204" x2="162" y2="294" stroke="#9A3412" strokeWidth="2.5" />

              {/* 3M reflectiestrepen geclipt aan het hesje zelf — steken NOOIT uit */}
              <g clipPath={`url(#${idVestClip})`}>
                <rect x="46" y="246" width="208" height="7" fill="#F8FAFC" opacity="0.92" />
                <rect x="46" y="264" width="208" height="6" fill="#E2E8F0" opacity="0.86" />
                {/* Timmermanspotlood in borstzakje links */}
                <rect x="94" y="226" width="24" height="16" rx="2" fill="#C2410C" />
                <rect
                  x="101"
                  y="217"
                  width="4.5"
                  height="15"
                  rx="1"
                  fill="#FACC15"
                  stroke="#854D0E"
                  strokeWidth="0.6"
                  transform="rotate(-10 103 224)"
                />
              </g>
            </g>
          )}

          {/* 2. STUDENT (hoger onderwijs): Klassieke academische stola met gouden bies */}
          {hasAcademicSash && (
            <g>
              <path d="M 106 205 L 82 288 L 103 288 L 123 207 Z" fill="#1E293B" />
              <path d="M 194 205 L 218 288 L 197 288 L 177 207 Z" fill="#1E293B" />
              <line x1="109" y1="205" x2="86" y2="288" stroke={`url(#${idGold})`} strokeWidth="2.2" />
              <line x1="120" y1="207" x2="100" y2="288" stroke={`url(#${idGold})`} strokeWidth="1.2" opacity="0.8" />
              <line x1="191" y1="205" x2="214" y2="288" stroke={`url(#${idGold})`} strokeWidth="2.2" />
              <line x1="180" y1="207" x2="200" y2="288" stroke={`url(#${idGold})`} strokeWidth="1.2" opacity="0.8" />
            </g>
          )}

          {/* 3. TECH: Bedrijfspas / lanyard (clean gecentreerd met ruimte onderaan) */}
          {hasTechLanyard && !isFullUniform && (
            <g>
              <path
                d="M 129 205 L 150 250 L 171 205"
                stroke="#0284C7"
                strokeWidth="2.6"
                fill="none"
                strokeLinejoin="round"
              />
              <rect x="141" y="248" width="18" height="22" rx="2.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
              <rect x="143.5" y="251" width="13" height="4" rx="1" fill="#0284C7" />
              <circle cx="150" cy="260.5" r="2.6" fill="#94A3B8" />
            </g>
          )}

          {/* ==========================================================
              C. VOLLEDIGE UNIFORMEN (Politie, Horeca, Zorg)
             ========================================================== */}

          {/* 1. HULPDIENSTEN: Authentiek Nederlands Politie Uniform */}
          {jobSector === "hulpdiensten" && (
            <g>
              <path d={TORSO_PATH} fill="#0C1527" />
              {/* Operationele polo-kraag & rits */}
              <path
                d="M 125 205 L 143 222 L 150 216 L 157 222 L 175 205"
                fill="#16233B"
                stroke="#1E293B"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <line x1="150" y1="216" x2="150" y2="238" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" />

              {/* OOV fluoriserend gele chevron-strepen + witte bies */}
              <polygon points="62,272 118,236 128,243 72,280" fill={`url(#${idOovYellow})`} />
              <polygon points="238,272 182,236 172,243 228,280" fill={`url(#${idOovYellow})`} />
              <polygon points="74,280 128,243 132,246 78,284" fill="#FFFFFF" opacity="0.9" />
              <polygon points="226,280 172,243 168,246 222,284" fill="#FFFFFF" opacity="0.9" />

              {/* Schouder-epauletten die de schouderlijn volgen */}
              <rect
                x="76"
                y="218"
                width="26"
                height="9"
                rx="2"
                fill="#070C18"
                stroke="#1E293B"
                strokeWidth="0.9"
                transform="rotate(-14 89 222)"
              />
              <line
                x1="80"
                y1="224"
                x2="98"
                y2="220"
                stroke={`url(#${idPoliceGold})`}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect
                x="198"
                y="218"
                width="26"
                height="9"
                rx="2"
                fill="#070C18"
                stroke="#1E293B"
                strokeWidth="0.9"
                transform="rotate(14 211 222)"
              />
              <line
                x1="202"
                y1="220"
                x2="220"
                y2="224"
                stroke={`url(#${idPoliceGold})`}
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Portofoon op linkerborst */}
              <rect x="108" y="220" width="10" height="15" rx="2" fill="#1F2937" stroke="#475569" strokeWidth="1" />
              <circle cx="113" cy="225" r="2.2" fill="#0F172A" />

              {/* POLITIE borstbadge rechts */}
              <rect x="164" y="228" width="28" height="9" rx="1.8" fill="#070C18" stroke="#334155" strokeWidth="0.9" />
              <text
                x="178"
                y="234.5"
                fontSize="4.8"
                fill="#FFFFFF"
                fontWeight="900"
                textAnchor="middle"
                letterSpacing="0.8"
                fontFamily="system-ui, sans-serif"
              >
                POLITIE
              </text>
            </g>
          )}

          {/* 2. HORECA: Professionele witte koksbuis met rode foulard & dubbele rij knopen */}
          {jobSector === "horeca" && (
            <g>
              <path d={TORSO_PATH} fill="#F8FAFC" />
              {/* Dubbelzijdige overslag met subtiele schaduw */}
              <path d="M 124 205 L 166 205 L 154 294 L 128 294 Z" fill="#F1F5F9" />
              <path d="M 166 205 L 154 294" stroke="#CBD5E1" strokeWidth="1.6" />
              {/* Rode foulard strak rond de hals */}
              <path
                d="M 124 204 Q 150 223 176 204 Q 150 214 124 204 Z"
                fill="#DC2626"
              />
              <path d="M 146 213 L 154 213 L 152 225 L 148 225 Z" fill="#B91C1C" />
              {/* Dubbele rij koksbuis-knopen */}
              <circle cx="137" cy="232" r="3" fill="#1E293B" />
              <circle cx="155" cy="232" r="3" fill="#1E293B" />
              <circle cx="136" cy="250" r="3" fill="#1E293B" />
              <circle cx="154" cy="250" r="3" fill="#1E293B" />
              <circle cx="135" cy="268" r="3" fill="#1E293B" />
              <circle cx="153" cy="268" r="3" fill="#1E293B" />
            </g>
          )}

          {/* 3. ZORG: Medische scrubs met echte V-hals, badge & verchroomde stethoscoop */}
          {jobSector === "zorg" && (
            <g>
              <path d={TORSO_PATH} fill="#0D9488" />
              {/* Echte V-hals uitsnede die de hals toont */}
              <path
                d="M 126 205 Q 150 212 174 205 L 150 229 Z"
                fill={gender === "man" ? "#EABDAC" : "#F5CBB7"}
              />
              {/* Strakke V-hals bies */}
              <path
                d="M 124 205 L 150 231 L 176 205"
                fill="none"
                stroke="#0F766E"
                strokeWidth="4.2"
                strokeLinejoin="round"
              />
              {/* Ziekenhuis-badge op de borst */}
              <rect x="176" y="234" width="18" height="23" rx="2.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
              <rect x="180" y="237" width="10" height="3" fill="#0D9488" rx="0.5" />
              <path
                d="M 185 245 L 185 251 M 182 248 L 188 248"
                stroke="#DC2626"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              {/* Stethoscoop netjes om de hals */}
              <path
                d="M 125 204 C 115 234, 126 256, 146 256"
                stroke={`url(#${idStethoTube})`}
                strokeWidth="3.6"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M 175 204 C 185 234, 174 256, 154 256"
                stroke={`url(#${idStethoTube})`}
                strokeWidth="3.6"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="150" cy="256" r="6.8" fill={`url(#${idStethoChrome})`} stroke="#334155" strokeWidth="1.2" />
              <circle cx="150" cy="256" r="4.2" fill="#E2E8F0" />
            </g>
          )}
        </g>
      </g>

      {/* Gestippelde portret-sierring (boven de kleding-clip zodat de cirkel altijd messcherp doorloopt) */}
      {!compact && (
        <circle
          cx="150"
          cy="150"
          r="128"
          fill="none"
          stroke="#dfb25a"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
      )}

      {/* ===== HOOFDDEKSELS ===== */}
      <g transform={HAT_TRANSFORM}>
        {jobSector === "vakman" && (
          <g transform="translate(0, 7)" filter={`url(#${idSoftShadow})`}>
            {/* Stevige bouwhelm-koepel die strak over het voorhoofd en de slapen valt */}
            <path
              d="M 94 107 C 93 57, 207 57, 206 107 Z"
              fill={`url(#${idHardHat})`}
              stroke="#B45309"
              strokeWidth="1.5"
            />
            {/* Midden verstevigingskam */}
            <rect
              x="144.5"
              y="55"
              width="11"
              height="40"
              rx="3.5"
              fill="#D97706"
              stroke="#B45309"
              strokeWidth="0.9"
            />
            <line
              x1="150"
              y1="58"
              x2="150"
              y2="92"
              stroke="#FEF3C7"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* 3M reflectiestrip */}
            <path
              d="M 106 93 Q 150 99 194 93"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              opacity="0.95"
            />
            {/* Helmrand & beschermklep net boven de wenkbrauwen */}
            <path
              d="M 88 107 Q 150 119 212 107 L 207 101 Q 150 110 93 101 Z"
              fill="#D97706"
              stroke="#92400E"
              strokeWidth="1.1"
            />
            {/* Subtiele schaduw onder de klep op het voorhoofd */}
            <path
              d="M 96 111 Q 150 120 204 111"
              stroke="#000000"
              strokeOpacity="0.18"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        )}

        {jobSector === "hulpdiensten" && (
          <g filter={`url(#${idSoftShadow})`}>
            <path
              d="M 98 96 C 92 68, 112 48, 150 46 C 188 48, 208 68, 202 96 C 180 100, 120 100, 98 96 Z"
              fill={`url(#${idPoliceCrown})`}
              stroke="#0B1324"
              strokeWidth="1.5"
            />
            <path d="M 114 62 Q 150 56 186 62" stroke="#253D68" strokeWidth="1.2" fill="none" opacity="0.85" />
            <line x1="150" y1="48" x2="150" y2="68" stroke="#0B1324" strokeWidth="1" opacity="0.5" />
            <path
              d="M 101 94 C 114 96, 186 96, 199 94 L 200 106 C 186 111, 114 111, 100 106 Z"
              fill="#080C14"
              stroke="#04060A"
              strokeWidth="1.2"
            />
            <path d="M 105 101 Q 150 107 195 101" stroke={`url(#${idPoliceGold})`} strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M 105 101 Q 150 107 195 101" stroke="#FFF2A8" strokeWidth="1.2" strokeDasharray="4 3" fill="none" strokeLinecap="round" opacity="0.9" />
            <path d="M 107 102 Q 150 108 193 102" stroke="#78350F" strokeWidth="1" strokeDasharray="2 4" fill="none" opacity="0.75" />
            <circle cx="105" cy="101" r="4.2" fill={`url(#${idPoliceGold})`} stroke="#78350F" strokeWidth="0.8" />
            <circle cx="105" cy="101" r="1.8" fill="#FEF08A" />
            <circle cx="195" cy="101" r="4.2" fill={`url(#${idPoliceGold})`} stroke="#78350F" strokeWidth="0.8" />
            <circle cx="195" cy="101" r="1.8" fill="#FEF08A" />
            <path
              d="M 100 105 Q 150 113 200 105 C 199 120, 178 127, 150 127 C 122 127, 101 120, 100 105 Z"
              fill={`url(#${idPoliceVisor})`}
              stroke="#000000"
              strokeWidth="1.2"
            />
            <path d="M 103 107 Q 150 114 197 107" stroke="#1E293B" strokeWidth="1" fill="none" opacity="0.8" />
            <path d="M 115 113 Q 150 121 185 113" stroke="#FFFFFF" strokeWidth="2.2" fill="none" opacity="0.75" strokeLinecap="round" />
            <path d="M 124 118 Q 150 124 176 118" stroke="#94A3B8" strokeWidth="1.2" fill="none" opacity="0.4" strokeLinecap="round" />
            <g transform="translate(150, 76)">
              <circle cx="0" cy="0" r="13" fill="#EAB308" opacity="0.25" />
              <path d="M -9 2 C -9 9, 0 13, 0 13 C 0 13, 9 9, 9 2 L 9 -4 L -9 -4 Z" fill={`url(#${idPoliceGold})`} stroke="#78350F" strokeWidth="0.8" />
              <path d="M -11 -2 Q -13 5 -9 10" stroke="#DFB25A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <path d="M 11 -2 Q 13 5 9 10" stroke="#DFB25A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <circle cx="-11" cy="0" r="1.2" fill="#FEF08A" />
              <circle cx="11" cy="0" r="1.2" fill="#FEF08A" />
              <path d="M 0 -13 C -3 -7, -4 -3, 0 1 C 4 -3, 3 -7, 0 -13 Z" fill="#FEF08A" stroke="#B45309" strokeWidth="0.8" />
              <path d="M 0 -10 C -1.5 -6, -2 -3, 0 0 C 2 -3, 1.5 -6, 0 -10 Z" fill="#F59E0B" />
              <circle cx="0" cy="5" r="2" fill="#78350F" />
            </g>
          </g>
        )}

        {jobSector === "horeca" && (
          <g transform="translate(0, 4)" filter={`url(#${idSoftShadow})`}>
            <path d="M 106 96 C 94 60, 110 34, 150 34 C 190 34, 206 60, 194 96 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <path d="M 124 42 Q 120 70 124 96" stroke="#E2E8F0" strokeWidth="1.8" fill="none" />
            <path d="M 137 36 Q 135 68 137 96" stroke="#CBD5E1" strokeWidth="1.5" fill="none" />
            <path d="M 150 34 Q 150 68 150 96" stroke="#94A3B8" strokeWidth="1.5" fill="none" />
            <path d="M 163 36 Q 165 68 163 96" stroke="#CBD5E1" strokeWidth="1.5" fill="none" />
            <path d="M 176 42 Q 180 70 176 96" stroke="#E2E8F0" strokeWidth="1.8" fill="none" />
            <rect x="104" y="94" width="92" height="11" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
            <line x1="106" y1="99" x2="194" y2="99" stroke="#E2E8F0" strokeWidth="1" />
          </g>
        )}

        {isHigherStudent && (
          <g transform="translate(0, 5)" filter={`url(#${idSoftShadow})`}>
            <path d="M 98 107 C 98 69, 202 69, 202 107 Q 150 112 98 107 Z" fill="#1E293B" />
            <polygon points="150,52 214,68 150,84 86,68" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
            <circle cx="150" cy="68" r="3.5" fill={`url(#${idGold})`} />
            <path d="M 150 68 Q 190 72 197 96" stroke={`url(#${idGold})`} strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <rect x="194" y="96" width="6" height="12" rx="1" fill={`url(#${idGold})`} />
          </g>
        )}

        {jobSector === "gepensioneerd" && (
          <g transform="translate(0, 7)" filter={`url(#${idSoftShadow})`}>
            {/* Klassieke tweed flat cap met lage, strakke pasvorm over voorhoofd en slapen */}
            <path
              d="M 102 106 Q 150 119 198 106 L 194 100 Q 150 109 106 100 Z"
              fill="#44403C"
              stroke="#292524"
              strokeWidth="1.1"
            />
            {/* Lichtere glansrand langs de klep */}
            <path
              d="M 111 108 Q 150 116 189 108"
              stroke="#A8A29E"
              strokeWidth="1"
              fill="none"
              opacity="0.45"
              strokeLinecap="round"
            />
            {/* Zachte platte tweed-kroon die breed genoeg over het haar valt */}
            <path
              d="M 90 105 C 90 68, 210 68, 210 105 Q 150 112 90 105 Z"
              fill="#78716C"
              stroke="#57534E"
              strokeWidth="1.5"
            />
            {/* Subtiele tweed-naden en bovenknoop */}
            <path d="M 150 73 L 150 108" stroke="#57534E" strokeWidth="1.2" opacity="0.7" strokeDasharray="3 2" />
            <path d="M 106 98 Q 150 105 194 98" stroke="#57534E" strokeWidth="1.2" opacity="0.65" fill="none" />
            <circle cx="150" cy="73" r="3" fill="#44403C" />
          </g>
        )}
      </g>

      {jobSector === "tech" && (
        <g transform={HEADPHONE_TRANSFORM}>
          <g filter={`url(#${idSoftShadow})`}>
            <path d="M 106 135 C 100 58, 200 58, 194 135" stroke="#1E293B" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M 120 74 C 130 68, 170 68, 180 74" stroke="#475569" strokeWidth="2" fill="none" strokeLinecap="round" />
            <rect x="94" y="122" width="16" height="30" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
            <circle cx="102" cy="137" r="4.5" fill="none" stroke="#06B6D4" strokeWidth="1.8" />
            <rect x="190" y="122" width="16" height="30" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
            <circle cx="198" cy="137" r="4.5" fill="none" stroke="#06B6D4" strokeWidth="1.8" />
            <path d="M 102 144 Q 106 162 124 164" stroke="#475569" strokeWidth="2" fill="none" strokeLinecap="round" />
            <circle cx="125" cy="164" r="3" fill="#06B6D4" />
          </g>
        </g>
      )}
    </svg>
  );

  if (compact) {
    return (
      <div className={`w-full h-full flex items-center justify-center ${className}`}>
        {avatarSvg}
      </div>
    );
  }

  if (passport) {
    return (
      <div
        className={`relative w-full aspect-square flex items-center justify-center p-2 bg-gradient-to-b from-[#2a170b] to-[#160b06] select-none ${className}`}
      >
        {avatarSvg}
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      {/* Outer game card container */}
      <div className="w-full relative rounded-2xl p-5 overflow-hidden bg-gradient-to-b from-[#2a170b]/95 to-[#160b06] border-2 border-[#dfb25a]/40 shadow-2xl backdrop-blur-md">
        {/* Glow achtergrond */}
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-[#dfb25a]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-[#a16e38]/25 rounded-full blur-3xl pointer-events-none" />

        {/* Bovenste HUD balk */}
        <div className="relative z-10 flex justify-between items-center mb-3 pb-2 border-b border-white/10">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[11px] font-bold tracking-wider text-[#f0c975] uppercase">
              Persona Preview
            </span>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-white/90 font-mono font-medium">
            {gender === "man"
              ? "Mannelijk"
              : gender === "vrouw"
              ? "Vrouwelijk"
              : "Geslacht n.t.b."}{" "}
            • {ageGroup ? `${ageGroup} jr` : "Leeftijd n.t.b."}
          </span>
        </div>

        {/* Het centrale SVG Avatar Canvas */}
        <div className="relative z-10 w-full flex flex-col items-center py-1">
          <div className="relative w-60 h-60 sm:w-68 sm:h-68">{avatarSvg}</div>

          {/* Badges onder de avatar zodat ze nooit over het gezicht of hoofddeksel heen vallen */}
          {(jobSector || incomeLevel) && (
            <div className="flex flex-wrap justify-center gap-2 mt-2">
              {jobSector && (
                <div className="bg-black/70 backdrop-blur-md border border-[#dfb25a]/60 text-[#f0c975] px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm">
                  <Sparkles className="w-3 h-3 text-[#f0c975]" />
                  <span className="capitalize">
                    {jobSector === "student" || jobSector === "scholier"
                      ? "Scholier / Student"
                      : jobSector}
                  </span>
                </div>
              )}

              {incomeLevel && (
                <div className="bg-black/70 backdrop-blur-md border border-white/20 text-white px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 shadow-sm">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {incomeLevel === "budget"
                      ? "Budget / Prijsbewust"
                      : incomeLevel === "modaal"
                      ? "Modaal / Kwaliteit"
                      : "Vermogend / Premium"}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Onderste Game Stats HUD */}
        {showHud && (
          <div className="relative z-10 mt-3 pt-3 border-t border-white/10 space-y-2.5 text-xs text-white/80">
            {/* Karakter naam & samenvatting */}
            <div className="text-center pb-1">
              <h4 className="text-base font-extrabold text-white tracking-wide">
                {persona.name ||
                  (gender
                    ? gender === "man"
                      ? "Klant Robert"
                      : "Klant Sophie"
                    : "Nieuwe Klantpersona")}
              </h4>
              <p className="text-[11px] text-[#f0c975] font-medium">
                {ageGroup ? `${ageGroup} jaar` : "Leeftijd n.t.b."} •{" "}
                {incomeLevel === "hoog"
                  ? "Hoge Koopkracht / Premium"
                  : incomeLevel === "modaal"
                  ? "Modale Koopkracht"
                  : incomeLevel === "budget"
                  ? "Budget / Prijsbewust"
                  : "Koopkracht n.t.b."}
              </p>
            </div>

            {/* RPG Stat Meters */}
            <div className="space-y-1.5 bg-black/40 p-2.5 rounded-xl border border-white/5">
              {/* Koopkracht Balk */}
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-white/70 flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-emerald-400" /> Koopkracht
                </span>
                <div className="flex gap-1">
                  {[1, 2, 3].map((star) => (
                    <span
                      key={star}
                      className={`w-4 h-1.5 rounded-full ${
                        star <= purchasingPower ? "bg-emerald-400" : "bg-white/20"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Urgentie / Beslissnelheid */}
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-white/70 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-400" /> Koopmotief
                </span>
                <span className="font-semibold text-amber-300">
                  {urgencyLabel}
                </span>
              </div>

              {/* Primaire Kanaal */}
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-white/70 flex items-center gap-1">
                  <Target className="w-3 h-3 text-cyan-400" /> Hangout
                </span>
                <span className="font-semibold text-cyan-300 capitalize">
                  {persona.platforms && persona.platforms.length > 0
                    ? persona.platforms[0]
                    : "Nog niet gekozen"}
                </span>
              </div>
            </div>

            {/* Dynamische context quote als die is ingevuld */}
            {persona.customContext && (
              <div className="p-2.5 rounded-lg bg-[#dfb25a]/10 border border-[#dfb25a]/25 text-[11px] italic text-[#f7d57f] leading-snug">
                &ldquo;{persona.customContext}&rdquo;
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
