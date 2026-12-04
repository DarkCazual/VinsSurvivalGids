"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";
import { fetchAndHydrateProgress, saveProgressToServer } from "@/lib/progressClient";
import { Lock, Sparkles, CheckCircle2 } from "lucide-react";

interface DashboardClientProps {
  userId: string;
  userEmail: string;
}

export function DashboardClient({ userId, userEmail }: DashboardClientProps) {
  const [h1Status, setH1Status] = useState<"not_started" | "in_progress" | "completed">("not_started");
  const [h2Status, setH2Status] = useState<"not_started" | "in_progress" | "completed">("not_started");
  const [h3Status, setH3Status] = useState<"not_started" | "in_progress" | "completed">("not_started");
  const [h5Status, setH5Status] = useState<"not_started" | "in_progress" | "completed">("not_started");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isCustomStyleActive, setIsCustomStyleActive] = useState(false);
  const [hasCustomPalette, setHasCustomPalette] = useState(false);
  const [brandMeta, setBrandMeta] = useState<{ companyName?: string; font?: string; primary?: string; accent?: string }>({});

  // Laad voortgang per gebruiker (eerst snel uit localStorage, daarna live sync vanuit Plesk DB)
  useEffect(() => {
    if (!userId) return;

    const readLocalState = () => {
      try {
        localStorage.setItem("vsg_active_user_id", userId);
        window.dispatchEvent(new Event("vsg_brand_style_changed"));
        localStorage.removeItem("vsg_h1_data");
        localStorage.removeItem("vsg_h2_data");
        localStorage.removeItem("vsg_brand_name");
        localStorage.removeItem("vsg_h1_data_gast-gebruiker");
        localStorage.removeItem("vsg_h2_data_gast-gebruiker");
        localStorage.removeItem("vsg_brand_name_gast-gebruiker");
      } catch { }

      try {
        const h1Raw = localStorage.getItem(`vsg_h1_data_${userId}`);
        if (h1Raw) {
          const h1 = JSON.parse(h1Raw);
          const hasAanbod = Boolean(h1.idee?.aanbod?.trim() && h1.idee?.doelgroepKort?.trim());
          const hasPersona = Boolean(h1.persona?.name?.trim() && h1.persona?.gender && h1.persona?.ageGroup);
          const hasMissie = Boolean(h1.missie?.doelgroep?.trim() && h1.missie?.resultaat?.trim());

          if (h1.isCompleted || (hasAanbod && hasPersona && hasMissie)) {
            setH1Status("completed");
          } else if (hasAanbod || hasPersona || hasMissie) {
            setH1Status("in_progress");
          } else {
            setH1Status("not_started");
          }
        } else {
          setH1Status("not_started");
        }

        const h2Raw = localStorage.getItem(`vsg_h2_data_${userId}`);
        if (h2Raw) {
          const h2 = JSON.parse(h2Raw);
          const hasName = Boolean(h2.winningName?.trim());
          const hasChecklist = Boolean(h2.checklist?.idProofReady || h2.checklist?.appointmentBooked);

          if (hasName && hasChecklist) {
            setH2Status("completed");
          } else if (hasName || hasChecklist || h2.names?.some((n: { name?: string }) => Boolean(n.name?.trim()))) {
            setH2Status("in_progress");
          } else {
            setH2Status("not_started");
          }
        } else {
          setH2Status("not_started");
        }

        const h3Raw = localStorage.getItem(`vsg_h3_data_${userId}`);
        if (h3Raw) {
          const h3 = JSON.parse(h3Raw);
          const hasLijst = Boolean(h3.lijst?.welTags?.length >= 1 && h3.lijst?.nietTags?.length >= 1);
          const hasColors = Boolean(h3.colors?.isConfirmed);

          if (h3.isCompleted || h3.isRevealed) {
            setH3Status("completed");
          } else if (hasLijst || hasColors || h3.logo?.selectedLogoType) {
            setH3Status("in_progress");
          } else {
            setH3Status("not_started");
          }

          if (h3.colors?.isConfirmed) {
            setHasCustomPalette(true);
            setBrandMeta({
              companyName: h3.companyName,
              font: h3.typography?.headingFont,
              primary: h3.colors?.primary,
              accent: h3.colors?.accent,
            });
          }
        } else {
          setH3Status("not_started");
        }

        const h5Raw = localStorage.getItem(`vsg_h5_data_${userId}`);
        if (h5Raw) {
          const h5 = JSON.parse(h5Raw);
          const pageList = Array.isArray(h5.pages) ? h5.pages : [];
          const readyCount = pageList.filter((p: { status?: string }) => p.status === "klaar").length;
          if (h5.isCompleted || (pageList.length >= 3 && readyCount >= 3)) {
            setH5Status("completed");
          } else if (pageList.length > 0 || Boolean(h5.domainName?.trim())) {
            setH5Status("in_progress");
          } else {
            setH5Status("not_started");
          }
        } else {
          setH5Status("not_started");
        }

        const pref = localStorage.getItem(`vsg_custom_style_active_${userId}`);
        setIsCustomStyleActive(pref === "true");
      } catch (e) {
        console.error("Fout bij laden van voortgang:", e);
      }
    };

    readLocalState();
    void fetchAndHydrateProgress(userId).then((synced) => {
      if (synced) readLocalState();
    });
  }, [userId]);

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    try {
      // Verwijder actieve gebruiker en legacy localStorage keys zodat de standaard huisstijl direct terugkomt
      localStorage.removeItem("vsg_active_user_id");
      localStorage.removeItem("vsg_h1_data");
      localStorage.removeItem("vsg_h2_data");
      localStorage.removeItem("vsg_brand_name");
      localStorage.removeItem("vsg_h1_data_gast-gebruiker");
      localStorage.removeItem("vsg_h2_data_gast-gebruiker");
      localStorage.removeItem("vsg_brand_name_gast-gebruiker");
      window.dispatchEvent(new Event("vsg_brand_style_changed"));

      await fetch("/api/auth/logout", { method: "POST" });
    } catch (e) {
      console.error("Fout bij uitloggen:", e);
    } finally {
      window.location.href = "/login";
    }
  };

  const toggleCustomStyle = () => {
    const next = !isCustomStyleActive;
    setIsCustomStyleActive(next);
    try {
      localStorage.setItem(`vsg_custom_style_active_${userId}`, String(next));
      window.dispatchEvent(new Event("vsg_brand_style_changed"));
    } catch { }
    void saveProgressToServer({ customStyleActive: next });
  };

  const isH2Unlocked = h1Status === "completed";

  return (
    <div className="min-h-screen bg-[var(--surface)] p-6 transition-colors duration-500">
      <header className="max-w-4xl mx-auto flex flex-wrap justify-between items-center py-6 mb-8 border-b border-gray-200 dark:border-white/10 gap-4">
        <BrandLogo title="Dashboard" userId={userId} />
        <div className="flex items-center gap-3">
          {hasCustomPalette && (
            <button
              type="button"
              onClick={toggleCustomStyle}
              title="Wissel tussen de standaard stijl van het boek en jouw eigen huisstijl"
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs ${isCustomStyleActive
                  ? "bg-gradient-brand text-[var(--on-primary)] border-transparent font-black shadow-sm"
                  : "bg-black/5 dark:bg-white/10 border-black/15 dark:border-white/15 opacity-90 hover:opacity-100"
                }`}
            >
              <span>{isCustomStyleActive ? "👁️ Mijn stijl actief" : "👁️ Bekijk in mijn stijl"}</span>
            </button>
          )}

          <ThemeToggle />
          <span className="text-sm font-medium opacity-80 hidden sm:inline">
            {userEmail}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isLoggingOut}
            className="text-sm font-medium text-red-600 dark:text-red-400 hover:opacity-70 transition-opacity"
          >
            {isLoggingOut ? "Bezig met uitloggen..." : "Uitloggen"}
          </button>
        </div>
      </header>

      {/* Actieve huisstijl alert banner */}
      {hasCustomPalette && isCustomStyleActive && (
        <div className="max-w-4xl mx-auto mb-6 p-4 rounded-2xl border border-brand-soft flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-sm bg-[var(--section-bg)]">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-brand-accent shrink-0" />
            <div className="text-xs">
              <span className="font-extrabold text-[var(--text)] block">
                {brandMeta.companyName ? `${brandMeta.companyName} is live!` : "Jouw huisstijl is actief op het dashboard!"}
              </span>
              <span className="opacity-80">
                Weergegeven in jouw merkkleuren ({brandMeta.primary} &amp; {brandMeta.accent}) en typografie ({brandMeta.font || "Montserrat"}).
              </span>
            </div>
          </div>
          <Link
            href="/huisstijl"
            className="text-xs font-extrabold uppercase tracking-wider px-3.5 py-2 rounded-xl border border-brand-soft bg-brand-soft text-brand-accent hover:brightness-95 shrink-0 transition-all"
          >
            Bekijk Brand Guide →
          </Link>
        </div>
      )}

      <main className="max-w-4xl mx-auto space-y-8">

        {/* Voortgangsoverzicht */}
        <div className="grid gap-6 md:grid-cols-2">

          {/* Hoofdstuk 1 */}
          <div className="bg-[var(--section-bg)] p-6 rounded-2xl shadow-sm border border-black/10 dark:border-white/10 relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-extrabold text-brand-accent uppercase tracking-wider">
                  Hoofdstuk 1 • Het Denkwerk
                </span>
                {h1Status === "completed" ? (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/30 flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> Voltooid
                  </span>
                ) : h1Status === "in_progress" ? (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold border border-amber-500/30 shrink-0">
                    In uitvoering ⏳
                  </span>
                ) : (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-300 font-bold border border-blue-500/30 shrink-0">
                    Nog niet gestart
                  </span>
                )}
              </div>
              <h2 className="font-black text-xl mb-1.5 text-[var(--text)]">Je idee, Persona &amp; Belofte</h2>
              <p className="text-sm opacity-80 mb-6 leading-relaxed">
                Maak je idee concreet, ontwerp je ideale klantpaspoort in de Persona Studio en formuleer je belofte.
              </p>
            </div>

            <Link
              href="/h1"
              className="inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-black/15 dark:border-white/15 px-4 py-2.5 rounded-xl font-bold text-xs hover:border-[var(--brand-primary-start)] hover:text-brand-accent transition-all shadow-sm"
            >
              {h1Status === "completed"
                ? "Open Hoofdstuk 1 (Bewerken) →"
                : h1Status === "in_progress"
                  ? "Verder met Hoofdstuk 1 →"
                  : "Start Hoofdstuk 1 (Het Denkwerk) →"}
            </Link>
          </div>

          {/* Hoofdstuk 2 */}
          {isH2Unlocked ? (
            <div className="bg-[var(--section-bg)] p-6 rounded-2xl shadow-md border-2 border-brand-soft relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-extrabold text-brand-accent uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--brand-primary-start)] animate-pulse" />
                    Hoofdstuk 2 • De Basis
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-soft text-brand-accent font-extrabold border border-brand-soft shrink-0">
                    {h2Status === "completed" ? "Voltooid ✓" : h2Status === "in_progress" ? "In uitvoering ⏳" : "Klaar om te starten 🚀"}
                  </span>
                </div>
                <h2 className="font-black text-xl mb-1.5 text-[var(--text)]">De Naamtester &amp; KvK Gids</h2>
                <p className="text-sm opacity-80 mb-6 leading-relaxed">
                  Test je bedrijfsnaam in de 3-namen battle, ontdek je rechtsvorm, doorloop de KOR-wijzer en print je KvK-spiekbriefje.
                </p>
              </div>

              <Link
                href="/h2"
                className="inline-flex items-center justify-center gap-2 bg-gradient-brand text-[var(--on-primary)] px-4 py-2.5 rounded-xl font-black text-xs shadow-md hover:brightness-105 transition-all uppercase tracking-wider"
              >
                {h2Status === "completed" ? "Open Hoofdstuk 2 (KvK Dossier) →" : "Start Hoofdstuk 2 (Naam & KvK) →"}
              </Link>
            </div>
          ) : (
            <div className="bg-[var(--section-bg)] opacity-80 p-6 rounded-2xl shadow-sm border border-black/10 dark:border-white/10 relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold opacity-70 uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" /> Hoofdstuk 2 • De Basis
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-black/10 dark:bg-white/10 opacity-80 font-bold border border-black/10 dark:border-white/10 shrink-0">
                    Vergrendeld 🔒
                  </span>
                </div>
                <h2 className="font-bold text-xl mb-1.5 text-[var(--text)]">De Naamtester &amp; KvK Gids</h2>
                <p className="text-sm opacity-75 mb-6 leading-relaxed">
                  Rond eerst Hoofdstuk 1 (je idee, persona en belofte) af om dit hoofdstuk en je KvK-voorbereiding te ontgrendelen.
                </p>
              </div>

              <Link
                href="/h1"
                className="inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-black/15 dark:border-white/15 px-4 py-2.5 rounded-xl font-semibold text-xs hover:border-[var(--brand-primary-start)] hover:text-brand-accent transition-all"
              >
                Rond eerst Hoofdstuk 1 af om te ontgrendelen →
              </Link>
            </div>
          )}

          {/* Hoofdstuk 3 */}
          {isH2Unlocked ? (
            <div className="bg-[var(--section-bg)] p-6 rounded-2xl shadow-md border-2 border-brand-soft relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-extrabold text-brand-accent uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--brand-primary-start)] animate-pulse" />
                    Hoofdstuk 3 • Visuele Identiteit
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-soft text-brand-accent font-extrabold border border-brand-soft shrink-0">
                    {h3Status === "completed" ? "Voltooid ✓" : h3Status === "in_progress" ? "In uitvoering ⏳" : "Klaar om te starten 🚀"}
                  </span>
                </div>
                <h2 className="font-black text-xl mb-1.5 text-[var(--text)]">Logo, Huisstijl &amp; Schrijfstijl</h2>
                <p className="text-sm opacity-80 mb-6 leading-relaxed">
                  Stel je logo-eisen vast, kies kleuren en typografie, leg je tone of voice voor AI vast en bekijk je huisstijldocument.
                </p>
              </div>

              <Link
                href="/h3"
                className="inline-flex items-center justify-center gap-2 bg-gradient-brand text-[var(--on-primary)] px-4 py-2.5 rounded-xl font-black text-xs shadow-md hover:brightness-105 transition-all uppercase tracking-wider"
              >
                {h3Status === "completed" ? "Open Hoofdstuk 3 (Huisstijl) →" : "Start Hoofdstuk 3 (Logo & Stijl) →"}
              </Link>
            </div>
          ) : (
            <div className="bg-[var(--section-bg)] opacity-80 p-6 rounded-2xl shadow-sm border border-black/10 dark:border-white/10 relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold opacity-70 uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" /> Hoofdstuk 3 • Visuele Identiteit
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-black/10 dark:bg-white/10 opacity-80 font-bold border border-black/10 dark:border-white/10 shrink-0">
                    Vergrendeld 🔒
                  </span>
                </div>
                <h2 className="font-bold text-xl mb-1.5 text-[var(--text)]">Jouw LIJST, Logo &amp; Huisstijl</h2>
                <p className="text-sm opacity-75 mb-6 leading-relaxed">
                  Rond eerst Hoofdstuk 1 af om je visuele identiteit, logo-generator en kleurenpalet te ontgrendelen.
                </p>
              </div>

              <Link
                href="/h1"
                className="inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-black/15 dark:border-white/15 px-4 py-2.5 rounded-xl font-semibold text-xs hover:border-[var(--brand-primary-start)] hover:text-brand-accent transition-all"
              >
                Rond eerst Hoofdstuk 1 af om te ontgrendelen →
              </Link>
            </div>
          )}

          {/* Hoofdstuk 5: Website & Sitemap */}
          {isH2Unlocked ? (
            <div className="bg-[var(--section-bg)] p-6 rounded-2xl shadow-md border-2 border-brand-soft relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-extrabold text-brand-accent uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--brand-primary-start)] animate-pulse" />
                    Hoofdstuk 5 • Website Ondersteuning
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-soft text-brand-accent font-extrabold border border-brand-soft shrink-0">
                    {h5Status === "completed" ? "Voltooid ✓" : h5Status === "in_progress" ? "In uitvoering ⏳" : "Klaar om te starten 🚀"}
                  </span>
                </div>
                <h2 className="font-black text-xl mb-1.5 text-[var(--text)]">De Website Sitemap Maker</h2>
                <p className="text-sm opacity-80 mb-6 leading-relaxed">
                  Zet al je hoofdpagina&apos;s, subpagina&apos;s, doelen en knoppen overzichtelijk in een visuele boomstructuur en exporteer je paginaplan.
                </p>
              </div>

              <Link
                href="/h5"
                className="inline-flex items-center justify-center gap-2 bg-gradient-brand text-[var(--on-primary)] px-4 py-2.5 rounded-xl font-black text-xs shadow-md hover:brightness-105 transition-all uppercase tracking-wider"
              >
                {h5Status === "completed" ? "Open Hoofdstuk 5 (Sitemap) →" : "Start Hoofdstuk 5 (Sitemap Maker) →"}
              </Link>
            </div>
          ) : (
            <div className="bg-[var(--section-bg)] opacity-80 p-6 rounded-2xl shadow-sm border border-black/10 dark:border-white/10 relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold opacity-70 uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" /> Hoofdstuk 5 • Website Ondersteuning
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-black/10 dark:bg-white/10 opacity-80 font-bold border border-black/10 dark:border-white/10 shrink-0">
                    Vergrendeld 🔒
                  </span>
                </div>
                <h2 className="font-bold text-xl mb-1.5 text-[var(--text)]">De Website Sitemap Maker</h2>
                <p className="text-sm opacity-75 mb-6 leading-relaxed">
                  Rond eerst Hoofdstuk 1 af om je website-structuur, pagina&apos;s en subpagina&apos;s overzichtelijk uit te werken.
                </p>
              </div>

              <Link
                href="/h1"
                className="inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-black/15 dark:border-white/15 px-4 py-2.5 rounded-xl font-semibold text-xs hover:border-[var(--brand-primary-start)] hover:text-brand-accent transition-all"
              >
                Rond eerst Hoofdstuk 1 af om te ontgrendelen →
              </Link>
            </div>
          )}

        </div>

      </main>
    </div>
  );
}
