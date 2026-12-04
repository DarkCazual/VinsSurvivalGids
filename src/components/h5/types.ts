export type SitemapPageStatus = "idee" | "tekst_nodig" | "klaar";

export type WebsiteGoal = "leads" | "verkoop" | "portfolio" | "informatie";

export interface SitemapPage {
  id: string;
  title: string;
  slug: string;
  /** null = Hoofdpagina (of Home); string = ID van de bovenliggende hoofdpagina */
  parentId: string | null;
  isHome?: boolean;
  goal: string;
  cta: string;
  inMainNav: boolean;
  inFooter: boolean;
  sections: string[];
  notes: string;
  status: SitemapPageStatus;
}

export interface H5Data {
  domainName: string;
  websiteGoal: WebsiteGoal;
  pages: SitemapPage[];
  isCompleted: boolean;
  updatedAt: string;
}

export const SECTION_PRESETS: string[] = [
  "Hero (kop + belofte + knop)",
  "Probleem & oplossing",
  "Aanbod / Pakketten",
  "Werkwijze in 3 stappen",
  "Reviews & klantverhalen",
  "Portfolio / Voorbeelden",
  "Over mij / Team",
  "Veelgestelde vragen (FAQ)",
  "Contactformulier & route",
  "Slot-CTA (actieblok)",
];

export const STATUS_META: Record<
  SitemapPageStatus,
  { label: string; short: string }
> = {
  idee: { label: "Idee / schets", short: "Idee" },
  tekst_nodig: { label: "Tekst of foto nodig", short: "Tekst nodig" },
  klaar: { label: "Inhoud klaar", short: "Klaar" },
};

