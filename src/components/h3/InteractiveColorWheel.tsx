"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { ColorHarmony } from "./types";
import { hexToHsl, hslToHex, hslToRgb } from "@/lib/color/colorUtils";
import { Link2, Unlink2 } from "lucide-react";

interface InteractiveColorWheelProps {
  primary: string;
  accent: string;
  harmony: ColorHarmony;
  harmonyCandidates: string[];
  linkHarmony: boolean;
  onToggleLinkHarmony: () => void;
  onChangePrimary: (hex: string) => void;
  onChangeAccent: (hex: string) => void;
  activeHandle: "primary" | "accent";
  onChangeActiveHandle: (handle: "primary" | "accent") => void;
}

const WHEEL_SIZE = 236;
const WHEEL_CENTER = WHEEL_SIZE / 2;
const WHEEL_RADIUS = WHEEL_SIZE / 2 - 6;

function hslToPoint(h: number, s: number): { x: number; y: number } {
  const rad = ((h - 90) * Math.PI) / 180;
  const r = (Math.max(0, Math.min(100, s)) / 100) * WHEEL_RADIUS;
  return {
    x: WHEEL_CENTER + r * Math.cos(rad),
    y: WHEEL_CENTER + r * Math.sin(rad),
  };
}

export function InteractiveColorWheel({
  primary,
  accent,
  harmony,
  harmonyCandidates,
  linkHarmony,
  onToggleLinkHarmony,
  onChangePrimary,
  onChangeAccent,
  activeHandle,
  onChangeActiveHandle,
}: InteractiveColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wheelBoxRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState<"primary" | "accent" | null>(null);

  const primaryHsl = hexToHsl(primary);
  const accentHsl = hexToHsl(accent);
  const activeHsl = activeHandle === "primary" ? primaryHsl : accentHsl;
  const activeHex = activeHandle === "primary" ? primary : accent;

  // Render een wiskundig exact 360° HSL kleurenwiel op Retina-resolutie
  const displayLightness = Math.max(24, Math.min(74, activeHsl.l));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pxSize = Math.round(WHEEL_SIZE * dpr);
    if (canvas.width !== pxSize || canvas.height !== pxSize) {
      canvas.width = pxSize;
      canvas.height = pxSize;
    }

    const img = ctx.createImageData(pxSize, pxSize);
    const data = img.data;
    const cx = pxSize / 2;
    const cy = pxSize / 2;
    const R = WHEEL_RADIUS * dpr;

    for (let y = 0; y < pxSize; y++) {
      const dy = y - cy;
      for (let x = 0; x < pxSize; x++) {
        const dx = x - cx;
        const dist = Math.hypot(dx, dy);
        if (dist > R + 1.2) continue;

        let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        if (angle < 0) angle += 360;
        const sat = Math.min(100, (dist / R) * 100);
        const { r, g, b } = hslToRgb({ h: angle, s: sat, l: displayLightness });

        const alpha =
          dist > R - 1.2
            ? Math.max(0, Math.min(255, Math.round(((R + 1.2 - dist) / 2.4) * 255)))
            : 255;

        const idx = (y * pxSize + x) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = alpha;
      }
    }

    ctx.putImageData(img, 0, 0);
  }, [displayLightness]);

  const updateFromClientCoords = useCallback(
    (clientX: number, clientY: number, target: "primary" | "accent") => {
      const box = wheelBoxRef.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      const scaleX = WHEEL_SIZE / rect.width;
      const scaleY = WHEEL_SIZE / rect.height;
      const x = (clientX - rect.left) * scaleX;
      const y = (clientY - rect.top) * scaleY;

      const dx = x - WHEEL_CENTER;
      const dy = y - WHEEL_CENTER;
      const dist = Math.min(WHEEL_RADIUS, Math.hypot(dx, dy));

      let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      if (angle < 0) angle += 360;

      const h = Math.round(angle) % 360;
      const s = Math.round((dist / WHEEL_RADIUS) * 100);

      if (target === "primary") {
        // Behoud een gezonde leesbare lichtheid wanneer iemand vanuit bijna zwart/wit sleept
        const baseL = primaryHsl.l < 12 || primaryHsl.l > 90 ? 45 : primaryHsl.l;
        onChangePrimary(hslToHex({ h, s, l: baseL }));
      } else {
        const baseL = accentHsl.l < 12 || accentHsl.l > 90 ? 52 : accentHsl.l;
        onChangeAccent(hslToHex({ h, s, l: baseL }));
      }
    },
    [primaryHsl.l, accentHsl.l, onChangePrimary, onChangeAccent]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = wheelBoxRef.current;
    if (!box) return;

    const rect = box.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * WHEEL_SIZE;
    const y = ((e.clientY - rect.top) / rect.height) * WHEEL_SIZE;

    const pPt = hslToPoint(primaryHsl.h, primaryHsl.s);
    const aPt = hslToPoint(accentHsl.h, accentHsl.s);
    const distP = Math.hypot(x - pPt.x, y - pPt.y);
    const distA = Math.hypot(x - aPt.x, y - aPt.y);

    // Check of de gebruiker direct op één van de harmonie-kandidaat stipjes klikt
    if (distP > 18 && distA > 18) {
      for (const hex of harmonyCandidates) {
        const cHsl = hexToHsl(hex);
        const cPt = hslToPoint(cHsl.h, cHsl.s);
        if (Math.hypot(x - cPt.x, y - cPt.y) <= 11) {
          onChangeActiveHandle("accent");
          onChangeAccent(hex);
          return;
        }
      }
    }

    // Pak het dichtstbijzijnde bolletje als je er direct op klikt, anders het actieve kanaal
    let target: "primary" | "accent" = activeHandle;
    if (distP <= 18 && distP <= distA) {
      target = "primary";
    } else if (distA <= 18 && distA < distP) {
      target = "accent";
    }

    onChangeActiveHandle(target);
    setDragging(target);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientCoords(e.clientX, e.clientY, target);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientCoords(e.clientX, e.clientY, dragging);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(null);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const primaryPt = hslToPoint(primaryHsl.h, primaryHsl.s);
  const accentPt = hslToPoint(accentHsl.h, accentHsl.s);

  const candidatePoints = harmonyCandidates.map((hex) => {
    const hsl = hexToHsl(hex);
    return { hex, pt: hslToPoint(hsl.h, hsl.s) };
  });

  const handleSliderLightness = (newL: number) => {
    if (activeHandle === "primary") {
      onChangePrimary(hslToHex({ h: primaryHsl.h, s: primaryHsl.s, l: newL }));
    } else {
      onChangeAccent(hslToHex({ h: accentHsl.h, s: accentHsl.s, l: newL }));
    }
  };

  const handleSliderSaturation = (newS: number) => {
    if (activeHandle === "primary") {
      onChangePrimary(hslToHex({ h: primaryHsl.h, s: newS, l: primaryHsl.l }));
    } else {
      onChangeAccent(hslToHex({ h: accentHsl.h, s: newS, l: accentHsl.l }));
    }
  };

  const lightnessTrack = `linear-gradient(to right, ${hslToHex({
    h: activeHsl.h,
    s: activeHsl.s,
    l: 8,
  })}, ${hslToHex({ h: activeHsl.h, s: activeHsl.s, l: 50 })}, ${hslToHex({
    h: activeHsl.h,
    s: activeHsl.s,
    l: 92,
  })})`;

  const saturationTrack = `linear-gradient(to right, ${hslToHex({
    h: activeHsl.h,
    s: 0,
    l: activeHsl.l,
  })}, ${hslToHex({ h: activeHsl.h, s: 100, l: activeHsl.l })})`;

  return (
    <div className="space-y-4">
      {/* Kanaal-kiezer & Harmonie-koppeling */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl p-1 bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10">
          <button
            type="button"
            onClick={() => onChangeActiveHandle("primary")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeHandle === "primary"
                ? "bg-[var(--surface)] text-[var(--text)] shadow-sm ring-1 ring-black/10 dark:ring-white/15"
                : "text-[var(--text)] opacity-70 hover:opacity-100"
            }`}
          >
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
              style={{ backgroundColor: primary }}
            />
            <span>1. Hoofdkleur</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeActiveHandle("accent")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeHandle === "accent"
                ? "bg-[var(--surface)] text-[var(--text)] shadow-sm ring-1 ring-black/10 dark:ring-white/15"
                : "text-[var(--text)] opacity-70 hover:opacity-100"
            }`}
          >
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
              style={{ backgroundColor: accent }}
            />
            <span>2. Steunkleur</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleLinkHarmony}
          title={
            linkHarmony
              ? "Steunkleur draait automatisch mee volgens de gekozen harmonie"
              : "Hoofd- en steunkleur bewegen volledig los van elkaar"
          }
          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
            linkHarmony
              ? "bg-brand-soft border-brand-soft text-brand-accent"
              : "bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-[var(--text)] opacity-80 hover:opacity-100"
          }`}
        >
          {linkHarmony ? <Link2 className="w-3.5 h-3.5" /> : <Unlink2 className="w-3.5 h-3.5" />}
          <span>{linkHarmony ? "Harmonie gekoppeld" : "Vrij slepen"}</span>
        </button>
      </div>

      {/* Interactief 360° Canvas Kleurenwiel + Geometrische Overlay */}
      <div className="flex flex-col items-center">
        <div
          ref={wheelBoxRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="slider"
          aria-label="Interactief 360 graden kleurenwiel"
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={activeHsl.h}
          aria-valuetext={`${activeHandle === "primary" ? "Hoofdkleur" : "Steunkleur"} ${activeHex}`}
          tabIndex={0}
          className="relative select-none touch-none cursor-crosshair rounded-full shadow-lg ring-4 ring-black/10 dark:ring-white/15"
          style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full rounded-full block"
            style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}
          />

          {/* Geometrische harmonielijnen + interactieve bolletjes */}
          <svg
            viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
            className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
          >
            {/* Subtiel middelpunt-kruisje */}
            <circle
              cx={WHEEL_CENTER}
              cy={WHEEL_CENTER}
              r={3}
              fill="rgba(255,255,255,0.85)"
              stroke="rgba(0,0,0,0.45)"
              strokeWidth={1}
            />

            {/* Geometrische lijnen van middelpunt naar Hoofdkleur en harmonie-punten */}
            <line
              x1={WHEEL_CENTER}
              y1={WHEEL_CENTER}
              x2={primaryPt.x}
              y2={primaryPt.y}
              stroke="rgba(255,255,255,0.8)"
              strokeWidth={1.75}
              strokeDasharray="3 2"
            />

            {candidatePoints.map((c, idx) => (
              <g key={`${c.hex}-${idx}`}>
                <line
                  x1={WHEEL_CENTER}
                  y1={WHEEL_CENTER}
                  x2={c.pt.x}
                  y2={c.pt.y}
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth={1.25}
                  strokeDasharray="2 3"
                />
                <circle
                  cx={c.pt.x}
                  cy={c.pt.y}
                  r={6}
                  fill={c.hex}
                  stroke="#ffffff"
                  strokeWidth={2}
                  opacity={0.9}
                />
              </g>
            ))}

            {/* Verbindingslijn tussen Hoofdkleur en actieve Steunkleur */}
            <line
              x1={primaryPt.x}
              y1={primaryPt.y}
              x2={accentPt.x}
              y2={accentPt.y}
              stroke="rgba(0,0,0,0.35)"
              strokeWidth={1.5}
            />

            {/* Bolletje 2: Steunkleur */}
            <g>
              <circle
                cx={accentPt.x}
                cy={accentPt.y}
                r={activeHandle === "accent" ? 13 : 10.5}
                fill={accent}
                stroke="#ffffff"
                strokeWidth={3}
                style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.45))" }}
              />
              <circle
                cx={accentPt.x}
                cy={accentPt.y}
                r={activeHandle === "accent" ? 14.5 : 12}
                fill="none"
                stroke="#111111"
                strokeWidth={1.2}
                opacity={0.7}
              />
              <text
                x={accentPt.x}
                y={accentPt.y + 3.5}
                textAnchor="middle"
                fontSize="9"
                fontWeight="900"
                fill={accentHsl.l > 55 ? "#111111" : "#FFFFFF"}
              >
                2
              </text>
            </g>

            {/* Bolletje 1: Hoofdkleur (altijd op de voorgrond) */}
            <g>
              <circle
                cx={primaryPt.x}
                cy={primaryPt.y}
                r={activeHandle === "primary" ? 15 : 12.5}
                fill={primary}
                stroke="#ffffff"
                strokeWidth={3.5}
                style={{ filter: "drop-shadow(0 2px 5px rgba(0,0,0,0.55))" }}
              />
              <circle
                cx={primaryPt.x}
                cy={primaryPt.y}
                r={activeHandle === "primary" ? 16.5 : 14}
                fill="none"
                stroke="#111111"
                strokeWidth={1.4}
                opacity={0.75}
              />
              <text
                x={primaryPt.x}
                y={primaryPt.y + 3.5}
                textAnchor="middle"
                fontSize="10"
                fontWeight="900"
                fill={primaryHsl.l > 55 ? "#111111" : "#FFFFFF"}
              >
                1
              </text>
            </g>
          </svg>
        </div>

        <p className="text-[11px] opacity-70 mt-2.5 text-center">
          Sleep bolletje <strong>1</strong> (hoofdkleur) of <strong>2</strong> (steunkleur) vrij over het wiel — harmonie: <span className="capitalize font-bold">{harmony}</span>
        </p>
      </div>

      {/* Helderheid & Verzadiging Sliders voor nauwkeurige controle */}
      <div className="space-y-3 pt-2 border-t border-black/10 dark:border-white/10">
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[11px] font-bold">
            <span className="text-[var(--text)] opacity-85">
              Helderheid ({activeHandle === "primary" ? "Hoofdkleur" : "Steunkleur"})
            </span>
            <span className="font-mono opacity-70">{activeHsl.l}%</span>
          </div>
          <input
            type="range"
            min={8}
            max={92}
            value={activeHsl.l}
            onChange={(e) => handleSliderLightness(Number(e.target.value))}
            aria-label="Helderheid aanpassen"
            className="color-range-slider w-full h-3 rounded-full appearance-none cursor-pointer border border-black/15 dark:border-white/20"
            style={{ background: lightnessTrack }}
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center text-[11px] font-bold">
            <span className="text-[var(--text)] opacity-85">
              Verzadiging ({activeHandle === "primary" ? "Hoofdkleur" : "Steunkleur"})
            </span>
            <span className="font-mono opacity-70">{activeHsl.s}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={activeHsl.s}
            onChange={(e) => handleSliderSaturation(Number(e.target.value))}
            aria-label="Verzadiging aanpassen"
            className="color-range-slider w-full h-3 rounded-full appearance-none cursor-pointer border border-black/15 dark:border-white/20"
            style={{ background: saturationTrack }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono opacity-65">
          <span>
            H {activeHsl.h}° • S {activeHsl.s}% • L {activeHsl.l}%
          </span>
          <span className="font-bold uppercase">{activeHex}</span>
        </div>
      </div>
    </div>
  );
}
