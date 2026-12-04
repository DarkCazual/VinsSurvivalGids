"use client";

import React, { useState } from "react";
import { ToneOfVoiceData, ToneOfVoiceRule } from "./types";
import { buildToneOfVoicePrompt } from "./tonePromptBuilder";
import {
  MessageSquareText,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  Plus,
  Copy,
  Sparkles,
  ShieldAlert,
  BookOpen,
  FileText,
  Mail,
  Globe,
  Trash2,
  Bot,
} from "lucide-react";

interface SchrijfstijlToolProps {
  data: ToneOfVoiceData;
  companyName: string;
  sfeerWoorden?: string[];
  onChange: (updated: ToneOfVoiceData) => void;
  onNext: () => void;
  onBack: () => void;
}

const FORBIDDEN_SUGGESTIONS = [
  "ontzorgen",
  "naadloos",
  "transformatie",
  "essentieel",
  "cruciaal",
  "unieke beleving",
  "deliverables",
  "synergie",
  "touchpoints",
  "hoogwaardig",
  "passie",
  "in het hedendaagse digitale landschap",
];

const RULE_TEMPLATES: { label: string; rule: ToneOfVoiceRule }[] = [
  {
    label: "Geen Engelse jeukwoorden",
    rule: {
      niet: "Wij leveren heldere deliverables met maximale synergie op alle touchpoints.",
      wel: "We spreken duidelijke resultaten af en houden kort contact.",
    },
  },
  {
    label: "Actief i.p.v. passief",
    rule: {
      niet: "Er kan door ons een vrijblijvende offerte worden opgesteld.",
      wel: "We sturen je direct een duidelijke prijs.",
    },
  },
  {
    label: "Concreet i.p.v. vaag (Café De Beer)",
    rule: {
      niet: "Wij ontzorgen onze gewaardeerde gasten met een unieke, hoogwaardige koffie-beleving op maat.",
      wel: "Geen vage bonenpraat. Gewoon de beste koffie, vers gebrand en sterk ingeschonken.",
    },
  },
];

