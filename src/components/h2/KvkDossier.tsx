"use client";

import React, { useState } from "react";
import { H2Data } from "./types";
import { checkLinks } from "@/config/links";
import {
  FileCheck,
  CheckCircle2,
  Printer,
  Copy,
  Download,
  ExternalLink,
  Calendar,
  MapPin,
  Scale,
  Percent,
  FileText,
  Crown,
} from "lucide-react";

interface KvkDossierProps {
  data: H2Data;
  onUpdateChecklist: (key: keyof H2Data["checklist"], val: boolean) => void;
}

function formatLegalForm(legalForm: H2Data["legalForm"]): string {
  if (legalForm === "eenmanszaak") return "Eenmanszaak";
  if (legalForm === "vof") return "VOF (Vennootschap onder firma)";
  if (legalForm === "bv") return "Besloten Vennootschap (BV)";
  return "Nog nader te bepalen";
}

function formatKorChoice(korChoice: H2Data["korChoice"]): string {
  if (korChoice === "ja") return "Ja — Deelnemen aan KOR (btw-vrijgesteld)";
  if (korChoice === "nee") return "Nee — Reguliere btw (21% aangifte)";
  return "Nog nader te bepalen met boekhouder";
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function KvkDossier({ data, onUpdateChecklist }: KvkDossierProps) {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const {
    winningName,
    legalForm,
    korChoice,
    businessAddress,
    postalCity,
    activitiesDescription,
    checklist,
  } = data;

  const legalFormLabel = formatLegalForm(legalForm);
  const korLabel = formatKorChoice(korChoice);
  const fullAddress =
    businessAddress || postalCity
      ? [businessAddress, postalCity].filter(Boolean).join(", ")
      : "Nog niet ingevuld";
  const activitiesText =
    activitiesDescription?.trim() ||
    "Nog niet ingevuld (vul dit in bij stap 4: Adres & Activiteiten).";

  const handleCopyDossier = () => {
    const textToCopy = `=== KVK INSCHRIJF-SPIEKBRIEFJE (VIN'S SURVIVAL GIDS) ===
Bedrijfsnaam: ${winningName || "[Nog niet gekozen]"}
Rechtsvorm: ${legalFormLabel}
Btw & KOR: ${korLabel}
Vestigingsadres: ${fullAddress}

Activiteitenomschrijving (SBI-code):
${activitiesText}

Checklist:
- Geldig paspoort of ID-kaart klaar: ${checklist.idProofReady ? "Ja" : "Nee"}
- KvK Afspraak gepland: ${checklist.appointmentBooked ? "Ja" : "Nog doen"}
- Pinpas mee (eenmalig EUR 80 inschrijfkosten)
======================================================`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  // Genereert een scherpe, lichte JPEG (1080px breed) die direct via WhatsApp op je telefoon te zetten is
  const handleDownloadJpeg = () => {
    const width = 1080;
    const pad = 64;
    const contentWidth = width - pad * 2;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Meet eerst de benodigde hoogte voor de activiteitenomschrijving
    ctx.font = "400 26px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    const actLines = wrapCanvasText(ctx, activitiesText, contentWidth - 56);
    const actLineHeight = 38;
    const actBoxHeight = Math.max(150, 76 + actLines.length * actLineHeight + 24);

    const height = Math.max(1400, 920 + actBoxHeight);
    canvas.width = width;
    canvas.height = height;

    // Witte achtergrond (hoog contrast & prettig leesbaar op telefoon)
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);

    // Gouden accentbalk bovenaan
    ctx.fillStyle = "#C9922E";
    ctx.fillRect(0, 0, width, 14);

    // Header
    let y = 78;
    ctx.fillStyle = "#8C5A1E";
    ctx.font = "700 20px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("KVK INSCHRIJF-SPIEKBRIEFJE", pad, y);

    const dateStr = new Date().toLocaleDateString("nl-NL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    ctx.fillStyle = "#6B7280";
    ctx.font = "500 20px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    const dateWidth = ctx.measureText(dateStr).width;
    ctx.fillText(dateStr, width - pad - dateWidth, y);

    y += 56;
    ctx.fillStyle = "#1A0F08";
    ctx.font = "800 46px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    const titleLines = wrapCanvasText(
      ctx,
      winningName || "Mijn Nieuwe Onderneming",
      contentWidth
    );
    for (const line of titleLines) {
      ctx.fillText(line, pad, y);
      y += 54;
    }

    // Scheidingslijn
    y += 8;
    ctx.strokeStyle = "#E5E7EB";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(width - pad, y);
    ctx.stroke();
    y += 36;

    // 2 kolommen: Rechtsvorm & KOR
    const colGap = 24;
    const colW = (contentWidth - colGap) / 2;
    const infoBoxH = 140;

    // Box 1: Rechtsvorm
    drawRoundedRect(ctx, pad, y, colW, infoBoxH, 16);
    ctx.fillStyle = "#F9FAFB";
    ctx.fill();
    ctx.strokeStyle = "#D1D5DB";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#6B7280";
    ctx.font = "700 18px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("GEKOZEN RECHTSVORM", pad + 26, y + 40);
    ctx.fillStyle = "#111827";
    ctx.font = "700 26px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    const legalLines = wrapCanvasText(ctx, legalFormLabel, colW - 52);
    legalLines.slice(0, 2).forEach((l, i) => {
      ctx.fillText(l, pad + 26, y + 82 + i * 32);
    });

    // Box 2: Btw & KOR
    const col2X = pad + colW + colGap;
    drawRoundedRect(ctx, col2X, y, colW, infoBoxH, 16);
    ctx.fillStyle = "#F9FAFB";
    ctx.fill();
    ctx.strokeStyle = "#D1D5DB";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#6B7280";
    ctx.font = "700 18px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("BTW & KOR-STATUS", col2X + 26, y + 40);
    ctx.fillStyle = "#111827";
    ctx.font = "700 24px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    const korLines = wrapCanvasText(ctx, korLabel, colW - 52);
    korLines.slice(0, 2).forEach((l, i) => {
      ctx.fillText(l, col2X + 26, y + 82 + i * 32);
    });

    y += infoBoxH + 24;

    // Box 3: Vestigingsadres
    const addrBoxH = 122;
    drawRoundedRect(ctx, pad, y, contentWidth, addrBoxH, 16);
    ctx.fillStyle = "#F9FAFB";
    ctx.fill();
    ctx.strokeStyle = "#D1D5DB";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#6B7280";
    ctx.font = "700 18px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("VESTIGINGSADRES", pad + 26, y + 40);
    ctx.fillStyle = "#111827";
    ctx.font = "700 26px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    const addrLines = wrapCanvasText(ctx, fullAddress, contentWidth - 52);
    addrLines.slice(0, 2).forEach((l, i) => {
      ctx.fillText(l, pad + 26, y + 82 + i * 32);
    });

    y += addrBoxH + 24;

    // Box 4: Activiteitenomschrijving
    drawRoundedRect(ctx, pad, y, contentWidth, actBoxHeight, 16);
    ctx.fillStyle = "#F9FAFB";
    ctx.fill();
    ctx.strokeStyle = "#D1D5DB";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#6B7280";
    ctx.font = "700 18px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("ACTIVITEITENOMSCHRIJVING (VOOR SBI-CODE)", pad + 26, y + 42);
    ctx.fillStyle = "#1F2937";
    ctx.font = "400 26px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    actLines.forEach((line, idx) => {
      ctx.fillText(line, pad + 26, y + 88 + idx * actLineHeight);
    });

    y += actBoxHeight + 32;

    // Box 5: Meenemen naar je KvK-afspraak
    const checkBoxH = 220;
    drawRoundedRect(ctx, pad, y, contentWidth, checkBoxH, 16);
    ctx.fillStyle = "#FFFBEB";
    ctx.fill();
    ctx.strokeStyle = "#E5C17B";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#8C5A1E";
    ctx.font = "800 20px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("MEENEMEN NAAR JE KVK-AFSPRAAK", pad + 26, y + 44);

    const checkItems = [
      `${checklist.idProofReady ? "[✓]" : "[  ]"}  Geldig paspoort of ID-kaart (rijbewijs wordt niet altijd geaccepteerd)`,
      `${checklist.appointmentBooked ? "[✓]" : "[  ]"}  Bevestiging van je KvK-afspraak`,
      `[  ]  Pinpas voor eenmalige inschrijfkosten (+/- EUR 80)`,
    ];

    ctx.fillStyle = "#1A0F08";
    ctx.font = "500 24px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    checkItems.forEach((item, idx) => {
      ctx.fillText(item, pad + 26, y + 96 + idx * 44);
    });

    // Footer
    ctx.fillStyle = "#9CA3AF";
    ctx.font = "600 19px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("Vin's Survival Gids  •  vinssurvivalgids.nl", pad, height - 42);

    const safeSlug = (winningName || "mijn-bedrijf")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `kvk-spiekbriefje-${safeSlug || "dossier"}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <>
      {/* ====================================================================
          1. SCHERMWEERGAVE (verborgen tijdens printen via print:hidden)
         ==================================================================== */}
      <div className="space-y-8 print:hidden">
        {/* Introductie Header */}
        <div className="bg-[var(--section-bg)] p-6 sm:p-7 rounded-2xl border border-black/10 dark:border-white/10 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-brand-accent uppercase tracking-wider mb-1.5">
            <FileCheck className="w-4 h-4 text-brand-accent" /> Hoofdstuk 2 • Stap 5
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[var(--text)] tracking-tight">
            Het KvK Inschrijf-Spiekbriefje &amp; Checklist
          </h2>
          <p className="text-sm opacity-80 mt-1 max-w-2xl leading-relaxed">
            Alles wat je in Hoofdstuk 2 hebt ingevuld komt hier samen op één overzichtelijk spiekbriefje.
            Print de inktbesparende 1-pagina A4 versie uit, of download hem als JPEG om via WhatsApp direct op je telefoon mee te nemen!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Kolom 1: De Officiële KvK Checklist */}
          <div className="lg:col-span-1 bg-[var(--section-bg)] p-6 rounded-2xl border border-black/10 dark:border-white/10 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                <Calendar className="w-4 h-4 text-brand-accent" />
                <span>Stappenplan voor je afspraak</span>
              </div>

              <div className="space-y-2.5">
                {/* 1. ID bewijs */}
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={checklist.idProofReady}
                    onChange={(e) => onUpdateChecklist("idProofReady", e.target.checked)}
                    className="mt-0.5 rounded text-brand-accent"
                  />
                  <div className="flex-1">
                    <div className="font-bold">Geldig paspoort of ID-kaart klaarliggen</div>
                    <div className="text-[10px] opacity-70 mt-0.5">
                      Let op: een rijbewijs wordt bij inschrijving NIET altijd geaccepteerd!
                    </div>
                  </div>
                </label>

                {/* 2. Bedrijfsnaam */}
                <div
                  className={`p-3 rounded-xl text-xs flex items-center justify-between border ${
                    winningName
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-medium"
                      : "bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 opacity-75"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        winningName ? "text-emerald-600 dark:text-emerald-400" : "opacity-40"
                      }`}
                    />
                    <div>
                      <span className="font-bold">Bedrijfsnaam gekozen</span>
                      {winningName && (
                        <div className="text-[11px] text-brand-accent font-black">
                          {winningName}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 3. Rechtsvorm */}
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold">Rechtsvorm:</span>{" "}
                    <span className="uppercase font-mono">{legalForm}</span>
                  </div>
                </div>

                {/* 4. KOR Besluit */}
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold">KOR Besluit:</span>{" "}
                    <span className="capitalize">
                      {korChoice === "ja"
                        ? "Wel KOR"
                        : korChoice === "nee"
                        ? "Geen KOR"
                        : "Nog uitzoeken"}
                    </span>
                  </div>
                </div>

                {/* 5. KvK Afspraak */}
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={checklist.appointmentBooked}
                    onChange={(e) => onUpdateChecklist("appointmentBooked", e.target.checked)}
                    className="mt-0.5 rounded text-brand-accent"
                  />
                  <div className="flex-1">
                    <div className="font-bold">Afspraak geboekt bij KvK kantoor</div>
                    <div className="text-[10px] opacity-70 mt-0.5">
                      Plan minimaal 1 à 2 weken van tevoren in verband met drukte.
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <a
              href={checkLinks.kvkAfspraak}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-brand text-[var(--on-primary)] font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition"
            >
              <span>Plan afspraak op KvK.nl</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Kolom 2 & 3: Het Officiële Spiekbriefje Document (scherm-preview) */}
          <div className="lg:col-span-2 flex flex-col justify-between">
            <div className="bg-[var(--section-bg)] border-2 border-brand-soft rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden font-sans space-y-6">
              {/* Document Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-5 border-b border-black/10 dark:border-white/10 gap-3">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-brand-accent font-bold uppercase">
                    ● Officieel Inschrijf-Dossier
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text)] flex items-center gap-2 mt-0.5">
                    <span>{winningName || "Nog geen winnende naam gekozen"}</span>
                    {winningName && <Crown className="w-5 h-5 text-brand-accent" />}
                  </h3>
                </div>

                <div className="text-left sm:text-right text-xs opacity-70 font-mono">
                  <div>Vin&apos;s Survival Gids</div>
                  <div className="text-[10px]">Klaar voor Handelsregister</div>
                </div>
              </div>

              {/* Raster met de kerngegevens */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/10 space-y-1">
                  <span className="text-[10px] uppercase font-bold opacity-60 flex items-center gap-1">
                    <Scale className="w-3 h-3 text-brand-accent" /> Gekozen Rechtsvorm
                  </span>
                  <div className="text-sm font-extrabold text-[var(--text)]">
                    {legalFormLabel}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/10 space-y-1">
                  <span className="text-[10px] uppercase font-bold opacity-60 flex items-center gap-1">
                    <Percent className="w-3 h-3 text-brand-accent" /> Btw &amp; KOR-Status
                  </span>
                  <div className="text-sm font-extrabold text-[var(--text)]">
                    {korLabel}
                  </div>
                </div>

                <div className="sm:col-span-2 p-3.5 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/10 space-y-1">
                  <span className="text-[10px] uppercase font-bold opacity-60 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-brand-accent" /> Vestigingsadres
                  </span>
                  <div className="text-sm font-bold text-[var(--text)]">{fullAddress}</div>
                </div>

                <div className="sm:col-span-2 p-4 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/10 space-y-1.5">
                  <span className="text-[10px] uppercase font-bold opacity-60 flex items-center gap-1">
                    <FileText className="w-3 h-3 text-brand-accent" /> Activiteitenomschrijving (voor SBI-code)
                  </span>
                  <p className="text-xs leading-relaxed text-[var(--text)] opacity-90 whitespace-pre-line">
                    {activitiesText}
                  </p>
                </div>
              </div>

              {/* Footer advies van Vincent */}
              <div className="pt-3 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] opacity-80">
                <span className="italic">
                  💡 Neem je paspoort/ID-kaart mee en betaal de eenmalige €80 inschrijfkosten per pin.
                </span>
                <span className="font-bold text-brand-accent shrink-0">Veel succes! 🚀</span>
              </div>
            </div>

            {/* Download (JPEG), Print (1x A4) & Copy knoppenbalk */}
            <div className="flex flex-wrap gap-3 pt-4">
              <button
                type="button"
                onClick={handleDownloadJpeg}
                className="flex-1 min-w-[190px] py-2.5 px-4 rounded-xl bg-gradient-brand text-[var(--on-primary)] font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {downloaded
                    ? "JPEG gedownload! ✓"
                    : "Download JPEG (WhatsApp / telefoon)"}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="py-2.5 px-4 rounded-xl bg-[var(--section-bg)] border border-black/15 dark:border-white/15 hover:border-[var(--brand-primary-start)] font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                title="Inktbesparende 1-pagina A4 printversie (zwart-wit)"
              >
                <Printer className="w-4 h-4 text-brand-accent" />
                <span>Print (1x A4 inktzuinig)</span>
              </button>

              <button
                type="button"
                onClick={handleCopyDossier}
                className="py-2.5 px-4 rounded-xl bg-[var(--section-bg)] border border-black/15 dark:border-white/15 hover:border-[var(--brand-primary-start)] font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Copy className="w-4 h-4 text-brand-accent" />
                <span>{copied ? "Gekopieerd! ✓" : "Kopieer tekst"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          2. INKTZUINIGE 1-PAGINA A4 PRINTVERSIE (alleen zichtbaar bij printen)
         ==================================================================== */}
      <div className="hidden print:block bg-white text-black font-sans text-[11pt] leading-snug max-w-none">
        {/* Strakke kop met dunne lijn (geen donkere vlakken, minimale toner) */}
        <div className="flex justify-between items-end pb-3 mb-5 border-b-2 border-black">
          <div>
            <div className="text-[8.5pt] uppercase tracking-widest font-bold text-gray-600">
              KvK Inschrijf-Spiekbriefje
            </div>
            <h1 className="text-[20pt] font-black leading-tight text-black mt-0.5">
              {winningName || "Nog geen bedrijfsnaam gekozen"}
            </h1>
          </div>
          <div className="text-right text-[8.5pt] text-gray-600">
            <div className="font-bold text-black">Vin&apos;s Survival Gids</div>
            <div>{new Date().toLocaleDateString("nl-NL")}</div>
          </div>
        </div>

        {/* Kerngegevens in compact 2-koloms kader */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="border border-gray-400 rounded-md p-3">
            <div className="text-[8pt] uppercase font-bold text-gray-600">Gekozen Rechtsvorm</div>
            <div className="text-[11pt] font-bold text-black mt-0.5">{legalFormLabel}</div>
          </div>
          <div className="border border-gray-400 rounded-md p-3">
            <div className="text-[8pt] uppercase font-bold text-gray-600">Btw &amp; KOR-Keuze</div>
            <div className="text-[11pt] font-bold text-black mt-0.5">{korLabel}</div>
          </div>
          <div className="col-span-2 border border-gray-400 rounded-md p-3">
            <div className="text-[8pt] uppercase font-bold text-gray-600">Vestigingsadres</div>
            <div className="text-[11pt] font-bold text-black mt-0.5">{fullAddress}</div>
          </div>
        </div>

        {/* Activiteitenomschrijving */}
        <div className="border border-gray-400 rounded-md p-3.5 mb-4">
          <div className="text-[8pt] uppercase font-bold text-gray-600 mb-1">
            Activiteitenomschrijving (voor SBI-code bij KvK)
          </div>
          <p className="text-[10.5pt] text-black whitespace-pre-line leading-relaxed">
            {activitiesText}
          </p>
        </div>

        {/* Praktische meeneem-checklist */}
        <div className="border border-gray-400 rounded-md p-3.5 mb-4">
          <div className="text-[8.5pt] uppercase font-bold text-black mb-2">
            Checklist voor bij de KvK-balie
          </div>
          <ul className="space-y-1.5 text-[10pt]">
            <li>
              <span className="font-mono font-bold mr-2">
                {checklist.idProofReady ? "[X]" : "[ ]"}
              </span>
              Geldig paspoort of ID-kaart meenemen{" "}
              <span className="text-gray-600">
                (rijbewijs wordt niet altijd geaccepteerd)
              </span>
            </li>
            <li>
              <span className="font-mono font-bold mr-2">
                {checklist.appointmentBooked ? "[X]" : "[ ]"}
              </span>
              Afspraakbevestiging van KvK.nl bij de hand
            </li>
            <li>
              <span className="font-mono font-bold mr-2">[ ]</span>
              Pinpas mee voor de eenmalige inschrijfkosten (+/- €80)
            </li>
            <li>
              <span className="font-mono font-bold mr-2">[ ]</span>
              Indien van toepassing: huurcontract of toestemming verhuurder/gemeente
            </li>
          </ul>
        </div>

        {/* Invulvak voor tijdens de afspraak */}
        <div className="border border-dashed border-gray-400 rounded-md p-3.5 mb-4">
          <div className="text-[8pt] uppercase font-bold text-gray-600 mb-2">
            Notities tijdens afspraak (direct opschrijven)
          </div>
          <div className="grid grid-cols-2 gap-4 text-[10pt]">
            <div className="border-b border-gray-300 pb-2">KvK-nummer:</div>
            <div className="border-b border-gray-300 pb-2">SBI-code(s):</div>
            <div className="border-b border-gray-300 pb-2">Datum inschrijving:</div>
            <div className="border-b border-gray-300 pb-2">Btw-id (later per post):</div>
          </div>
        </div>

        {/* Subtiele voettekst */}
        <div className="text-[8pt] text-gray-500 flex justify-between pt-2 border-t border-gray-300">
          <span>Vin&apos;s Survival Gids • Hoofdstuk 2: De Basis</span>
          <span>vinssurvivalgids.nl</span>
        </div>
      </div>
    </>
  );
}