export function slugifySegment(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getFullPath(page: SitemapPage, allPages: SitemapPage[]): string {
  if (page.isHome) return "/";
  const own = slugifySegment(page.slug || page.title || "pagina") || "pagina";
  if (!page.parentId) return `/${own}`;
  const parent = allPages.find((p) => p.id === page.parentId);
  if (!parent || parent.isHome) return `/${own}`;
  const parentSlug = slugifySegment(parent.slug || parent.title || "pagina") || "pagina";
  return `/${parentSlug}/${own}`;
}

export interface SitemapTemplate {
  id: string;
  name: string;
  subtitle: string;
  websiteGoal: WebsiteGoal;
  pages: SitemapPage[];
}

export const SITEMAP_TEMPLATES: SitemapTemplate[] = [
  {
    id: "dienstverlener",
    name: "Dienstverlener / ZZP",
    subtitle: "Sterke basis voor coaches, adviseurs, ontwerpers en consultants",
    websiteGoal: "leads",
    pages: [
      {
        id: "home",
        title: "Home",
        slug: "",
        parentId: null,
        isHome: true,
        goal: "Binnen 5 seconden duidelijk maken wat je doet, voor wie en wat de volgende stap is.",
        cta: "Plan een kennismaking",
        inMainNav: true,
        inFooter: false,
        sections: [
          "Hero (kop + belofte + knop)",
          "Probleem & oplossing",
          "Aanbod / Pakketten",
          "Reviews & klantverhalen",
          "Slot-CTA (actieblok)",
        ],
        notes: "Gebruik hier je één-zin belofte uit Hoofdstuk 1 als hoofdkop.",
        status: "tekst_nodig",
      },
      {
        id: "diensten",
        title: "Diensten",
        slug: "diensten",
        parentId: null,
        goal: "Overzicht geven van jouw diensten zodat de klant kiest wat past.",
        cta: "Bekijk aanbod",
        inMainNav: true,
        inFooter: true,
        sections: ["Hero (kop + belofte + knop)", "Aanbod / Pakketten", "Werkwijze in 3 stappen", "Veelgestelde vragen (FAQ)"],
        notes: "Koppel elke dienst door naar een eigen subpagina.",
        status: "idee",
      },
      {
        id: "dienst-1",
        title: "Traject / Pakket 1",
        slug: "pakket-1",
        parentId: "diensten",
        goal: "Diepgaand uitleggen wat jouw belangrijkste dienst oplevert en kost.",
        cta: "Vraag offerte aan",
        inMainNav: false,
        inFooter: false,
        sections: ["Hero (kop + belofte + knop)", "Probleem & oplossing", "Werkwijze in 3 stappen", "Slot-CTA (actieblok)"],
        notes: "Hernoem deze subpagina naar jouw echte kerndienst.",
        status: "idee",
      },
      {
        id: "dienst-2",
        title: "Traject / Pakket 2",
        slug: "pakket-2",
        parentId: "diensten",
        goal: "Tweede dienst helder presenteren voor een specifieke klantvraag.",
        cta: "Plan gesprek",
        inMainNav: false,
        inFooter: false,
        sections: ["Hero (kop + belofte + knop)", "Aanbod / Pakketten", "Reviews & klantverhalen", "Slot-CTA (actieblok)"],
        notes: "",
        status: "idee",
      },
      {
        id: "over-mij",
        title: "Over mij",
        slug: "over-mij",
        parentId: null,
        goal: "Vertrouwen bouwen door te laten zien wie jij bent en waarom je dit werk doet.",
        cta: "Neem contact op",
        inMainNav: true,
        inFooter: true,
        sections: ["Hero (kop + belofte + knop)", "Over mij / Team", "Reviews & klantverhalen", "Slot-CTA (actieblok)"],
        notes: "Zet hier een goede, natuurlijke foto van jezelf neer.",
        status: "idee",
      },
      {
        id: "contact",
        title: "Contact",
        slug: "contact",
        parentId: null,
        goal: "Drempel zo laag mogelijk maken om te bellen, mailen of een afspraak te boeken.",
        cta: "Verstuur bericht",
        inMainNav: true,
        inFooter: true,
        sections: ["Contactformulier & route", "Veelgestelde vragen (FAQ)"],
        notes: "Zet altijd telefoonnummer, e-mail en responstijd zichtbaar.",
        status: "idee",
      },
      {
        id: "privacy",
        title: "Privacy & Voorwaarden",
        slug: "privacy",
        parentId: null,
        goal: "Wettelijke transparantie over gegevens en algemene voorwaarden.",
        cta: "",
        inMainNav: false,
        inFooter: true,
        sections: ["Over mij / Team"],
        notes: "Staat netjes in de footer, niet in het hoofdmenu.",
        status: "idee",
      },
    ],
  },
  {
    id: "vakman-horeca",
    name: "Vakman / Lokaal / Horeca",
    subtitle: "Ideaal voor bouw, installatie, koffiebar, salon of lokaal bedrijf",
    websiteGoal: "leads",
    pages: [
      {
        id: "home",
        title: "Home",
        slug: "",
        parentId: null,
        isHome: true,
        goal: "Direct laten zien waar je zit, wat je maakt en hoe mensen langskomen of bellen.",
        cta: "Vraag direct prijs aan",
        inMainNav: true,
        inFooter: false,
        sections: ["Hero (kop + belofte + knop)", "Aanbod / Pakketten", "Portfolio / Voorbeelden", "Reviews & klantverhalen", "Contactformulier & route"],
        notes: "Vermeld werkgebied of plaatsnaam direct in de eerste sectie (goed voor Google).",
        status: "tekst_nodig",
      },
      {
        id: "werkzaamheden",
        title: "Werkzaamheden",
        slug: "werkzaamheden",
        parentId: null,
        goal: "Duidelijk maken welke klussen of producten je aanbiedt.",
        cta: "Offerte aanvragen",
        inMainNav: true,
        inFooter: true,
        sections: ["Hero (kop + belofte + knop)", "Aanbod / Pakketten", "Werkwijze in 3 stappen"],
        notes: "",
        status: "idee",
      },
      {
        id: "specialiteit-1",
        title: "Specialiteit 1",
        slug: "specialiteit-1",
        parentId: "werkzaamheden",
        goal: "Specifieke dienst uitleggen voor betere vindbaarheid in Google.",
        cta: "Bel voor advies",
        inMainNav: false,
        inFooter: false,
        sections: ["Hero (kop + belofte + knop)", "Portfolio / Voorbeelden", "Slot-CTA (actieblok)"],
        notes: "",
        status: "idee",
      },
      {
        id: "specialiteit-2",
        title: "Specialiteit 2",
        slug: "specialiteit-2",
        parentId: "werkzaamheden",
        goal: "Tweede kernactiviteit met duidelijke voor- en nafoto's.",
        cta: "Vraag prijs aan",
        inMainNav: false,
        inFooter: false,
        sections: ["Hero (kop + belofte + knop)", "Portfolio / Voorbeelden", "Slot-CTA (actieblok)"],
        notes: "",
        status: "idee",
      },
      {
        id: "projecten",
        title: "Projecten",
        slug: "projecten",
        parentId: null,
        goal: "Bewijs leveren met foto's van afgerond werk en echte klantbeoordelingen.",
        cta: "Ook zoiets laten maken?",
        inMainNav: true,
        inFooter: true,
        sections: ["Portfolio / Voorbeelden", "Reviews & klantverhalen", "Slot-CTA (actieblok)"],
        notes: "Minimaal 3 echte projectfoto's van eigen werk.",
        status: "idee",
      },
      {
        id: "contact",
        title: "Contact & Route",
        slug: "contact",
        parentId: null,
        goal: "Openingstijden, adres, route, telefoon en contactformulier op één plek.",
        cta: "Bel of mail direct",
        inMainNav: true,
        inFooter: true,
        sections: ["Contactformulier & route"],
        notes: "Koppel aan Google Bedrijfsprofiel.",
        status: "idee",
      },
      {
        id: "privacy",
        title: "Privacy & Voorwaarden",
        slug: "privacy",
        parentId: null,
        goal: "Wettelijk verplichte gegevens in de footer.",
        cta: "",
        inMainNav: false,
        inFooter: true,
        sections: [],
        notes: "",
        status: "idee",
      },
    ],
  },
  {
    id: "webshop",
    name: "Webshop / Producten",
    subtitle: "Overzichtelijke structuur voor een startende online winkel",
    websiteGoal: "verkoop",
    pages: [
      {
        id: "home",
        title: "Home",
        slug: "",
        parentId: null,
        isHome: true,
        goal: "Direct de bestsellers tonen, vertrouwen wekken en naar de shop leiden.",
        cta: "Bekijk de collectie",
        inMainNav: true,
        inFooter: false,
        sections: ["Hero (kop + belofte + knop)", "Aanbod / Pakketten", "Reviews & klantverhalen", "Over mij / Team"],
        notes: "Zet levertijd, retourbeleid en betaalmethodes duidelijk in beeld.",
        status: "tekst_nodig",
      },
      {
        id: "shop",
        title: "Shop",
        slug: "shop",
        parentId: null,
        goal: "Alle producten overzichtelijk filterbaar op categorie.",
        cta: "In winkelwagen",
        inMainNav: true,
        inFooter: true,
        sections: ["Aanbod / Pakketten"],
        notes: "",
        status: "idee",
      },
      {
        id: "cat-1",
        title: "Categorie 1",
        slug: "categorie-1",
        parentId: "shop",
        goal: "Belangrijkste productgroep uitlichten.",
        cta: "Bekijk producten",
        inMainNav: false,
        inFooter: false,
        sections: ["Aanbod / Pakketten", "Veelgestelde vragen (FAQ)"],
        notes: "",
        status: "idee",
      },
      {
        id: "cat-2",
        title: "Categorie 2",
        slug: "categorie-2",
        parentId: "shop",
        goal: "Tweede productgroep of accessoires.",
        cta: "Bekijk producten",
        inMainNav: false,
        inFooter: false,
        sections: ["Aanbod / Pakketten"],
        notes: "",
        status: "idee",
      },
      {
        id: "over-ons",
        title: "Ons Verhaal",
        slug: "ons-verhaal",
        parentId: null,
        goal: "Laten zien waarom je dit merk bent gestart en waarom jouw producten anders zijn.",
        cta: "Naar de shop",
        inMainNav: true,
        inFooter: true,
        sections: ["Over mij / Team", "Reviews & klantverhalen"],
        notes: "",
        status: "idee",
      },
      {
        id: "klantenservice",
        title: "Klantenservice & FAQ",
        slug: "klantenservice",
        parentId: null,
        goal: "Antwoord geven op vragen over verzending, maten, ruilen en contact.",
        cta: "Stel je vraag",
        inMainNav: true,
        inFooter: true,
        sections: ["Veelgestelde vragen (FAQ)", "Contactformulier & route"],
        notes: "",
        status: "idee",
      },
      {
        id: "verzending",
        title: "Verzending & Retour",
        slug: "verzending-retour",
        parentId: "klantenservice",
        goal: "Heldert alle voorwaarden rond bezorging en retourneren uit.",
        cta: "",
        inMainNav: false,
        inFooter: true,
        sections: ["Veelgestelde vragen (FAQ)"],
        notes: "",
        status: "idee",
      },
      {
        id: "privacy",
        title: "Privacy & Voorwaarden",
        slug: "privacy",
        parentId: null,
        goal: "Wettelijk verplichte voorwaarden, herroepingsrecht en privacy.",
        cta: "",
        inMainNav: false,
        inFooter: true,
        sections: [],
        notes: "",
        status: "idee",
      },
    ],
  },
  {
    id: "onepager",
    name: "Compacte Start-site",
    subtitle: "Snel live met 3 sterke hoofdpagina's zonder keuzestress",
    websiteGoal: "leads",
    pages: [
      {
        id: "home",
        title: "Home (Alles op één lijn)",
        slug: "",
        parentId: null,
        isHome: true,
        goal: "Complete introductie, aanbod, werkwijze en direct contact op de startpagina.",
        cta: "Neem contact op",
        inMainNav: true,
        inFooter: false,
        sections: [
          "Hero (kop + belofte + knop)",
          "Probleem & oplossing",
          "Aanbod / Pakketten",
          "Werkwijze in 3 stappen",
          "Reviews & klantverhalen",
          "Contactformulier & route",
        ],
        notes: "Ideaal om snel live te gaan en later uit te breiden met subpagina's.",
        status: "tekst_nodig",
      },
      {
        id: "over-mij",
        title: "Over mij",
        slug: "over-mij",
        parentId: null,
        goal: "Persoonlijke achtergrond en vertrouwen geven.",
        cta: "Plan kennismaking",
        inMainNav: true,
        inFooter: true,
        sections: ["Over mij / Team", "Slot-CTA (actieblok)"],
        notes: "",
        status: "idee",
      },
      {
        id: "contact",
        title: "Contact",
        slug: "contact",
        parentId: null,
        goal: "Direct contactformulier, telefoon en e-mail.",
        cta: "Verstuur bericht",
        inMainNav: true,
        inFooter: true,
        sections: ["Contactformulier & route"],
        notes: "",
        status: "idee",
      },
      {
        id: "privacy",
        title: "Privacy & Voorwaarden",
        slug: "privacy",
        parentId: null,
        goal: "Wettelijke basis in de footer.",
        cta: "",
        inMainNav: false,
        inFooter: true,
        sections: [],
        notes: "",
        status: "idee",
      },
    ],
  },
];

export const DEFAULT_H5_DATA: H5Data = {
  domainName: "",
  websiteGoal: "leads",
  pages: SITEMAP_TEMPLATES[0].pages,
  isCompleted: false,
  updatedAt: new Date().toISOString(),
};

export function buildSitemapBriefingText(data: H5Data, companyName: string): string {
  const brand = companyName?.trim() || "Mijn Onderneming";
  const domain = data.domainName?.trim() || "mijnbedrijf.nl";

  const topPages = data.pages.filter((p) => !p.parentId);
  const lines: string[] = [
    `=== WEBSITE SITEMAP & PAGINAPLAN: ${brand.toUpperCase()} ===`,
    `Domein: https://${domain.replace(/^https?:\/\//, "")}`,
    `Aantal pagina's: ${data.pages.length}`,
    "",
    "STRUCTUUR (PAGINA'S & SUBPAGINA'S):",
  ];

  for (const page of topPages) {
    const path = getFullPath(page, data.pages);
    const navTag = page.inMainNav ? "[Hoofdmenu]" : page.inFooter ? "[Footer]" : "[Losse pagina]";
    lines.push(`- ${page.title} (${path}) ${navTag}`);
    if (page.goal) lines.push(`  Doel: ${page.goal}`);
    if (page.cta) lines.push(`  Knop (CTA): ${page.cta}`);
    if (page.sections.length > 0) lines.push(`  Blokken: ${page.sections.join(", ")}`);
    if (page.notes) lines.push(`  Notitie: ${page.notes}`);

    const children = data.pages.filter((c) => c.parentId === page.id);
    for (const child of children) {
      const childPath = getFullPath(child, data.pages);
      lines.push(`    -> ${child.title} (${childPath})`);
      if (child.goal) lines.push(`       Doel: ${child.goal}`);
      if (child.cta) lines.push(`       Knop (CTA): ${child.cta}`);
      if (child.sections.length > 0) lines.push(`       Blokken: ${child.sections.join(", ")}`);
      if (child.notes) lines.push(`       Notitie: ${child.notes}`);
    }
    lines.push("");
  }

  return lines.join("\n").trim();
}