function getLiveVoicePreview(
  tone: ToneOfVoiceData,
  companyName: string,
  channel: "website" | "email"
): { heading: string; body: string } {
  const brand = companyName?.trim() || "Jouw Onderneming";
  const key = `${tone.addressing}_${tone.lengthStyle}_${tone.humorStyle}` as const;

  if (channel === "website") {
    const map: Record<string, { heading: string; body: string }> = {
      je_kort_humor: {
        heading: `Geen ingewikkeld gedoe bij ${brand}.`,
        body: `Geen vage beloftes of dikke rapporten waar niemand tijd voor heeft. Bij ${brand} pakken we het gewoon slim en direct aan. Bel ons, drink een kop koffie mee en we gaan aan de slag.`,
      },
      je_kort_zakelijk: {
        heading: `Helder vakwerk bij ${brand}.`,
        body: `${brand} levert duidelijke afspraken en meetbaar resultaat. Je weet vooraf precies wat we doen, wanneer het af is en wat het kost. Neem direct contact op voor een concreet voorstel.`,
      },
      je_uitgebreid_humor: {
        heading: `Welkom bij ${brand}. Fijn dat je er bent.`,
        body: `Laten we eerlijk zijn: het internet staat al vol met dure woorden waar je weinig aan hebt. Daarom leggen we je bij ${brand} liever rustig en in gewone taal uit hoe we werken, welke stappen logisch zijn en waar je op moet letten. Zo maak je zonder stress de juiste keuze.`,
      },
      je_uitgebreid_zakelijk: {
        heading: `Doordacht advies en vakmanschap bij ${brand}.`,
        body: `Een goed resultaat begint met een duidelijke voorbereiding. Bij ${brand} nemen we de tijd om jouw situatie eerst goed te begrijpen. Daarna werken we samen een helder stappenplan uit, zodat je bij elke beslissing precies weet waar je aan toe bent.`,
      },
      u_kort_humor: {
        heading: `Nuchter vakmanschap bij ${brand}.`,
        body: `Geen dikke mappen met ingewikkelde vaktermen, daar heeft u waarschijnlijk betere dingen voor te doen. Bij ${brand} houden we het helder, persoonlijk en direct. Neemt u gerust contact op voor een korte kennismaking.`,
      },
      u_kort_zakelijk: {
        heading: `Betrouwbare expertise van ${brand}.`,
        body: `${brand} staat voor heldere afspraken, hoge kwaliteit en een strakke uitvoering. U ontvangt vooraf een duidelijk overzicht van planning en kosten. Plan direct een kennismakingsgesprek in.`,
      },
      u_uitgebreid_humor: {
        heading: `Welkom bij ${brand}. We houden het graag overzichtelijk.`,
        body: `U merkt waarschijnlijk vaker dat eenvoudige zaken onnodig ingewikkeld worden gemaakt. Bij ${brand} doen we het graag andersom. We nemen rustig de tijd om uw vragen door te spreken en leggen elke stap in begrijpelijke taal uit, zodat u met een gerust gevoel beslist.`,
      },
      u_uitgebreid_zakelijk: {
        heading: `Zorgvuldige begeleiding door ${brand}.`,
        body: `Elke organisatie vraagt om een weloverwogen aanpak. Bij ${brand} starten we altijd met een grondige inventarisatie van uw doelen en randvoorwaarden. Op basis daarvan ontvangt u een transparant advies en een helder tijdspad voor de uitvoering.`,
      },
    };
    return map[key] || map.je_kort_humor;
  }

  // E-mail voorbeeld naar klant
  const emailMap: Record<string, { heading: string; body: string }> = {
    je_kort_humor: {
      heading: "Onderwerp: Je voorstel ligt klaar",
      body: `Hoi Sam,\n\nZoals beloofd: hier is het voorstel van ${brand}. Geen kleine lettertjes van vier pagina's, maar gewoon helder wat we doen en wat het kost. Laat maar weten of je wilt starten, dan zetten we het in de agenda.\n\nGroet, ${brand}`,
    },
    je_kort_zakelijk: {
      heading: "Onderwerp: Offerte en planning",
      body: `Hoi Sam,\n\nIn de bijlage vind je het voorstel van ${brand} met daarin de exacte werkzaamheden, de planning en de prijs. Heb je nog vragen? Stuur gerust een bericht of bel even.\n\nMet vriendelijke groet, ${brand}`,
    },
    je_uitgebreid_humor: {
      heading: "Onderwerp: Alles rustig op een rij voor jouw project",
      body: `Hoi Sam,\n\nGoed om je gisteren te spreken. Ik heb alles wat we bespraken even netjes voor je uitgeschreven, zonder vage termen. In het voorstel zie je per stap wat we doen, waarom we die volgorde kiezen en wat je van ons mag verwachten. Lees het rustig door met een kop koffie erbij, dan hoor ik daarna graag wat je ervan vindt.\n\nGroet, ${brand}`,
    },
    je_uitgebreid_zakelijk: {
      heading: "Onderwerp: Uitwerking gesprek en voorstel",
      body: `Hoi Sam,\n\nBedankt voor het prettige gesprek van gisteren. Op basis van jouw doelen hebben we bij ${brand} een passend plan uitgewerkt. In de bijlage vind je de aanpak per fase, de verwachte doorlooptijd en de investering. Neem het op je gemak door; we lichten het graag persoonlijk toe.\n\nMet vriendelijke groet, ${brand}`,
    },
    u_kort_humor: {
      heading: "Onderwerp: Uw voorstel staat klaar",
      body: `Beste heer/mevrouw De Vries,\n\nZoals afgesproken sturen we u direct het voorstel van ${brand}. Kort, overzichtelijk en zonder onnodige bijlagen. Laat u gerust weten of we dit zo voor u in gang mogen zetten.\n\nMet vriendelijke groet, ${brand}`,
    },
    u_kort_zakelijk: {
      heading: "Onderwerp: Offerte en planning",
      body: `Geachte heer/mevrouw De Vries,\n\nBijgaand ontvangt u het voorstel van ${brand}, inclusief de overeengekomen werkzaamheden, planning en tarieven. Mocht u nog vragen hebben, dan staan wij u graag te woord.\n\nMet vriendelijke groet, ${brand}`,
    },
    u_uitgebreid_humor: {
      heading: "Onderwerp: Ons gesprek overzichtelijk uitgewerkt",
      body: `Beste heer/mevrouw De Vries,\n\nHartelijk dank voor het fijne gesprek. Wij geloven dat een goed voorstel geen puzzel hoeft te zijn. Daarom hebben we bij ${brand} elke stap helder voor u uitgewerkt, inclusief de redenen achter onze keuzes en een duidelijke planning. Neemt u het gerust op uw gemak door.\n\nMet vriendelijke groet, ${brand}`,
    },
    u_uitgebreid_zakelijk: {
      heading: "Onderwerp: Samenvatting en voorstel tot samenwerking",
      body: `Geachte heer/mevrouw De Vries,\n\nHartelijk dank voor uw tijd tijdens ons kennismakingsgesprek. In de bijlage treft u een uitgebreide uitwerking aan van onze voorgestelde aanpak bij ${brand}, voorzien van een fasering, verwachte oplevermomenten en een transparante begroting. Wij bespreken dit graag in een kort vervolggesprek met u door.\n\nMet vriendelijke groet, ${brand}`,
    },
  };
  return emailMap[key] || emailMap.je_kort_humor;
}

