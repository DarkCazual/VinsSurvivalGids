"use client";

import React, { useState } from "react";
import {
  H5Data,
  SitemapPage,
  SitemapPageStatus,
  WebsiteGoal,
  SECTION_PRESETS,
  STATUS_META,
  SITEMAP_TEMPLATES,
  slugifySegment,
  getFullPath,
  buildSitemapBriefingText,
} from "./types";
import {
  Network,
  ListTree,
  Plus,
  Trash2,
  Copy,
  Check,
  Printer,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Globe,
  Home,
  CornerDownRight,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  FileText,
  Layers,
  Undo2,
  LayoutTemplate,
  MousePointerClick,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

interface SitemapMakerProps {
  data: H5Data;
  companyName: string;
  logoUrl?: string;
  onChange: (updated: H5Data) => void;
}

const WEBSITE_GOALS: { id: WebsiteGoal; label: string }[] = [
  { id: "leads", label: "Aanvragen & kennismaking" },
  { id: "verkoop", label: "Verkoop / webshop" },
  { id: "portfolio", label: "Portfolio & vertrouwen" },
  { id: "informatie", label: "Informeren & verwijzen" },
];

function createPageId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function getStatusClasses(status: SitemapPageStatus): string {
  if (status === "klaar") {
    return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
  }
  if (status === "tekst_nodig") {
    return "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30";
  }
  return "bg-black/5 dark:bg-white/10 text-[var(--text)] opacity-80 border-black/10 dark:border-white/15";
}

function getStatusDotClass(status: SitemapPageStatus): string {
  if (status === "klaar") return "bg-emerald-500";
  if (status === "tekst_nodig") return "bg-amber-500";
  return "bg-slate-400 dark:bg-slate-500";
}

export function SitemapMaker({ data, companyName, logoUrl, onChange }: SitemapMakerProps) {
  const pages = data.pages.length > 0 ? data.pages : SITEMAP_TEMPLATES[0].pages;

  const [selectedId, setSelectedId] = useState<string>(pages[0]?.id || "home");
  const [viewMode, setViewMode] = useState<"tree" | "list">("tree");
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);
  const [customSection, setCustomSection] = useState("");
  const [undoState, setUndoState] = useState<{ label: string; pages: SitemapPage[] } | null>(null);

  const selectedPage = pages.find((p) => p.id === selectedId) ?? pages[0];

  const homePage = pages.find((p) => p.isHome) ?? pages[0];
  const topPages = pages.filter((p) => !p.isHome && !p.parentId);
  const primaryTopPages = topPages.filter((p) => p.inMainNav || !p.inFooter);
  const footerOnlyPages = topPages.filter((p) => !p.inMainNav && p.inFooter);
  const mainNavPages = pages.filter((p) => !p.parentId && p.inMainNav);
  const subPagesAll = pages.filter((p) => Boolean(p.parentId));
  const completedCount = pages.filter((p) => p.status === "klaar").length;

  const displayBrand = companyName?.trim() || "Jouw Bedrijf";
  const displayDomain = (data.domainName || "").trim().replace(/^https?:\/\//, "") || "jouwbedrijf.nl";

  const commit = (patch: Partial<H5Data>) => {
    onChange({
      ...data,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  };

  const updatePages = (nextPages: SitemapPage[]) => {
    commit({ pages: nextPages });
  };

  const getChildren = (parentId: string) =>
    pages.filter((p) => p.parentId === parentId);

  const handleApplyTemplate = (templateId: string) => {
    const tpl = SITEMAP_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setUndoState({ label: `Sjabloon "${tpl.name}" geladen`, pages });
    const cloned = tpl.pages.map((p) => ({ ...p, sections: [...p.sections] }));
    commit({
      websiteGoal: tpl.websiteGoal,
      pages: cloned,
    });
    setSelectedId(cloned[0]?.id || "home");
  };

  const handleUndo = () => {
    if (!undoState) return;
    updatePages(undoState.pages);
    setUndoState(null);
  };

  const handleAddTopPage = (asFooter = false) => {
    const newId = createPageId(asFooter ? "footer" : "pagina");
    const defaultTitle = asFooter ? "Nieuwe footer-pagina" : "Nieuwe pagina";
    const newPage: SitemapPage = {
      id: newId,
      title: defaultTitle,
      slug: slugifySegment(defaultTitle),
      parentId: null,
      goal: "",
      cta: asFooter ? "" : "Neem contact op",
      inMainNav: !asFooter,
      inFooter: asFooter,
      sections: asFooter
        ? []
        : ["Hero (kop + belofte + knop)", "Probleem & oplossing", "Slot-CTA (actieblok)"],
      notes: "",
      status: "idee",
    };
    updatePages([...pages, newPage]);
    setSelectedId(newId);
  };

  const handleAddSubPage = (parentId: string) => {
    const parent = pages.find((p) => p.id === parentId);
    const existingCount = getChildren(parentId).length;
    const newId = createPageId("sub");
    const defaultTitle = parent
      ? `${parent.title} onderdeel ${existingCount + 1}`
      : `Subpagina ${existingCount + 1}`;
    const newPage: SitemapPage = {
      id: newId,
      title: defaultTitle,
      slug: slugifySegment(defaultTitle),
      parentId,
      goal: "",
      cta: "Vraag offerte aan",
      inMainNav: false,
      inFooter: false,
      sections: ["Hero (kop + belofte + knop)", "Werkwijze in 3 stappen", "Slot-CTA (actieblok)"],
      notes: "",
      status: "idee",
    };

    // Voeg direct achter de laatste subpagina van deze hoofdpagina in
    const nextPages = [...pages];
    let insertIdx = nextPages.findIndex((p) => p.id === parentId);
    if (insertIdx === -1) {
      nextPages.push(newPage);
    } else {
      for (let i = insertIdx + 1; i < nextPages.length; i++) {
        if (nextPages[i].parentId === parentId) {
          insertIdx = i;
        }
      }
      nextPages.splice(insertIdx + 1, 0, newPage);
    }

    updatePages(nextPages);
    setSelectedId(newId);
  };

  const handleUpdateSelected = (patch: Partial<SitemapPage>) => {
    if (!selectedPage) return;
    const nextPages = pages.map((p) => {
      if (p.id !== selectedPage.id) return p;
      const updated = { ...p, ...patch };
      // Werk slug automatisch mee als gebruiker titel wijzigt en nog geen afwijkende slug had
      if (typeof patch.title === "string" && !p.isHome && patch.slug === undefined) {
        const expectedOldSlug = slugifySegment(p.title);
        if (!p.slug || p.slug === expectedOldSlug) {
          updated.slug = slugifySegment(patch.title);
        }
      }
      return updated;
    });
    updatePages(nextPages);
  };

  const handleDeletePage = (pageId: string) => {
    const target = pages.find((p) => p.id === pageId);
    if (!target || target.isHome) return;
    const childCount = pages.filter((p) => p.parentId === pageId).length;
    setUndoState({
      label:
        childCount > 0
          ? `"${target.title}" en ${childCount} subpagina${childCount === 1 ? "" : "'s"} verwijderd`
          : `"${target.title}" verwijderd`,
      pages,
    });
    const nextPages = pages.filter((p) => p.id !== pageId && p.parentId !== pageId);
    updatePages(nextPages);
    if (selectedId === pageId || !nextPages.some((p) => p.id === selectedId)) {
      setSelectedId(homePage?.id || nextPages[0]?.id || "home");
    }
  };

  const handleMoveInSubset = (
    pageId: string,
    subsetIds: string[],
    direction: -1 | 1
  ) => {
    const pos = subsetIds.indexOf(pageId);
    const swapPos = pos + direction;
    if (pos < 0 || swapPos < 0 || swapPos >= subsetIds.length) return;

    const otherId = subsetIds[swapPos];
    const idxA = pages.findIndex((p) => p.id === pageId);
    const idxB = pages.findIndex((p) => p.id === otherId);
    if (idxA < 0 || idxB < 0) return;

    const nextPages = [...pages];
    const temp = nextPages[idxA];
    nextPages[idxA] = nextPages[idxB];
    nextPages[idxB] = temp;
    updatePages(nextPages);
  };

  const handleToggleSection = (sectionName: string) => {
    if (!selectedPage) return;
    const exists = selectedPage.sections.includes(sectionName);
    const nextSections = exists
      ? selectedPage.sections.filter((s) => s !== sectionName)
      : [...selectedPage.sections, sectionName];
    handleUpdateSelected({ sections: nextSections });
  };

  const handleAddCustomSection = () => {
    const trimmed = customSection.trim();
    if (!trimmed || !selectedPage) return;
    if (!selectedPage.sections.includes(trimmed)) {
      handleUpdateSelected({ sections: [...selectedPage.sections, trimmed] });
    }
    setCustomSection("");
  };

  const handleCopyBriefing = async () => {
    const text = buildSitemapBriefingText({ ...data, pages }, displayBrand);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const selectedChildren = selectedPage ? getChildren(selectedPage.id) : [];
  const availableParents = topPages.filter(
    (p) => p.id !== selectedPage?.id && !p.isHome
  );

  return (
    <div className="space-y-6">
      {/* === PRINT-ONLY A4 SITEMAP BRIEFING === */}
      <div className="hidden print:block bg-white text-slate-900 space-y-6">
        <div className="border-b-2 border-slate-900 pb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Hoofdstuk 5 • Website Sitemap &amp; Paginaplan • Vin&apos;s Survival Gids
            </p>
            <h1 className="text-2xl font-black text-slate-950 mt-1">
              Website Structuur: {displayBrand}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Domein: https://{displayDomain} &middot; Doel:{" "}
              {WEBSITE_GOALS.find((g) => g.id === data.websiteGoal)?.label || "Aanvragen"}
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div className="font-bold text-slate-900">{pages.length} pagina&apos;s totaal</div>
            <div>{mainNavPages.length} in hoofdmenu &middot; {subPagesAll.length} subpagina&apos;s</div>
            <div>{completedCount} van {pages.length} inhoudelijk klaar</div>
          </div>
        </div>

        {/* Menubalk overzicht in print */}
        <div className="border border-slate-300 rounded-xl p-3 bg-slate-50">
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
            Hoofdnavigatie (Menubalk)
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold text-slate-900">
            {mainNavPages.map((p) => {
              const kids = getChildren(p.id);
              return (
                <span key={p.id} className="px-2.5 py-1 rounded-lg bg-white border border-slate-300">
                  {p.title}
                  {kids.length > 0 ? ` (+${kids.length} sub)` : ""}
                </span>
              );
            })}
          </div>
        </div>

        {/* Alle pagina's & subpagina's hiërarchisch */}
        <div className="space-y-4">
          {[homePage, ...primaryTopPages, ...footerOnlyPages].filter(Boolean).map((page) => {
            const kids = getChildren(page.id);
            const placement = page.isHome
              ? "Startpagina"
              : page.inMainNav
                ? "Hoofdmenu"
                : page.inFooter
                  ? "Footer"
                  : "Losse pagina";

            return (
              <div key={page.id} className="border border-slate-300 rounded-xl p-4 break-inside-avoid">
                <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2 mb-2.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-slate-950">{page.title}</span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700">
                        {placement}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-slate-600 mt-0.5">
                      https://{displayDomain}{getFullPath(page, pages)}
                    </div>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded border border-slate-300 text-slate-700 shrink-0">
                    {STATUS_META[page.status].short}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="font-bold text-slate-700 block">Doel van de pagina:</span>
                    <span className="text-slate-600">{page.goal || "Nog niet ingevuld"}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-700 block">Belangrijkste knop (CTA):</span>
                    <span className="text-slate-600">{page.cta || "Geen primaire knop"}</span>
                  </div>
                </div>

                {page.sections.length > 0 && (
                  <div className="mt-2.5 text-xs">
                    <span className="font-bold text-slate-700">Paginablokken: </span>
                    <span className="text-slate-600">{page.sections.join(" • ")}</span>
                  </div>
                )}

                {page.notes && (
                  <div className="mt-1.5 text-xs text-slate-600 italic">
                    Notitie: {page.notes}
                  </div>
                )}

                {kids.length > 0 && (
                  <div className="mt-3 pl-4 border-l-2 border-slate-300 space-y-2.5">
                    {kids.map((child) => (
                      <div key={child.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="text-sm font-extrabold text-slate-900">
                              ↳ {child.title}
                            </span>
                            <span className="ml-2 text-[11px] font-mono text-slate-600">
                              {getFullPath(child, pages)}
                            </span>
                          </div>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-300 text-slate-600">
                            {STATUS_META[child.status].short}
                          </span>
                        </div>
                        {(child.goal || child.cta) && (
                          <div className="mt-1 text-xs text-slate-600 space-y-0.5">
                            {child.goal && <div><strong className="text-slate-800">Doel:</strong> {child.goal}</div>}
                            {child.cta && <div><strong className="text-slate-800">Knop:</strong> {child.cta}</div>}
                          </div>
                        )}
                        {child.sections.length > 0 && (
                          <div className="mt-1 text-[11px] text-slate-600">
                            <strong className="text-slate-800">Blokken:</strong> {child.sections.join(" • ")}
                          </div>
                        )}
                        {child.notes && (
                          <div className="mt-1 text-[11px] text-slate-500 italic">
                            Notitie: {child.notes}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* === INTERACTIEVE WORKSPACE (VERBORGEN BIJ PRINTEN) === */}
      <div className="print:hidden space-y-6">
        {/* 1. Header Banner */}
        <section className="rounded-3xl bg-brand-banner p-6 sm:p-8 shadow-md relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-banner-pill text-xs font-extrabold uppercase tracking-wider mb-3">
                <Network className="w-3.5 h-3.5" />
                <span>Hoofdstuk 5 • Website &amp; Structuur</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-brand-on-dark">
                De Website Sitemap Maker
              </h2>
              <p className="text-sm sm:text-base text-brand-on-dark opacity-90 mt-2 leading-relaxed">
                Teken eerst je complete website-structuur uit voordat je één letter schrijft of een bouwer inschakelt.
                Zie in één oogopslag welke hoofdpagina&apos;s, subpagina&apos;s, doelen en knoppen je nodig hebt.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowGuide((v) => !v)}
                className="px-4 py-2.5 rounded-xl bg-brand-banner-pill text-xs font-extrabold flex items-center gap-2 hover:brightness-110 transition cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Website-regels uit het boek</span>
                {showGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {showGuide && (
            <div className="mt-5 pt-5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-brand-on-dark">
              <div className="p-3.5 rounded-2xl bg-black/15 backdrop-blur-xs space-y-1">
                <div className="font-black uppercase tracking-wider text-[11px]">1. Maximaal 4 tot 6 menu-items</div>
                <p className="opacity-90 leading-relaxed">
                  Bezoekers kiezen sneller bij een rustig hoofdmenu. Zet details altijd netjes als subpagina onder een hoofdpagina.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-black/15 backdrop-blur-xs space-y-1">
                <div className="font-black uppercase tracking-wider text-[11px]">2. Eén doel &amp; één knop</div>
                <p className="opacity-90 leading-relaxed">
                  Elke pagina stuurt je bezoeker naar één duidelijke volgende stap, zoals bellen, een offerte aanvragen of iets bekijken.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-black/15 backdrop-blur-xs space-y-1">
                <div className="font-black uppercase tracking-wider text-[11px]">3. Subpagina&apos;s voor Google</div>
                <p className="opacity-90 leading-relaxed">
                  Geef elke belangrijke dienst of productgroep een eigen subpagina (bijv. /diensten/pakket-1). Zo word je veel beter gevonden.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-black/15 backdrop-blur-xs space-y-1">
                <div className="font-black uppercase tracking-wider text-[11px]">4. Juridisch in de footer</div>
                <p className="opacity-90 leading-relaxed">
                  Privacyverklaring en algemene voorwaarden horen onderaan in de footer, niet bovenaan in je hoofdmenu.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* 2. Basisinstellingen, Sjablonen & Export */}
        <section className="bg-[var(--section-bg)] rounded-3xl p-5 sm:p-6 border border-black/10 dark:border-white/10 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider opacity-75 mb-1.5">
                  Jouw domeinnaam
                </label>
                <div className="flex items-center rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 px-3 py-2 focus-within:border-[var(--brand-primary-start)] transition">
                  <Globe className="w-4 h-4 opacity-50 mr-2 shrink-0" />
                  <span className="text-xs opacity-50 select-none">https://</span>
                  <input
                    type="text"
                    value={data.domainName}
                    onChange={(e) => commit({ domainName: e.target.value })}
                    placeholder="jouwbedrijf.nl"
                    className="w-full bg-transparent text-sm font-bold text-[var(--text)] focus:outline-none ml-0.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider opacity-75 mb-1.5">
                  Hoofddoel van je website
                </label>
                <select
                  value={data.websiteGoal}
                  onChange={(e) => commit({ websiteGoal: e.target.value as WebsiteGoal })}
                  className="w-full rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm font-bold text-[var(--text)] focus:outline-none focus:border-[var(--brand-primary-start)] transition"
                >
                  {WEBSITE_GOALS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyBriefing}
                className="px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 text-xs font-extrabold hover:border-[var(--brand-primary-start)] transition flex items-center gap-2 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? "Sitemap gekopieerd!" : "Kopieer Briefing"}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2.5 rounded-xl bg-gradient-brand text-[var(--on-primary)] text-xs font-black shadow-sm hover:brightness-105 transition flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Opslaan als PDF</span>
              </button>
            </div>
          </div>

          {/* Starter Sjablonen */}
          <div className="pt-4 border-t border-black/10 dark:border-white/10">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-[11px] font-black uppercase tracking-wider opacity-75 flex items-center gap-1.5">
                <LayoutTemplate className="w-3.5 h-3.5 text-brand-accent" />
                Kies een startsjabloon (je past daarna alles vrij aan)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {SITEMAP_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleApplyTemplate(tpl.id)}
                  className="text-left p-3 rounded-2xl bg-[var(--surface)] border border-black/10 dark:border-white/10 hover:border-[var(--brand-primary-start)] transition group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-[var(--text)] group-hover:text-brand-accent transition">
                      {tpl.name}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 opacity-80 shrink-0">
                      {tpl.pages.length} pag.
                    </span>
                  </div>
                  <p className="text-[11px] opacity-70 mt-1 leading-snug line-clamp-2">
                    {tpl.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Undo banner als er net een pagina is verwijderd of sjabloon geladen */}
        {undoState && (
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[var(--section-bg)] border border-brand-soft shadow-sm text-xs">
            <span className="font-bold opacity-90">{undoState.label}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                className="px-3 py-1.5 rounded-lg bg-gradient-brand text-[var(--on-primary)] font-black flex items-center gap-1.5 hover:brightness-105 transition cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Ongedaan maken</span>
              </button>
              <button
                type="button"
                onClick={() => setUndoState(null)}
                className="px-2 py-1 text-[11px] opacity-60 hover:opacity-100 cursor-pointer"
              >
                Sluit
              </button>
            </div>
          </div>
        )}

        {/* 3. Live Hoofdmenu Preview */}
        <section className="bg-[var(--section-bg)] rounded-3xl p-5 border border-black/10 dark:border-white/10 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider opacity-75">
              Live voorbeeld van je menubalk bovenaan je website
            </span>
            {mainNavPages.length > 6 ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{mainNavPages.length} items in hoofdmenu: probeer maximaal 5 of 6</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Rustig hoofdmenu ({mainNavPages.length} items)</span>
              </span>
            )}
          </div>

          <div className="rounded-2xl bg-[var(--surface)] border border-black/10 dark:border-white/15 overflow-hidden">
            {/* Browser balkje */}
            <div className="px-4 py-2 bg-black/5 dark:bg-white/5 border-b border-black/10 dark:border-white/10 flex items-center gap-3 text-[11px] opacity-70">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-black/20 dark:bg-white/25" />
                <span className="w-2.5 h-2.5 rounded-full bg-black/20 dark:bg-white/25" />
                <span className="w-2.5 h-2.5 rounded-full bg-black/20 dark:bg-white/25" />
              </div>
              <div className="font-mono truncate">
                https://{displayDomain}{selectedPage ? getFullPath(selectedPage, pages) : "/"}
              </div>
            </div>

            {/* Website Navbar */}
            <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="font-black text-sm tracking-tight text-[var(--text)] flex items-center gap-2">
                {logoUrl ? (
                  <div className="w-7 h-7 rounded-lg bg-white border border-black/10 p-0.5 flex items-center justify-center shrink-0">
                    <img
                      src={logoUrl}
                      alt={displayBrand}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <span className="w-7 h-7 rounded-lg bg-gradient-brand text-[var(--on-primary)] flex items-center justify-center text-xs font-black">
                    {displayBrand.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <span>{displayBrand}</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {mainNavPages.map((item, idx) => {
                  const childCount = getChildren(item.id).length;
                  const isLastCta =
                    idx === mainNavPages.length - 1 &&
                    mainNavPages.length > 1 &&
                    !item.isHome;
                  const isSelected = selectedPage?.id === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                        isLastCta
                          ? "bg-gradient-brand text-[var(--on-primary)] font-black shadow-xs"
                          : isSelected
                            ? "bg-brand-soft text-brand-accent border border-brand-soft"
                            : "hover:bg-black/5 dark:hover:bg-white/10 opacity-85 hover:opacity-100"
                      }`}
                    >
                      <span>{item.title}</span>
                      {childCount > 0 && (
                        <span className="text-[10px] opacity-75">▾ ({childCount})</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Weergave-schakelaar & Statistieken */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="px-3 py-1.5 rounded-xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10">
              {pages.length} pagina&apos;s totaal
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10">
              {primaryTopPages.length + 1} hoofdniveau
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10">
              {subPagesAll.length} subpagina&apos;s
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10">
              {completedCount}/{pages.length} klaar
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-xl bg-[var(--section-bg)] p-1 border border-black/10 dark:border-white/10 text-xs font-bold">
              <button
                type="button"
                onClick={() => setViewMode("tree")}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer ${
                  viewMode === "tree"
                    ? "bg-gradient-brand text-[var(--on-primary)] font-black"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>Visuele Boom</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer ${
                  viewMode === "list"
                    ? "bg-gradient-brand text-[var(--on-primary)] font-black"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                <ListTree className="w-3.5 h-3.5" />
                <span>Paginaplan (Lijst)</span>
              </button>
            </div>
          </div>
        </div>

        {/* 5. Hoofdwerkruimte: Boom / Lijst (links 8 kol) + Paginabewerker (rechts 4 kol) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LINKER KANT: VISUELE BOOM OF LIJST */}
          <div className="lg:col-span-8 space-y-5">
            {viewMode === "tree" ? (
              <div className="bg-[var(--section-bg)] rounded-3xl p-5 sm:p-6 border border-black/10 dark:border-white/10 shadow-sm space-y-6">
                {/* HOME ANKERKAART */}
                {homePage && (
                  <div className="flex flex-col items-center">
                    <div className="w-full max-w-md">
                      <button
                        type="button"
                        onClick={() => setSelectedId(homePage.id)}
                        className={`w-full text-left p-4 rounded-2xl border-2 transition cursor-pointer bg-[var(--surface)] ${
                          selectedPage?.id === homePage.id
                            ? "border-[var(--brand-primary-start)] shadow-md ring-2 ring-[var(--brand-primary-start)]/25"
                            : "border-black/15 dark:border-white/15 hover:border-[var(--brand-primary-start)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-brand-soft text-brand-accent">
                            <Home className="w-3 h-3" />
                            Startpagina
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusClasses(homePage.status)}`}>
                            {STATUS_META[homePage.status].short}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-base font-black text-[var(--text)]">{homePage.title}</h3>
                          <span className="text-xs font-mono opacity-60">/</span>
                        </div>
                        {homePage.goal && (
                          <p className="text-xs opacity-75 mt-1 line-clamp-2 leading-relaxed">
                            {homePage.goal}
                          </p>
                        )}
                        <div className="mt-3 pt-2.5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] opacity-75">
                          <span className="flex items-center gap-1 font-semibold">
                            <Layers className="w-3 h-3" />
                            {homePage.sections.length} blokken
                          </span>
                          {homePage.cta && (
                            <span className="flex items-center gap-1 font-bold text-brand-accent truncate max-w-[200px]">
                              <MousePointerClick className="w-3 h-3 shrink-0" />
                              {homePage.cta}
                            </span>
                          )}
                        </div>
                      </button>
                    </div>

                    {/* Verbindingslijn naar hoofdpagina's */}
                    <div className="w-0.5 h-6 bg-black/20 dark:bg-white/20" />
                    <div className="w-full border-t-2 border-black/15 dark:border-white/15 relative flex justify-center">
                      <button
                        type="button"
                        onClick={() => handleAddTopPage(false)}
                        className="-mt-3.5 px-3.5 py-1 rounded-full bg-gradient-brand text-[var(--on-primary)] text-[11px] font-black shadow-sm hover:brightness-105 transition flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Hoofdpagina toevoegen</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* HOOFDPAGINA'S + SUBPAGINA'S BOOM */}
                {primaryTopPages.length === 0 ? (
                  <div className="text-center py-8 px-4 rounded-2xl border border-dashed border-black/15 dark:border-white/15 text-xs opacity-75">
                    Je hebt nog geen hoofdpagina&apos;s naast Home. Klik hierboven op &ldquo;Hoofdpagina toevoegen&rdquo; om je eerste pagina aan te maken.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 pt-1">
                    {primaryTopPages.map((page, index) => {
                      const children = getChildren(page.id);
                      const isSelected = selectedPage?.id === page.id;
                      const primaryIds = primaryTopPages.map((p) => p.id);

                      return (
                        <div key={page.id} className="flex flex-col">
                          {/* Hoofdpagina kaart */}
                          <div
                            onClick={() => setSelectedId(page.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedId(page.id);
                              }
                            }}
                            className={`p-3.5 rounded-2xl border-2 transition cursor-pointer bg-[var(--surface)] ${
                              isSelected
                                ? "border-[var(--brand-primary-start)] shadow-md ring-2 ring-[var(--brand-primary-start)]/20"
                                : "border-black/10 dark:border-white/15 hover:border-[var(--brand-primary-start)]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5 mb-1.5">
                              <span className="text-[10px] font-black uppercase tracking-wider opacity-70">
                                {page.inMainNav ? "Hoofdmenu" : "Losse pagina"}
                              </span>
                              <div className="flex items-center gap-0.5">
                                <button
                                  type="button"
                                  disabled={index === 0}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMoveInSubset(page.id, primaryIds, -1);
                                  }}
                                  title="Verplaats naar links"
                                  className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-25 cursor-pointer"
                                >
                                  <ChevronLeft className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={index === primaryTopPages.length - 1}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMoveInSubset(page.id, primaryIds, 1);
                                  }}
                                  title="Verplaats naar rechts"
                                  className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-25 cursor-pointer"
                                >
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <h4 className="font-black text-sm text-[var(--text)] leading-snug">
                              {page.title || "Naamloze pagina"}
                            </h4>
                            <div className="text-[11px] font-mono opacity-60 truncate mt-0.5">
                              {getFullPath(page, pages)}
                            </div>

                            {page.goal && (
                              <p className="text-[11px] opacity-75 mt-2 line-clamp-2 leading-relaxed">
                                {page.goal}
                              </p>
                            )}

                            <div className="mt-2.5 pt-2 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2 text-[10px]">
                              <span className="font-bold opacity-70">
                                {page.sections.length} blok{page.sections.length === 1 ? "" : "ken"}
                              </span>
                              <span className={`font-bold px-2 py-0.5 rounded-full border ${getStatusClasses(page.status)}`}>
                                {STATUS_META[page.status].short}
                              </span>
                            </div>
                          </div>

                          {/* Subpagina's boomtak eronder */}
                          <div className="ml-4 pl-3.5 border-l-2 border-black/15 dark:border-white/15 pt-2.5 space-y-2">
                            {children.map((child, childIdx) => {
                              const isChildSelected = selectedPage?.id === child.id;
                              const childIds = children.map((c) => c.id);

                              return (
                                <div key={child.id} className="relative">
                                  {/* Horizontaal verbindingsstreepje */}
                                  <div className="absolute -left-3.5 top-5 w-3.5 h-0.5 bg-black/15 dark:bg-white/15" />

                                  <div
                                    onClick={() => setSelectedId(child.id)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        setSelectedId(child.id);
                                      }
                                    }}
                                    className={`p-2.5 rounded-xl border transition cursor-pointer bg-[var(--surface)] ${
                                      isChildSelected
                                        ? "border-[var(--brand-primary-start)] shadow-sm ring-2 ring-[var(--brand-primary-start)]/20"
                                        : "border-black/10 dark:border-white/15 hover:border-[var(--brand-primary-start)]"
                                    }`}
                                  >
                                    <div className="flex items-start justify-between gap-1.5">
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                          <span
                                            className={`w-2 h-2 rounded-full shrink-0 ${getStatusDotClass(child.status)}`}
                                            title={STATUS_META[child.status].label}
                                          />
                                          <span className="text-xs font-extrabold text-[var(--text)] truncate">
                                            {child.title || "Subpagina"}
                                          </span>
                                        </div>
                                        <div className="text-[10px] font-mono opacity-60 truncate mt-0.5">
                                          {getFullPath(child, pages)}
                                        </div>
                                      </div>

                                      {children.length > 1 && (
                                        <div className="flex flex-col shrink-0">
                                          <button
                                            type="button"
                                            disabled={childIdx === 0}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleMoveInSubset(child.id, childIds, -1);
                                            }}
                                            title="Omhoog"
                                            className="p-0.5 opacity-60 hover:opacity-100 disabled:opacity-20 cursor-pointer"
                                          >
                                            <ArrowUp className="w-3 h-3" />
                                          </button>
                                          <button
                                            type="button"
                                            disabled={childIdx === children.length - 1}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleMoveInSubset(child.id, childIds, 1);
                                            }}
                                            title="Omlaag"
                                            className="p-0.5 opacity-60 hover:opacity-100 disabled:opacity-20 cursor-pointer"
                                          >
                                            <ArrowDown className="w-3 h-3" />
                                          </button>
                                        </div>
                                      )}
                                    </div>

                                    {child.cta && (
                                      <div className="mt-1.5 text-[10px] font-bold text-brand-accent truncate">
                                        Knop: {child.cta}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}

                            {/* Snelknop: + Subpagina */}
                            <div className="relative">
                              <div className="absolute -left-3.5 top-4 w-3.5 h-0.5 bg-black/15 dark:bg-white/15" />
                              <button
                                type="button"
                                onClick={() => handleAddSubPage(page.id)}
                                className="w-full py-1.5 px-2.5 rounded-xl border border-dashed border-black/20 dark:border-white/20 text-[11px] font-bold opacity-75 hover:opacity-100 hover:border-[var(--brand-primary-start)] hover:text-brand-accent transition flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Subpagina</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* FOOTER-PAGINA'S BALK */}
                <div className="pt-4 border-t border-black/10 dark:border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-black uppercase tracking-wider opacity-70">
                      Footer-pagina&apos;s (onderaan elke pagina)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddTopPage(true)}
                      className="px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-black/15 dark:border-white/15 text-[11px] font-bold hover:border-[var(--brand-primary-start)] transition flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Footer-pagina</span>
                    </button>
                  </div>

                  {footerOnlyPages.length === 0 ? (
                    <p className="text-xs opacity-65">
                      Geen aparte footer-pagina&apos;s ingesteld. Zet hier bijvoorbeeld Privacy &amp; Voorwaarden neer.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2.5">
                      {footerOnlyPages.map((fp) => {
                        const isSelected = selectedPage?.id === fp.id;
                        const fpKids = getChildren(fp.id);
                        return (
                          <div key={fp.id} className="space-y-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedId(fp.id)}
                              className={`px-3.5 py-2 rounded-xl border text-left transition cursor-pointer bg-[var(--surface)] ${
                                isSelected
                                  ? "border-[var(--brand-primary-start)] ring-2 ring-[var(--brand-primary-start)]/20"
                                  : "border-black/10 dark:border-white/15 hover:border-[var(--brand-primary-start)]"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${getStatusDotClass(fp.status)}`} />
                                <span className="text-xs font-extrabold">{fp.title}</span>
                                <span className="text-[10px] font-mono opacity-60">{getFullPath(fp, pages)}</span>
                              </div>
                            </button>
                            {fpKids.length > 0 && (
                              <div className="pl-3 space-y-1">
                                {fpKids.map((k) => (
                                  <button
                                    key={k.id}
                                    type="button"
                                    onClick={() => setSelectedId(k.id)}
                                    className="block text-[11px] font-bold opacity-80 hover:text-brand-accent cursor-pointer"
                                  >
                                    ↳ {k.title} ({getFullPath(k, pages)})
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* OVERZICHTSLIJST (PAGINAPLAN) */
              <div className="bg-[var(--section-bg)] rounded-3xl p-5 sm:p-6 border border-black/10 dark:border-white/10 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/10 dark:border-white/10">
                  <div>
                    <h3 className="text-sm font-black text-[var(--text)]">Compleet Paginaplan</h3>
                    <p className="text-xs opacity-70">
                      Klik op een pagina of subpagina om aan de rechterkant het doel, de knop en de blokken aan te passen.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddTopPage(false)}
                    className="px-3 py-1.5 rounded-xl bg-gradient-brand text-[var(--on-primary)] text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Hoofdpagina</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {[homePage, ...primaryTopPages, ...footerOnlyPages].filter(Boolean).map((page) => {
                    const children = getChildren(page.id);
                    const isSelected = selectedPage?.id === page.id;
                    const placement = page.isHome
                      ? "Startpagina"
                      : page.inMainNav
                        ? "Hoofdmenu"
                        : page.inFooter
                          ? "Footer"
                          : "Los";

                    return (
                      <div key={page.id} className="space-y-1.5">
                        <div
                          onClick={() => setSelectedId(page.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedId(page.id);
                            }
                          }}
                          className={`p-3.5 rounded-2xl border transition cursor-pointer bg-[var(--surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isSelected
                              ? "border-[var(--brand-primary-start)] ring-2 ring-[var(--brand-primary-start)]/20"
                              : "border-black/10 dark:border-white/10 hover:border-[var(--brand-primary-start)]"
                          }`}
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-black text-sm text-[var(--text)]">{page.title}</span>
                              <span className="text-[11px] font-mono opacity-65">{getFullPath(page, pages)}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 opacity-80">
                                {placement}
                              </span>
                            </div>
                            {page.goal && (
                              <p className="text-xs opacity-75 line-clamp-1">{page.goal}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-3 text-[11px] opacity-70">
                              <span>{page.sections.length} blokken</span>
                              {page.cta && <span className="font-bold text-brand-accent">Knop: {page.cta}</span>}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusClasses(page.status)}`}>
                              {STATUS_META[page.status].short}
                            </span>
                            {!page.isHome && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddSubPage(page.id);
                                }}
                                className="px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/15 text-[11px] font-bold hover:border-[var(--brand-primary-start)] transition flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Sub</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {children.map((child) => {
                          const isChildSelected = selectedPage?.id === child.id;
                          return (
                            <div
                              key={child.id}
                              onClick={() => setSelectedId(child.id)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setSelectedId(child.id);
                                }
                              }}
                              className={`ml-5 sm:ml-8 p-3 rounded-xl border transition cursor-pointer bg-[var(--surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                                isChildSelected
                                  ? "border-[var(--brand-primary-start)] ring-2 ring-[var(--brand-primary-start)]/20"
                                  : "border-black/10 dark:border-white/10 hover:border-[var(--brand-primary-start)]"
                              }`}
                            >
                              <div className="min-w-0 flex items-start gap-2">
                                <CornerDownRight className="w-4 h-4 opacity-50 mt-0.5 shrink-0" />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-extrabold text-xs text-[var(--text)]">{child.title}</span>
                                    <span className="text-[11px] font-mono opacity-60">{getFullPath(child, pages)}</span>
                                  </div>
                                  {child.goal && (
                                    <p className="text-[11px] opacity-70 line-clamp-1 mt-0.5">{child.goal}</p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0 pl-6 sm:pl-0">
                                <span className="text-[10px] opacity-65">{child.sections.length} blokken</span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusClasses(child.status)}`}>
                                  {STATUS_META[child.status].short}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RECHTER KANT: PAGINABEWERKER (INSPECTOR) */}
          {selectedPage && (
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-[var(--section-bg)] rounded-3xl p-5 border border-black/10 dark:border-white/10 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-black/10 dark:border-white/10">
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-brand-accent block">
                    {selectedPage.isHome
                      ? "Startpagina bewerken"
                      : selectedPage.parentId
                        ? "Subpagina bewerken"
                        : "Hoofdpagina bewerken"}
                  </span>
                  <h3 className="text-base font-black text-[var(--text)] truncate mt-0.5">
                    {selectedPage.title || "Naamloze pagina"}
                  </h3>
                  <div className="text-[11px] font-mono opacity-65 truncate">
                    {displayDomain}{getFullPath(selectedPage, pages)}
                  </div>
                </div>

                {!selectedPage.isHome && (
                  <button
                    type="button"
                    onClick={() => handleDeletePage(selectedPage.id)}
                    title={
                      selectedChildren.length > 0
                        ? `Verwijder pagina en ${selectedChildren.length} subpagina('s)`
                        : "Verwijder pagina"
                    }
                    className="p-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/10 transition shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Titel & Slug */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider opacity-75 mb-1">
                    Paginatitel
                  </label>
                  <input
                    type="text"
                    value={selectedPage.title}
                    onChange={(e) => handleUpdateSelected({ title: e.target.value })}
                    placeholder="Bijv. Diensten of Over mij"
                    className="w-full rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 px-3 py-2 text-sm font-bold text-[var(--text)] focus:outline-none focus:border-[var(--brand-primary-start)]"
                  />
                </div>

                {!selectedPage.isHome && (
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider opacity-75 mb-1">
                      URL-pad
                    </label>
                    <div className="flex items-center rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 px-3 py-2 text-xs font-mono">
                      <span className="opacity-55 select-none shrink-0">
                        {selectedPage.parentId
                          ? `${getFullPath(
                              pages.find((p) => p.id === selectedPage.parentId) || selectedPage,
                              pages
                            )}/`
                          : "/"}
                      </span>
                      <input
                        type="text"
                        value={selectedPage.slug}
                        onChange={(e) =>
                          handleUpdateSelected({ slug: slugifySegment(e.target.value) })
                        }
                        placeholder="pagina-naam"
                        className="w-full bg-transparent font-bold text-[var(--text)] focus:outline-none ml-0.5"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Niveau & Plaatsing */}
              {!selectedPage.isHome && (
                <div className="space-y-2.5 pt-2 border-t border-black/10 dark:border-white/10">
                  <label className="block text-[11px] font-black uppercase tracking-wider opacity-75">
                    Plek in de structuur
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateSelected({
                          parentId: null,
                          inMainNav: !selectedPage.inFooter ? true : selectedPage.inMainNav,
                        })
                      }
                      className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                        !selectedPage.parentId
                          ? "bg-gradient-brand text-[var(--on-primary)] border-transparent"
                          : "bg-[var(--surface)] border-black/15 dark:border-white/15 opacity-80 hover:opacity-100"
                      }`}
                    >
                      Hoofdpagina
                    </button>
                    <button
                      type="button"
                      disabled={selectedChildren.length > 0 || availableParents.length === 0}
                      onClick={() => {
                        const fallbackParent = availableParents[0]?.id ?? null;
                        if (fallbackParent) {
                          handleUpdateSelected({
                            parentId: fallbackParent,
                            inMainNav: false,
                          });
                        }
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        Boolean(selectedPage.parentId)
                          ? "bg-gradient-brand text-[var(--on-primary)] border-transparent"
                          : "bg-[var(--surface)] border-black/15 dark:border-white/15 opacity-80 hover:opacity-100"
                      }`}
                    >
                      Subpagina
                    </button>
                  </div>

                  {selectedChildren.length > 0 && (
                    <p className="text-[11px] opacity-65">
                      Deze pagina heeft {selectedChildren.length} subpagina{selectedChildren.length === 1 ? "" : "'s"} en blijft daarom een hoofdpagina.
                    </p>
                  )}

                  {selectedPage.parentId && (
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider opacity-70 mb-1">
                        Valt onder hoofdpagina
                      </label>
                      <select
                        value={selectedPage.parentId}
                        onChange={(e) => handleUpdateSelected({ parentId: e.target.value })}
                        className="w-full rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 px-3 py-2 text-xs font-bold text-[var(--text)] focus:outline-none focus:border-[var(--brand-primary-start)]"
                      >
                        {availableParents.map((parent) => (
                          <option key={parent.id} value={parent.id}>
                            {parent.title} ({getFullPath(parent, pages)})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    {!selectedPage.parentId && (
                      <label className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/15 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedPage.inMainNav}
                          onChange={(e) => handleUpdateSelected({ inMainNav: e.target.checked })}
                          className="accent-[var(--brand-primary-start)]"
                        />
                        <span>In hoofdmenu</span>
                      </label>
                    )}
                    <label className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/15 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPage.inFooter}
                        onChange={(e) => handleUpdateSelected({ inFooter: e.target.checked })}
                        className="accent-[var(--brand-primary-start)]"
                      />
                      <span>In footer</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Status */}
              <div className="pt-2 border-t border-black/10 dark:border-white/10">
                <label className="block text-[11px] font-black uppercase tracking-wider opacity-75 mb-1.5">
                  Status van deze pagina
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["idee", "tekst_nodig", "klaar"] as SitemapPageStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleUpdateSelected({ status: st })}
                      className={`py-1.5 px-2 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                        selectedPage.status === st
                          ? "bg-gradient-brand text-[var(--on-primary)] border-transparent"
                          : "bg-[var(--surface)] border-black/10 dark:border-white/15 opacity-80 hover:opacity-100"
                      }`}
                    >
                      {STATUS_META[st].short}
                    </button>
                  ))}
                </div>
              </div>

              {/* Doel & CTA */}
              <div className="space-y-3 pt-2 border-t border-black/10 dark:border-white/10">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider opacity-75 mb-1">
                    Doel van deze pagina
                  </label>
                  <textarea
                    rows={2}
                    value={selectedPage.goal}
                    onChange={(e) => handleUpdateSelected({ goal: e.target.value })}
                    placeholder="Wat moet de bezoeker hier begrijpen of doen?"
                    className="w-full rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 px-3 py-2 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--brand-primary-start)] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider opacity-75 mb-1">
                    Belangrijkste knop (CTA)
                  </label>
                  <input
                    type="text"
                    value={selectedPage.cta}
                    onChange={(e) => handleUpdateSelected({ cta: e.target.value })}
                    placeholder="Bijv. Plan een kennismaking"
                    className="w-full rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 px-3 py-2 text-xs font-bold text-[var(--text)] focus:outline-none focus:border-[var(--brand-primary-start)]"
                  />
                </div>
              </div>

              {/* Paginablokken */}
              <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-2">
                <label className="block text-[11px] font-black uppercase tracking-wider opacity-75">
                  Blokken op deze pagina ({selectedPage.sections.length})
                </label>

                <div className="flex flex-wrap gap-1.5">
                  {SECTION_PRESETS.map((sec) => {
                    const active = selectedPage.sections.includes(sec);
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => handleToggleSection(sec)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                          active
                            ? "bg-gradient-brand text-[var(--on-primary)] border-transparent font-extrabold"
                            : "bg-[var(--surface)] border-black/10 dark:border-white/15 opacity-75 hover:opacity-100"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {sec}
                      </button>
                    );
                  })}

                  {/* Eigen toegevoegde blokken tonen */}
                  {selectedPage.sections
                    .filter((s) => !SECTION_PRESETS.includes(s))
                    .map((customSec) => (
                      <button
                        key={customSec}
                        type="button"
                        onClick={() => handleToggleSection(customSec)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-gradient-brand text-[var(--on-primary)] border border-transparent cursor-pointer"
                        title="Klik om te verwijderen"
                      >
                        ✓ {customSec} ×
                      </button>
                    ))}
                </div>

                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    value={customSection}
                    onChange={(e) => setCustomSection(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomSection();
                      }
                    }}
                    placeholder="Eigen blok toevoegen..."
                    className="flex-1 rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 px-3 py-1.5 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--brand-primary-start)]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSection}
                    className="px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 text-xs font-extrabold hover:border-[var(--brand-primary-start)] transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Notities */}
              <div className="pt-2 border-t border-black/10 dark:border-white/10">
                <label className="block text-[11px] font-black uppercase tracking-wider opacity-75 mb-1">
                  Notities &amp; tekstideeën
                </label>
                <textarea
                  rows={2}
                  value={selectedPage.notes}
                  onChange={(e) => handleUpdateSelected({ notes: e.target.value })}
                  placeholder="Welke foto, prijs of boodschap hoort hier zeker op?"
                  className="w-full rounded-xl bg-[var(--surface)] border border-black/15 dark:border-white/15 px-3 py-2 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--brand-primary-start)] resize-none"
                />
              </div>

              {!selectedPage.isHome && !selectedPage.parentId && (
                <button
                  type="button"
                  onClick={() => handleAddSubPage(selectedPage.id)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[var(--surface)] border border-dashed border-black/20 dark:border-white/25 text-xs font-extrabold hover:border-[var(--brand-primary-start)] hover:text-brand-accent transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Subpagina toevoegen onder {selectedPage.title}</span>
                </button>
              )}
            </aside>
          )}
        </div>

        {/* 6. Afronden & Briefing Kaart */}
        <section className="bg-[var(--section-bg)] rounded-3xl p-5 sm:p-6 border border-black/10 dark:border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-soft text-brand-accent flex items-center justify-center shrink-0">
              {data.isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-black text-[var(--text)]">
                {data.isCompleted
                  ? "Jouw website-sitemap staat als een huis"
                  : "Klaar met je website-structuur?"}
              </h3>
              <p className="text-xs opacity-75 mt-0.5 leading-relaxed">
                Print je paginaplan als PDF voor jezelf of je webbouwer, of kopieer de tekst-briefing direct naar je AI-assistent samen met je schrijfstijl uit Hoofdstuk 3.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => commit({ isCompleted: !data.isCompleted })}
            className={`px-5 py-2.5 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 shrink-0 cursor-pointer ${
              data.isCompleted
                ? "bg-[var(--surface)] border border-black/15 dark:border-white/15 hover:border-[var(--brand-primary-start)]"
                : "bg-gradient-brand text-[var(--on-primary)] shadow-sm hover:brightness-105"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {data.isCompleted ? "Markeer als nog in bewerking" : "Markeer Hoofdstuk 5 als klaar"}
            </span>
          </button>
        </section>
      </div>
    </div>
  );
}
