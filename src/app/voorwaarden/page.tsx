import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, FileText, Scale, ShieldAlert } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SiteFooter } from "@/components/SiteFooter";
import { LEGAL_INFO } from "@/config/legal";

export const metadata: Metadata = {
  title: `Algemene Voorwaarden | ${LEGAL_INFO.brandName}`,
  description: `Lees de algemene voorwaarden voor het gebruik van de online werkomgeving van ${LEGAL_INFO.brandName}.`,
};

export default function VoorwaardenPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface)] text-[var(--text)]">
      <header className="sticky top-0 z-30 border-b border-black/10 dark:border-white/10 bg-[var(--surface)]/90 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center gap-4">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/login"
              className="px-4 py-2 bg-gradient-brand text-[var(--on-primary)] rounded-xl text-sm font-bold shadow-sm"
            >
              Inloggen
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold opacity-75 hover:opacity-100 transition-opacity"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Terug naar start</span>
          </Link>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft border border-brand-soft text-brand-accent text-xs font-extrabold uppercase tracking-wider">
              <FileText className="w-3.5 h-3.5" />
              <span>Gebruiksvoorwaarden</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Algemene Voorwaarden
            </h1>
            <p className="text-sm opacity-75 leading-relaxed max-w-2xl">
              Heldere spelregels in gewone taal. Door een account aan te maken of de online werkomgeving van{" "}
              <strong>{LEGAL_INFO.brandName}</strong> te gebruiken, ga je akkoord met deze voorwaarden.
              Laatst bijgewerkt: {LEGAL_INFO.lastUpdated}.
            </p>
          </div>
        </div>

        {/* 1. Over het platform */}
        <section className="p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-brand-accent shrink-0" />
            <span>1. Over de online werkomgeving</span>
          </h2>
          <p className="text-sm opacity-85 leading-relaxed">
            <strong>{LEGAL_INFO.domain}</strong> is de digitale werkomgeving die hoort bij het boek{" "}
            <strong>{LEGAL_INFO.brandName}</strong> van {LEGAL_INFO.ownerName}, aangeboden door{" "}
            <strong>{LEGAL_INFO.companyName}</strong> (KvK-nummer {LEGAL_INFO.kvkNumber}, gevestigd aan{" "}
            {LEGAL_INFO.address}). Het platform helpt je om de stappen uit het boek praktisch uit te werken
            voor jouw eigen onderneming.
          </p>
          <p className="text-sm opacity-85 leading-relaxed">
            Het platform wordt aangeboden als praktische ondersteuning bij het boek. We mogen onderdelen,
            oefeningen of functies op het platform op elk moment verbeteren, uitbreiden of aanpassen.
          </p>
        </section>

        {/* 2. Account en normaal gebruik */}
        <section className="p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-black">2. Jouw account en gebruik</h2>
          <ul className="space-y-2 text-sm opacity-85 leading-relaxed list-disc pl-5">
            <li>Je bent zelf verantwoordelijk voor het veilig bewaren van je inloggegevens.</li>
            <li>Je gebruikt het platform voor het opbouwen van jouw eigen ondernemingsplan of leerproces.</li>
            <li>
              Het is niet toegestaan om het platform te overbelasten, geautomatiseerd te scrapen,
              beveiligingsmaatregelen te omzeilen of schadelijke bestanden te uploaden.
            </li>
            <li>
              Bij misbruik of overtreding van deze regels mogen we de toegang tot een account tijdelijk of
              definitief blokkeren.
            </li>
          </ul>
        </section>

        {/* 3. Geen juridisch of fiscaal advies */}
        <section className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/35 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2 text-amber-800 dark:text-amber-300">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>3. Geen juridisch, fiscaal of financieel advies</span>
          </h2>
          <p className="text-sm opacity-90 leading-relaxed">
            De hulpmiddelen op dit platform (zoals de Naamtester, Rechtsvorm-keuzehulp, KOR-wijzer,
            SBI-omschrijver en het KvK-spiekbriefje) zijn bedoeld als praktische voorbereiding op basis van
            algemene informatie. Ze zijn uitdrukkelijk <strong>geen persoonlijk juridisch, fiscaal of financieel advies</strong>.
          </p>
          <p className="text-sm opacity-90 leading-relaxed">
            Wetgeving, drempelbedragen (zoals de KOR-grens) en tarieven kunnen wijzigen. Controleer jouw
            definitieve keuzes altijd zelf bij officiële bronnen zoals <strong>KvK.nl</strong>,{" "}
            <strong>Belastingdienst.nl</strong>, een boekhouder of een jurist voordat je beslissingen neemt of
            inschrijvingen vastlegt.
          </p>
        </section>

        {/* 4. Intellectueel eigendom */}
        <section className="p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-black">4. Intellectueel eigendom en merktekens</h2>
          <ul className="space-y-2.5 text-sm opacity-85 leading-relaxed list-disc pl-5">
            <li>
              <strong>Van {LEGAL_INFO.brandName} ({LEGAL_INFO.companyName}):</strong> alle teksten,
              werkbladen, opbouw, softwarecode, illustraties en het beer-logo van het platform blijven
              eigendom van {LEGAL_INFO.companyName} ({LEGAL_INFO.ownerName}). Je mag het platform of onderdelen
              daarvan niet kopiëren, doorverkopen of zelf als cursus aanbieden zonder schriftelijke
              toestemming.
            </li>
            <li>
              <strong>Van jou:</strong> alle teksten, bedrijfsnamen, ideeën, kleurkeuzes en antwoorden die je
              zelf invoert blijven volledig van jou.
            </li>
            <li>
              <strong>Bekende voorbeelden in Hoofdstuk 3:</strong> de logo&apos;s van bekende merken (zoals
              Apple, HP, Coca-Cola, Burger King, Warner Bros. en Toyota) worden uitsluitend getoond als
              educatief voorbeeld bij de zeven logo-archetypes. Alle rechten op deze logo&apos;s berusten bij
              de oorspronkelijke merkhouders.
            </li>
            <li>
              <strong>Eigen naam, merk en AI-voorstellen:</strong> controleer bij een nieuwe bedrijfsnaam of
              een (door AI gemaakt) logo-concept altijd zelf via het Handelsregister (KvK) en het
              Benelux-Bureau voor de Intellectuele Eigendom (BOIP) of jouw naam en beeldmerk geen inbreuk
              maken op rechten van anderen.
            </li>
          </ul>
        </section>

        {/* 5. Beschikbaarheid en back-up */}
        <section className="p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-black">5. Beschikbaarheid en eigen kopie</h2>
          <p className="text-sm opacity-85 leading-relaxed">
            We doen ons best om de website altijd snel en betrouwbaar bereikbaar te houden, maar we kunnen
            geen 100% ononderbroken beschikbaarheid garanderen (bijvoorbeeld bij onderhoud of een storing).
          </p>
          <p className="text-sm opacity-85 leading-relaxed">
            Sla belangrijke resultaten, zoals je KvK-spiekbriefje en je Huisstijldocument, altijd ook zelf
            even op als PDF of afbeelding op je eigen apparaat.
          </p>
        </section>

        {/* 6. Aansprakelijkheid & recht */}
        <section className="p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2">
            <Scale className="w-5 h-5 text-brand-accent shrink-0" />
            <span>6. Aansprakelijkheid, wijzigingen en toepasselijk recht</span>
          </h2>
          <p className="text-sm opacity-85 leading-relaxed">
            Het gebruik van deze werkomgeving is voor eigen rekening en risico. Behalve bij opzet of bewuste
            roekeloosheid is {LEGAL_INFO.companyName} ({LEGAL_INFO.brandName}) niet aansprakelijk voor schade,
            gemiste omzet, onjuiste inschrijvingen of verlies van opgeslagen gegevens.
          </p>
          <p className="text-sm opacity-85 leading-relaxed">
            We kunnen deze voorwaarden aanpassen als het platform verandert. De meest actuele versie staat
            altijd op deze pagina. Op deze voorwaarden is Nederlands recht van toepassing.
          </p>
          <p className="text-sm opacity-85 leading-relaxed">
            Vragen over deze voorwaarden? Mail gerust naar{" "}
            <a href={`mailto:${LEGAL_INFO.contactEmail}`} className="text-brand-accent font-bold hover:underline">
              {LEGAL_INFO.contactEmail}
            </a>.
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs font-bold">
          <Link href="/" className="opacity-75 hover:opacity-100 hover:underline">
            ← Terug naar start
          </Link>
          <Link href="/privacy" className="text-brand-accent hover:underline">
            Bekijk ook de Privacyverklaring &amp; Cookies →
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