export function SchrijfstijlTool({
  data,
  companyName,
  sfeerWoorden = [],
  onChange,
  onNext,
  onBack,
}: SchrijfstijlToolProps) {
  const [showBookGuide, setShowBookGuide] = useState(false);
  const [newWord, setNewWord] = useState("");
  const [previewChannel, setPreviewChannel] = useState<"website" | "email">("website");
  const [promptMode, setPromptMode] = useState<"project" | "redactie">("project");
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const update = (patch: Partial<ToneOfVoiceData>) => {
    onChange({
      ...data,
      ...patch,
    });
  };

  const addForbiddenWord = (raw: string) => {
    const clean = raw.trim().toLowerCase();
    if (!clean) return;
    if (data.forbiddenWords.some((w) => w.toLowerCase() === clean)) {
      setNewWord("");
      return;
    }
    update({ forbiddenWords: [...data.forbiddenWords, clean] });
    setNewWord("");
  };

  const removeForbiddenWord = (word: string) => {
    update({
      forbiddenWords: data.forbiddenWords.filter((w) => w !== word),
    });
  };

  const updateRule = (idx: number, field: keyof ToneOfVoiceRule, value: string) => {
    const next = data.rules.map((r, i) => (i === idx ? { ...r, [field]: value } : r));
    update({ rules: next });
  };

  const addRule = (rule: ToneOfVoiceRule = { niet: "", wel: "" }) => {
    update({ rules: [...data.rules, rule] });
  };

  const removeRule = (idx: number) => {
    update({ rules: data.rules.filter((_, i) => i !== idx) });
  };

  const generatedPrompt = buildToneOfVoicePrompt(data, companyName, {
    sfeerWoorden,
    mode: promptMode,
  });

  const livePreview = getLiveVoicePreview(data, companyName, previewChannel);

  const handleCopyPrompt = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(generatedPrompt).catch(() => {});
    }
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2400);
  };

  const handleConfirm = () => {
    onChange({
      ...data,
      isConfirmed: true,
    });
    onNext();
  };

  return (
    <div className="space-y-7 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-brand-banner border-2 border-brand-soft rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-on-dark block mb-1">
              Stap 6 • Hoofdstuk 3: Schrijfstijl (Tone of Voice)
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Hoe praat jouw merk?
            </h1>
            <p className="opacity-85 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Je schrijfstijl hoort net zo goed bij je huisstijl als je logo. Maak hier de drie keuzes
              uit het boek, leg je &ldquo;Zo wel / Zo niet&rdquo;-regels vast en krijg direct een
              waterdichte AI-prompt op maat terug.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowBookGuide(!showBookGuide)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-banner-pill hover:opacity-90 border text-xs font-bold transition-all text-brand-on-dark shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{showBookGuide ? "Verberg uitleg & Café De Beer" : "Boekregels & Café De Beer"}</span>
            {showBookGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Uitklapbare boek-uitleg: ChatGPT-valkuilen + rolverdeling + Café De Beer */}
        {showBookGuide && (
          <div className="mt-5 pt-5 border-t border-current/15 grid md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-black/25 text-white space-y-2">
              <span className="font-extrabold uppercase tracking-wider text-[11px] flex items-center gap-1.5 text-amber-300">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                3 kenmerken van ChatGPT-teksten
              </span>
              <ul className="space-y-1.5 opacity-90 list-disc pl-4 leading-relaxed">
                <li>
                  <strong>Overmatig denkstreepjes-gebruik (–):</strong> elke zin halverwege afbreken
                  voor een geforceerde nadruk.
                </li>
                <li>
                  <strong>Ritmes van drie:</strong> standaardpatronen zoals &ldquo;Niet omdat... Niet
                  omdat... Maar omdat...&rdquo;.
                </li>
                <li>
                  <strong>Afgezaagde marketingwoorden:</strong> <em>naadloos, transformatie, essentieel,
                  cruciaal, ontzorgen</em>.
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-black/25 text-white space-y-2">
              <span className="font-extrabold uppercase tracking-wider text-[11px] flex items-center gap-1.5 text-amber-300">
                <Bot className="w-4 h-4 shrink-0" />
                Jij bent auteur, AI is redacteur
              </span>
              <ol className="space-y-1.5 opacity-90 list-decimal pl-4 leading-relaxed">
                <li>
                  <strong>Maak een vast project aan</strong> in ChatGPT, Claude of Gemini en plak jouw
                  prompt + 2 of 3 eigen teksten erin.
                </li>
                <li>
                  <strong>Typ altijd eerst zelf je kern uit:</strong> ruwe gedachten of een spraakmemo,
                  zonder je druk te maken om spelling.
                </li>
                <li>
                  <strong>Lees hardop na en herschrijf zelf:</strong> gum de wolligheid weg tot het
                  klinkt zoals jij echt praat.
                </li>
              </ol>
            </div>

            <div className="p-4 rounded-xl bg-black/25 text-white space-y-2">
              <span className="font-extrabold uppercase tracking-wider text-[11px] flex items-center gap-1.5 text-amber-300">
                <BookOpen className="w-4 h-4 shrink-0" />
                Casus: Café De Beer
              </span>
              <div className="space-y-2 leading-relaxed">
                <div className="p-2.5 rounded-lg bg-rose-500/20 border border-rose-400/30">
                  <strong className="text-rose-200 block text-[10px] uppercase">Zo niet:</strong>
                  <span className="opacity-90">
                    &ldquo;Wij ontzorgen onze gewaardeerde gasten graag met een unieke, hoogwaardige
                    koffie-beleving op maat.&rdquo;
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-500/20 border border-emerald-400/30">
                  <strong className="text-emerald-200 block text-[10px] uppercase">Zo wel:</strong>
                  <span className="opacity-90">
                    &ldquo;Geen ingewikkelde menukaarten of vage bonenpraat. Gewoon de beste koffie, vers
                    gebrand en sterk ingeschonken.&rdquo;
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Werkruimte: Links keuzes & regels (7 cols) | Rechts live stem & AI-prompt (5 cols, sticky) */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LINKERKOLOM */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. De drie vragen om je stem te bepalen */}
          <div className="bg-[var(--section-bg)] p-5 sm:p-6 rounded-2xl border border-black/10 dark:border-white/15 shadow-sm space-y-5">
            <div>
              <h2 className="text-base font-black text-[var(--text)]">
                1. Drie vragen om jouw merkstem te bepalen
              </h2>
              <p className="text-xs opacity-80 mt-0.5">
                Je hoeft geen taalkundige te zijn. Maak deze drie duidelijke keuzes en houd je daar overal aan vast.
              </p>
            </div>

            {/* Vraag 1: Formeel of Informeel */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-brand-accent block">
                Vraag 1: Formeel of Informeel?
              </label>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => update({ addressing: "je" })}
                  className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    data.addressing === "je"
                      ? "border-[var(--brand-primary-start)] bg-brand-soft shadow-sm"
                      : "border-black/10 dark:border-white/15 bg-[var(--surface)] hover:border-[var(--brand-primary-start)]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-sm text-[var(--text)]">Informeel (&lsquo;je&rsquo;)</span>
                    {data.addressing === "je" && <Check className="w-4 h-4 text-brand-accent shrink-0" />}
                  </div>
                  <p className="text-[11px] opacity-80 mt-1 leading-relaxed">
                    Persoonlijk, direct en toegankelijk. In 90% van de gevallen de sterkste keuze.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => update({ addressing: "u" })}
                  className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    data.addressing === "u"
                      ? "border-[var(--brand-primary-start)] bg-brand-soft shadow-sm"
                      : "border-black/10 dark:border-white/15 bg-[var(--surface)] hover:border-[var(--brand-primary-start)]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-sm text-[var(--text)]">Formeel (&lsquo;u&rsquo;)</span>
                    {data.addressing === "u" && <Check className="w-4 h-4 text-brand-accent shrink-0" />}
                  </div>
                  <p className="text-[11px] opacity-80 mt-1 leading-relaxed">
                    Gepaste afstand, bijvoorbeeld voor notarissen, financiële directies of formele sectoren.
                  </p>
                </button>
              </div>
            </div>

            {/* Vraag 2: Kort en krachtig vs Uitgebreid en adviserend */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-brand-accent block">
                Vraag 2: Kort en krachtig of uitgebreid en adviserend?
              </label>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => update({ lengthStyle: "kort" })}
                  className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    data.lengthStyle === "kort"
                      ? "border-[var(--brand-primary-start)] bg-brand-soft shadow-sm"
                      : "border-black/10 dark:border-white/15 bg-[var(--surface)] hover:border-[var(--brand-primary-start)]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-sm text-[var(--text)]">Kort en krachtig</span>
                    {data.lengthStyle === "kort" && <Check className="w-4 h-4 text-brand-accent shrink-0" />}
                  </div>
                  <p className="text-[11px] opacity-80 mt-1 leading-relaxed">
                    Directe klappen, korte zinnen en no-nonsense zonder omwegen.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => update({ lengthStyle: "uitgebreid" })}
                  className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    data.lengthStyle === "uitgebreid"
                      ? "border-[var(--brand-primary-start)] bg-brand-soft shadow-sm"
                      : "border-black/10 dark:border-white/15 bg-[var(--surface)] hover:border-[var(--brand-primary-start)]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-sm text-[var(--text)]">Uitgebreid en adviserend</span>
                    {data.lengthStyle === "uitgebreid" && <Check className="w-4 h-4 text-brand-accent shrink-0" />}
                  </div>
                  <p className="text-[11px] opacity-80 mt-1 leading-relaxed">
                    Neem de lezer rustig mee in een duidelijk, volledig verhaal met context.
                  </p>
                </button>
              </div>
            </div>

            {/* Vraag 3: Humor en relativering vs Strak en autoritair */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-brand-accent block">
                Vraag 3: Humor en relativering of strak en autoritair?
              </label>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => update({ humorStyle: "humor" })}
                  className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    data.humorStyle === "humor"
                      ? "border-[var(--brand-primary-start)] bg-brand-soft shadow-sm"
                      : "border-black/10 dark:border-white/15 bg-[var(--surface)] hover:border-[var(--brand-primary-start)]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-sm text-[var(--text)]">Humor en relativering</span>
                    {data.humorStyle === "humor" && <Check className="w-4 h-4 text-brand-accent shrink-0" />}
                  </div>
                  <p className="text-[11px] opacity-80 mt-1 leading-relaxed">
                    Menselijk, nuchter en ruimte voor een gepaste knipoog zonder flauw te worden.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => update({ humorStyle: "zakelijk" })}
                  className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    data.humorStyle === "zakelijk"
                      ? "border-[var(--brand-primary-start)] bg-brand-soft shadow-sm"
                      : "border-black/10 dark:border-white/15 bg-[var(--surface)] hover:border-[var(--brand-primary-start)]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-sm text-[var(--text)]">Strak en autoritair</span>
                    {data.humorStyle === "zakelijk" && <Check className="w-4 h-4 text-brand-accent shrink-0" />}
                  </div>
                  <p className="text-[11px] opacity-80 mt-1 leading-relaxed">
                    Strikt zakelijk, vakinhoudelijk en serieus zonder luchtige zijsporen.
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* 2. Anti-ChatGPT Filter & Verboden Woorden */}
          <div className="bg-[var(--section-bg)] p-5 sm:p-6 rounded-2xl border border-black/10 dark:border-white/15 shadow-sm space-y-5">
            <div>
              <h2 className="text-base font-black text-[var(--text)]">
                2. Anti-ChatGPT Filter &amp; Verboden Woorden
              </h2>
              <p className="text-xs opacity-80 mt-0.5">
                Zet deze grenzen vast zodat AI jouw teksten nooit verandert in herkenbare kantoortaal of holle marketingpraat.
              </p>
            </div>

            <div className="space-y-2">
              {[
                {
                  key: "banEmDashes" as const,
                  title: "Geen overmatige denkstreepjes (–)",
                  desc: "Breek zinnen niet steeds halverwege af. Gebruik gewoon punten, komma's of een dubbele punt.",
                },
                {
                  key: "banRuleOfThree" as const,
                  title: "Geen AI-ritmes van drie",
                  desc: "Verbied standaardpatronen zoals 'Niet omdat... Niet omdat... Maar omdat...'.",
                },
                {
                  key: "banMarketingBuzzwords" as const,
                  title: "Geen afgezaagde marketingwoorden",
                  desc: "Geen naadloos, transformatie, essentieel, cruciaal, ontzorgen of unieke beleving.",
                },
                {
                  key: "banPassiveVoice" as const,
                  title: "Geen passief taalgebruik",
                  desc: "Niet 'Er kan door ons een offerte worden opgesteld', maar 'We sturen je direct een prijs'.",
                },
                {
                  key: "banEnglishBuzzwords" as const,
                  title: "Geen Engelse jeukwoorden",
                  desc: "Geen deliverables, synergie of touchpoints, maar gewoon resultaat en afspraken.",
                },
              ].map((item) => {
                const active = data[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => update({ [item.key]: !active })}
                    className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                      active
                        ? "border-[var(--brand-primary-start)] bg-brand-soft"
                        : "border-black/10 dark:border-white/15 bg-[var(--surface)] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                        active
                          ? "bg-gradient-brand text-[var(--on-primary)] border-transparent"
                          : "border-black/25 dark:border-white/25"
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <div>
                      <span className="font-bold text-xs text-[var(--text)] block">{item.title}</span>
                      <span className="text-[11px] opacity-80 leading-snug block mt-0.5">{item.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Vrije verboden woordenlijst */}
            <div className="pt-3 border-t border-black/10 dark:border-white/15 space-y-3">
              <label className="text-xs font-extrabold uppercase tracking-wider text-brand-accent block">
                Jouw verboden woordenlijst ({data.forbiddenWords.length})
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addForbiddenWord(newWord);
                    }
                  }}
                  placeholder="Typ een jeukwoord (bijv. passie, maatwerk, ontzorgen)..."
                  className="flex-1 px-3 py-2 rounded-xl border border-black/15 dark:border-white/20 bg-[var(--surface)] text-xs text-[var(--text)] focus:outline-none focus:border-[var(--brand-primary-start)]"
                />
                <button
                  type="button"
                  onClick={() => addForbiddenWord(newWord)}
                  className="px-4 py-2 rounded-xl bg-gradient-brand text-[var(--on-primary)] text-xs font-black flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Toevoegen</span>
                </button>
              </div>

              {data.forbiddenWords.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {data.forbiddenWords.map((word) => (
                    <span
                      key={word}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-black/15 dark:border-white/20 text-xs font-bold text-[var(--text)]"
                    >
                      <span>{word}</span>
                      <button
                        type="button"
                        onClick={() => removeForbiddenWord(word)}
                        aria-label={`Verwijder ${word}`}
                        className="opacity-60 hover:opacity-100 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 items-center pt-1">
                <span className="text-[10px] font-bold uppercase opacity-65 mr-1">Klik om toe te voegen:</span>
                {FORBIDDEN_SUGGESTIONS.filter(
                  (s) => !data.forbiddenWords.some((w) => w.toLowerCase() === s.toLowerCase())
                )
                  .slice(0, 7)
                  .map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => addForbiddenWord(suggestion)}
                      className="px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10 hover:border-[var(--brand-primary-start)] border border-transparent text-[10px] font-semibold transition cursor-pointer"
                    >
                      + {suggestion}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* 3. Zo wel / Zo niet lijst */}
          <div className="bg-[var(--section-bg)] p-5 sm:p-6 rounded-2xl border border-black/10 dark:border-white/15 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-[var(--text)]">
                  3. Jouw &ldquo;Zo wel / Zo niet&rdquo; voorbeelden
                </h2>
                <p className="text-xs opacity-80 mt-0.5">
                  De makkelijkste manier om je schrijfstijl vast te leggen is door één fout voorbeeld naast één goed voorbeeld te zetten.
                </p>
              </div>
              <button
                type="button"
                onClick={() => addRule()}
                className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-gradient-brand text-[var(--on-primary)] text-xs font-black flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nieuwe regel</span>
              </button>
            </div>

            {/* Sjablonen uit het boek */}
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-[10px] font-bold uppercase opacity-65 mr-1">Voorbeelden uit het boek:</span>
              {RULE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => addRule(tpl.rule)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/15 hover:border-[var(--brand-primary-start)] text-[11px] font-bold transition cursor-pointer"
                >
                  + {tpl.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {data.rules.map((rule, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/15 space-y-3 relative"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-70">
                      Voorbeeldregel {idx + 1}
                    </span>
                    {data.rules.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRule(idx)}
                        aria-label="Verwijder voorbeeldregel"
                        className="p-1 rounded-lg opacity-60 hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-300 flex items-center gap-1">
                        <X className="w-3 h-3" /> Zo niet (fout)
                      </label>
                      <textarea
                        rows={2}
                        value={rule.niet}
                        onChange={(e) => updateRule(idx, "niet", e.target.value)}
                        placeholder="Bijv. Wij ontzorgen u graag met maatwerkoplossingen..."
                        className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/20 bg-[var(--section-bg)] text-xs text-[var(--text)] focus:outline-none focus:border-[var(--brand-primary-start)] resize-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Zo wel (jouw stem)
                      </label>
                      <textarea
                        rows={2}
                        value={rule.wel}
                        onChange={(e) => updateRule(idx, "wel", e.target.value)}
                        placeholder="Bijv. We regelen het direct en duidelijk voor je..."
                        className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/20 bg-[var(--section-bg)] text-xs text-[var(--text)] focus:outline-none focus:border-[var(--brand-primary-start)] resize-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Eigen voorbeeldtekst (Stap 1 uit het boek: Voed AI met jouw eigen teksten) */}
          <div className="bg-[var(--section-bg)] p-5 sm:p-6 rounded-2xl border border-black/10 dark:border-white/15 shadow-sm space-y-3">
            <div>
              <h2 className="text-base font-black text-[var(--text)]">
                4. Optioneel: plak een eigen tekst (voor nog scherpere AI-resultaten)
              </h2>
              <p className="text-xs opacity-80 mt-0.5 leading-relaxed">
                Plak hier 1 of 2 alinea&apos;s die jij zelf schreef (een klantmail, LinkedIn-bericht of stukje website). We nemen deze automatisch op in jouw AI-prompt zodat ChatGPT, Gemini of Claude jouw echte zinsbouw overneemt.
              </p>
            </div>
            <textarea
              rows={4}
              value={data.sampleText}
              onChange={(e) => update({ sampleText: e.target.value })}
              placeholder="Plak hier optioneel een korte tekst die precies klinkt zoals jij zelf praat en schrijft..."
              className="w-full p-3.5 rounded-xl border border-black/15 dark:border-white/20 bg-[var(--surface)] text-xs text-[var(--text)] leading-relaxed focus:outline-none focus:border-[var(--brand-primary-start)]"
            />
          </div>
        </div>

        {/* RECHTERKOLOM (STICKY): Live Stem-Voorbeeld + Waterdichte AI-Prompt */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          {/* Blok A: Live Stem-Voorbeeld */}
          <div className="bg-[var(--section-bg)] p-5 rounded-2xl border border-black/10 dark:border-white/15 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-[var(--text)] flex items-center gap-1.5">
                <MessageSquareText className="w-4 h-4 text-brand-accent" />
                <span>Live voorbeeld van jouw stem</span>
              </span>

              <div className="inline-flex rounded-lg p-0.5 bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/15 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewChannel("website")}
                  className={`px-2 py-1 rounded-md flex items-center gap-1 transition cursor-pointer ${
                    previewChannel === "website"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                      : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <Globe className="w-3 h-3" />
                  <span>Website</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewChannel("email")}
                  className={`px-2 py-1 rounded-md flex items-center gap-1 transition cursor-pointer ${
                    previewChannel === "email"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                      : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <Mail className="w-3 h-3" />
                  <span>E-mail</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/15 space-y-2">
              <div className="flex flex-wrap gap-1.5 pb-1">
                <span className="px-2 py-0.5 rounded-md bg-brand-soft text-brand-accent text-[10px] font-extrabold uppercase">
                  {data.addressing === "je" ? "Je / jou" : "U / uw"}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-brand-soft text-brand-accent text-[10px] font-extrabold uppercase">
                  {data.lengthStyle === "kort" ? "Kort & krachtig" : "Uitgebreid & adviserend"}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-brand-soft text-brand-accent text-[10px] font-extrabold uppercase">
                  {data.humorStyle === "humor" ? "Met knipoog" : "Strak zakelijk"}
                </span>
              </div>

              <h3 className="font-black text-sm text-[var(--text)] leading-snug">
                {livePreview.heading}
              </h3>
              <p className="text-xs opacity-85 leading-relaxed whitespace-pre-line text-[var(--text)]">
                {livePreview.body}
              </p>
            </div>
          </div>

          {/* Blok B: Waterdichte AI-Prompt op Maat */}
          <div className="bg-[var(--section-bg)] p-5 rounded-2xl border-2 border-brand-soft shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-brand-accent flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Jouw AI-Prompt op Maat
                </span>
                <h3 className="text-sm font-black text-[var(--text)] mt-0.5">
                  Klaar voor ChatGPT, Claude of Gemini
                </h3>
              </div>
            </div>

            {/* Modus switch: Vast Project vs Snelle redactie */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/15 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setPromptMode("project")}
                className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  promptMode === "project"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-xs font-black"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Project-instructie</span>
              </button>
              <button
                type="button"
                onClick={() => setPromptMode("redactie")}
                className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  promptMode === "redactie"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-xs font-black"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Ruwe tekst opschonen</span>
              </button>
            </div>

            <pre className="p-3.5 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/15 text-[11px] font-mono leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto text-[var(--text)]">
              {generatedPrompt}
            </pre>

            <button
              type="button"
              onClick={handleCopyPrompt}
              className="w-full py-3 px-4 rounded-xl bg-gradient-brand text-[var(--on-primary)] font-black text-xs uppercase tracking-wider shadow-md hover:brightness-105 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedPrompt ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>AI-Prompt gekopieerd naar klembord</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Kopieer mijn AI-Prompt</span>
                </>
              )}
            </button>

            {/* Vaste 3-stappen werkvolgorde uit het boek */}
            <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/15 space-y-1.5 text-[11px]">
              <strong className="font-extrabold text-[var(--text)] block uppercase tracking-wider text-[10px]">
                De gouden volgorde voor AI-teksten:
              </strong>
              <ol className="list-decimal pl-4 space-y-1 opacity-85 leading-snug">
                <li>Schrijf altijd eerst zelf in eigen woorden wat je wilt zeggen.</li>
                <li>Laat AI het puur opschonen en structureren met bovenstaande prompt.</li>
                <li>Lees hardop voor en herschrijf het zelf tot het echt klinkt zoals jij.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Navigatie Knoppen */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-black/10 dark:border-white/15">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl border border-black/15 dark:border-white/20 text-xs font-bold text-[var(--text)] cursor-pointer"
        >
          ← Terug naar Fotografie &amp; Patronen
        </button>

        <button
          type="button"
          onClick={handleConfirm}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-brand text-[var(--on-primary)] font-black text-xs uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Bevestig Schrijfstijl &amp; Naar Huisstijldocument</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
