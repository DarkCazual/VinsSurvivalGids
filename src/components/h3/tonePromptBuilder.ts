import { ToneOfVoiceData } from "./types";

/**
 * Genereert een waterdichte, direct bruikbare AI-prompt op maat voor ChatGPT,
 * Claude of Gemini op basis van de keuzes uit Stap 6 (Schrijfstijl / Tone of Voice).
 */
export function buildToneOfVoicePrompt(
  tone: ToneOfVoiceData,
  companyName: string,
  options?: {
    sfeerWoorden?: string[];
    mode?: "project" | "redactie";
  }
): string {
  const brand = companyName?.trim() || "mijn bedrijf";
  const sfeer = (options?.sfeerWoorden || []).filter(Boolean);
  const mode = options?.mode || "project";

  const addressingRule =
    tone.addressing === "je"
      ? "Spreek de lezer altijd aan met 'je' en 'jouw' (nooit 'u')."
      : "Spreek de lezer consequent en respectvol aan met 'u' en 'uw' (nooit 'je').";

  const lengthRule =
    tone.lengthStyle === "kort"
      ? "Schrijf kort, krachtig en direct (no-nonsense). Korte zinnen, direct naar de kern en geen onnodige opvulling."
      : "Schrijf rustig, uitgebreid en adviserend. Neem de lezer stap voor stap mee en leg rustig uit waarom iets werkt.";

  const humorRule =
    tone.humorStyle === "humor"
      ? "Houd de toon menselijk, nuchter en toegankelijk. Ruimte voor lichte relativering of een gepaste knipoog mag, maar blijf geloofwaardig."
      : "Blijf strak zakelijk, deskundig en vakinhoudelijk. Geen grapjes of luchtige zijsporen.";

  const guardrails: string[] = [];
  if (tone.banEmDashes) {
    guardrails.push(
      "Gebruik GEEN overmatige denkstreepjes (– of —). Breek zinnen niet halverwege af voor een kunstmatige nadruk; gebruik gewoon een punt, komma of dubbele punt."
    );
  }
  if (tone.banRuleOfThree) {
    guardrails.push(
      "Gebruik GEEN standaard AI-ritmes of opsommingen van drie (zoals 'Niet omdat... Niet omdat... Maar omdat...')."
    );
  }
  if (tone.banMarketingBuzzwords) {
    guardrails.push(
      "Vermijd afgezaagde marketingtaal en lege superlatieven (zoals 'naadloos', 'transformatie', 'essentieel', 'cruciaal', 'ontzorgen', 'unieke beleving' en 'in het hedendaagse digitale landschap'). Laat liever concreet zien waarom iets goed is."
    );
  }
  if (tone.banPassiveVoice) {
    guardrails.push(
      "Schrijf actief, nooit passief (niet 'er wordt door ons gewerkt aan', maar 'wij werken aan')."
    );
  }
  if (tone.banEnglishBuzzwords) {
    guardrails.push(
      "Gebruik geen Engelse jeukwoorden (zoals 'deliverables', 'synergie', 'touchpoints' of 'mindset'), maar gewoon helder Nederlands ('resultaat', 'afspraken', 'contactmomenten')."
    );
  }
  if (tone.forbiddenWords.length > 0) {
    guardrails.push(
      `Verboden woorden die nooit mogen voorkomen: ${tone.forbiddenWords.join(", ")}.`
    );
  }

  const validRules = tone.rules.filter((r) => r.niet.trim() || r.wel.trim());
  const rulesBlock =
    validRules.length > 0
      ? [
          "ZO WEL / ZO NIET VOORBEELDEN:",
          ...validRules.map(
            (r) =>
              `- NIET: "${r.niet.trim()}"\n  WEL:  "${r.wel.trim()}"`
          ),
        ].join("\n")
      : "";

  const sampleBlock = tone.sampleText.trim()
    ? [
        "VOORBEELDTEKST IN MIJN EIGEN SCHRIJFSTIJL:",
        "Analyseer eerst de schrijfstijl, zinsbouw, woordkeus en toon van onderstaande tekst die ik zelf heb geschreven en neem deze stijl nauwkeurig over:",
        '"""',
        tone.sampleText.trim(),
        '"""',
      ].join("\n")
    : "";

  const intro =
    mode === "project"
      ? `ROLVERDELING: Ik ben de auteur voor ${brand}, jij bent mijn redacteur. Bedenk geen holle marketingpraat en verzin geen feiten. Gebruik deze vaste schrijfstijlregels voor al mijn teksten (website, e-mails, offertes en social media):`
      : `Hieronder staat mijn ruwe tekst voor ${brand}. Herstructureer dit tot een goed lopend verhaal en controleer op spelling en grammatica, maar behoud strikt mijn eigen stem en onderstaande schrijfstijlregels:`;

  const sections = [
    intro,
    "",
    `MERKSTEM VAN ${brand.toUpperCase()}:`,
    `- Aanspreekvorm: ${addressingRule}`,
    `- Zinslengte & opbouw: ${lengthRule}`,
    `- Toon & karakter: ${humorRule}`,
    sfeer.length > 0 ? `- Kernwaarden / sfeerwoorden: ${sfeer.join(", ")}.` : "",
    "",
    guardrails.length > 0
      ? ["STRIKTE SCHRIJFREGELS (ANTI-AI-WOLLIGHEID):", ...guardrails.map((g) => `- ${g}`)].join("\n")
      : "",
    rulesBlock ? `\n${rulesBlock}` : "",
    sampleBlock ? `\n${sampleBlock}` : "",
    "",
    mode === "project"
      ? "WERKWIJZE: Zodra ik je een ruwe tekst, spraakmemo of losse steekwoorden geef, trek je alleen de structuur, spelling en grammatica strak in bovenstaande stijl. Bevestig eerst kort dat je deze schrijfstijl hebt begrepen."
      : "MIJN RUWE TEKST:\n[Plak hier jouw eigen ruwe tekst of spraakmemo]",
  ];

  return sections.filter((s) => s !== null && s !== undefined).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
