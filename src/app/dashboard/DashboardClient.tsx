"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";
import { fetchAndHydrateProgress, saveProgressToServer } from "@/lib/progressClient";
import { Lock, Sparkles, CheckCircle2, Clock, ArrowRight } from "lucide-react";

type ChapterStatus = "not_started" | "in_progress" | "completed";

interface DashboardClientProps {
  userId: string;
  userEmail: string;
}

interface ChapterCardProps {
  eyebrow: string;
  title: string;
  description: string;
  lockedDescription: string;
  href: string;
  status: ChapterStatus;
  unlocked: boolean;
  startLabel: string;
  continueLabel: string;
  completedLabel: string;
}

function ChapterCard({
  eyebrow,
  title,
  description,
  lockedDescription,
  href,
  status,
  unlocked,
  startLabel,
  continueLabel,
  completedLabel,
}: ChapterCardProps) {
  if (!unlocked) {
    return (
      <div className="bg-[var(--section-bg)] opacity-75 p-6 rounded-2xl shadow-sm border border-black/10 dark:border-white/10 relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold opacity-70 uppercase tracking-wider flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{eyebrow}</span>
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-black/10 dark:bg-white/10 opacity-80 font-bold border border-black/10 dark:border-white/10 flex items-center gap-1 shrink-0">
              <Lock className="w-3 h-3" />
              <span>Vergrendeld</span>
            </span>
          </div>
          <h2 className="font-bold text-xl mb-1.5 text-[var(--text)]">{title}</h2>
          <p className="text-sm opacity-75 mb-6 leading-relaxed">{lockedDescription}</p>
        </div>

        <Link
          href="/h1"
          className="inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-black/15 dark:border-white/15 px-4 py-2.5 rounded-xl font-semibold text-xs hover:border-[var(--brand-primary-start)] hover:text-brand-accent transition-all"
        >
          <span>Rond eerst Hoofdstuk 1 af om te ontgrendelen</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  const isCompleted = status === "completed";
  const isInProgress = status === "in_progress";

  return (
    <div
      className={`bg-[var(--section-bg)] p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between transition-all ${
        isCompleted
          ? "border border-emerald-500/35 shadow-sm"
          : "border-2 border-brand-soft shadow-md"
      }`}
    >
      {/* Subtiele groene bovenlijn bij afgeronde hoofdstukken */}
      {isCompleted && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-emerald-500/60"
        />
      )}

      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className={`text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 ${
              isCompleted
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-brand-accent"
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <span className="w-2 h-2 rounded-full bg-[var(--brand-primary-start)] animate-pulse shrink-0" />
            )}
            <span>{eyebrow}</span>
          </span>

          {isCompleted ? (
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/30 flex items-center gap-1 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Voltooid</span>
            </span>
          ) : isInProgress ? (
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold border border-amber-500/30 flex items-center gap-1 shrink-0">
              <Clock className="w-3 h-3" />
              <span>In uitvoering</span>
            </span>
          ) : (
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-soft text-brand-accent font-extrabold border border-brand-soft shrink-0">
              Klaar om te starten
            </span>
          )}
        </div>

        <h2 className="font-black text-xl mb-1.5 text-[var(--text)]">{title}</h2>
        <p className={`text-sm mb-6 leading-relaxed ${isCompleted ? "opacity-70" : "opacity-85"}`}>
          {description}
        </p>
      </div>

      {isCompleted ? (
        <Link
          href={href}
          className="inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-black/15 dark:border-white/15 px-4 py-2.5 rounded-xl font-bold text-xs text-[var(--text)] opacity-85 hover:opacity-100 hover:border-emerald-500/50 transition-all"
        >
          <span>{completedLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      ) : (
        <Link
          href={href}
          className="inline-flex items-center justify-center gap-2 bg-gradient-brand text-[var(--on-primary)] px-4 py-2.5 rounded-xl font-black text-xs shadow-md hover:brightness-105 transition-all uppercase tracking-wider"
        >
          <span>{isInProgress ? continueLabel : startLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}

export function DashboardClient({ userId, userEmail }: DashboardClientProps) {
  const [h1Status, setH1Status] = useState<ChapterStatus>("not_started");
  const [h2Status, setH2Status] = useState<ChapterStatus>("not_started");
  const [h3Status, setH3Status] = useState<ChapterStatus>("not_started");
  const [h5Status, setH5Status] = useState<ChapterStatus>("not_started");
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

          if (h2.isCompleted || (hasName && hasChecklist)) {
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
          } else if (hasLijst || hasColors || h3.logo?.selectedLogoType || h3.logo?.uploadedLogoUrl) {
            setH3Status("in_progress");
          } else {
            setH3Status("not_started");
          }

          if (h3.colors?.isConfirmed || h3.logo?.uploadedLogoUrl) {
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

  const chapters: {
    id: string;
    shortLabel: string;
    eyebrow: string;
    title: string;
    description: string;
    lockedDescription: string;
    href: string;
    status: ChapterStatus;
    unlocked: boolean;
    startLabel: string;
    continueLabel: string;
    completedLabel: string;
  }[] = [
    {
      id: "h1",
      shortLabel: "H1 • Denkwerk",
      eyebrow: "Hoofdstuk 1 • Het Denkwerk",
      title: "Je idee, Persona & Belofte",
      description:
        "Maak je idee concreet, ontwerp je ideale klantpaspoort in de Persona Studio en formuleer je belofte.",
      lockedDescription: "",
      href: "/h1",
      status: h1Status,
      unlocked: true,
      startLabel: "Start Hoofdstuk 1 (Het Denkwerk)",
      continueLabel: "Verder met Hoofdstuk 1",
      completedLabel: "Bekijk of bewerk Hoofdstuk 1",
    },
    {
      id: "h2",
      shortLabel: "H2 • De Basis",
      eyebrow: "Hoofdstuk 2 • De Basis",
      title: "De Naamtester & KvK Gids",
      description:
        "Test je bedrijfsnaam in de 3-namen battle, ontdek je rechtsvorm, doorloop de KOR-wijzer en print je KvK-spiekbriefje.",
      lockedDescription:
        "Rond eerst Hoofdstuk 1 (je idee, persona en belofte) af om dit hoofdstuk en je KvK-voorbereiding te ontgrendelen.",
      href: "/h2",
      status: h2Status,
      unlocked: isH2Unlocked,
      startLabel: "Start Hoofdstuk 2 (Naam & KvK)",
      continueLabel: "Verder met Hoofdstuk 2",
      completedLabel: "Bekijk KvK Dossier (Bewerken)",
    },
    {
      id: "h3",
      shortLabel: "H3 • Huisstijl",
      eyebrow: "Hoofdstuk 3 • Visuele Identiteit",
      title: "Logo, Huisstijl & Schrijfstijl",
      description:
        "Stel je logo-eisen vast, kies kleuren en typografie, leg je tone of voice voor AI vast en bekijk je huisstijldocument.",
      lockedDescription:
        "Rond eerst Hoofdstuk 1 af om je visuele identiteit, logo-generator, kleurenpalet en schrijfstijl te ontgrendelen.",
      href: "/h3",
      status: h3Status,
      unlocked: isH2Unlocked,
      startLabel: "Start Hoofdstuk 3 (Logo & Stijl)",
      continueLabel: "Verder met Hoofdstuk 3",
      completedLabel: "Bekijk Huisstijl (Bewerken)",
    },
    {
      id: "h5",
      shortLabel: "H5 • Website",
      eyebrow: "Hoofdstuk 5 • Website Ondersteuning",
      title: "De Website Sitemap Maker",
      description:
        "Zet al je hoofdpagina's, subpagina's, doelen en knoppen overzichtelijk in een visuele boomstructuur en exporteer je paginaplan.",
      lockedDescription:
        "Rond eerst Hoofdstuk 1 af om je website-structuur, pagina's en subpagina's overzichtelijk uit te werken.",
      href: "/h5",
      status: h5Status,
      unlocked: isH2Unlocked,
      startLabel: "Start Hoofdstuk 5 (Sitemap Maker)",
      continueLabel: "Verder met Hoofdstuk 5",
      completedLabel: "Bekijk Sitemap (Bewerken)",
    },
  ];

  const completedCount = chapters.filter((c) => c.status === "completed").length;
  const progressPct = Math.round((completedCount / chapters.length) * 100);
  const nextChapter = chapters.find((c) => c.unlocked && c.status !== "completed");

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
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer ${
                isCustomStyleActive
                  ? "bg-gradient-brand text-[var(--on-primary)] border-transparent font-black shadow-sm"
                  : "bg-black/5 dark:bg-white/10 border-black/15 dark:border-white/15 opacity-90 hover:opacity-100"
              }`}
            >
              <span>{isCustomStyleActive ? "Mijn stijl actief" : "Bekijk in mijn stijl"}</span>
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
            className="text-sm font-medium text-red-600 dark:text-red-400 hover:opacity-70 transition-opacity cursor-pointer"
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

      <main className="max-w-4xl mx-auto space-y-6">
        {/* Voortgangsbalk & Volgende Stap */}
        <section className="bg-[var(--section-bg)] p-5 sm:p-6 rounded-2xl border border-black/10 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-brand-accent block">
                Jouw Voortgang
              </span>
              <h1 className="text-lg sm:text-xl font-black text-[var(--text)] mt-0.5">
                {completedCount === chapters.length
                  ? "Alle hoofdstukken zijn voltooid! Je basis staat."
                  : completedCount === 0
                    ? "Start met Hoofdstuk 1 en bouw stap voor stap je basis"
                    : `${completedCount} van de ${chapters.length} hoofdstukken voltooid`}
              </h1>
              {nextChapter && (
                <p className="text-xs opacity-75 mt-1">
                  Volgende stap:{" "}
                  <Link
                    href={nextChapter.href}
                    className="font-extrabold text-brand-accent hover:underline"
                  >
                    {nextChapter.eyebrow} ({nextChapter.title})
                  </Link>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-sm font-black px-3.5 py-1.5 rounded-xl border ${
                  completedCount === chapters.length
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                    : "bg-[var(--surface)] border-black/10 dark:border-white/15 text-[var(--text)]"
                }`}
              >
                {progressPct}% klaar
              </span>
            </div>
          </div>

          {/* Visuele voortgangsbalk */}
          <div className="w-full h-2.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                completedCount === chapters.length
                  ? "bg-emerald-500"
                  : completedCount > 0
                    ? "bg-emerald-500/85"
                    : "bg-transparent"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* 4 compacte mijlpaal-stappen */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {chapters.map((ch) => {
              const done = ch.status === "completed";
              const isNext = nextChapter?.id === ch.id;
              const pillClasses = done
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                : isNext
                  ? "bg-brand-soft border-brand-soft text-brand-accent"
                  : "bg-[var(--surface)] border-black/10 dark:border-white/10 opacity-70";

              return ch.unlocked ? (
                <Link
                  key={ch.id}
                  href={ch.href}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-1.5 transition hover:opacity-100 ${pillClasses}`}
                >
                  <span className="truncate">{ch.shortLabel}</span>
                  {done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : isNext ? (
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  ) : null}
                </Link>
              ) : (
                <div
                  key={ch.id}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-1.5 ${pillClasses}`}
                >
                  <span className="truncate">{ch.shortLabel}</span>
                  <Lock className="w-3 h-3 shrink-0" />
                </div>
              );
            })}
          </div>
        </section>

        {/* Hoofdstuk-kaarten (2x2) */}
        <div className="grid gap-6 md:grid-cols-2">
          {chapters.map((chapter) => (
            <ChapterCard
              key={chapter.id}
              eyebrow={chapter.eyebrow}
              title={chapter.title}
              description={chapter.description}
              lockedDescription={chapter.lockedDescription}
              href={chapter.href}
              status={chapter.status}
              unlocked={chapter.unlocked}
              startLabel={chapter.startLabel}
              continueLabel={chapter.continueLabel}
              completedLabel={chapter.completedLabel}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
