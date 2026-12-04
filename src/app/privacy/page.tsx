import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Cookie, Database, Lock, Mail, ShieldCheck, UserCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SiteFooter } from "@/components/SiteFooter";
import { LEGAL_INFO } from "@/config/legal";

export const metadata: Metadata = {
  title: `Privacyverklaring & Cookies | ${LEGAL_INFO.brandName}`,
  description: `Lees hoe ${LEGAL_INFO.brandName} omgaat met jouw persoonsgegevens, cookies en opgeslagen voortgang.`,
};

export default function PrivacyPage() {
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
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Privacy &amp; Cookies (AVG)</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Privacyverklaring
            </h1>
            <p className="text-sm opacity-75 leading-relaxed max-w-2xl">
              We houden het helder en nuchter. Op deze pagina lees je precies welke gegevens{" "}
              <strong>{LEGAL_INFO.brandName}</strong> bewaart, waarom we dat doen en welke rechten je hebt.
              Laatst bijgewerkt: {LEGAL_INFO.lastUpdated}.
            </p>
          </div>
        </div>

        {/* 1. Wie zijn wij */}
        <section className="p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-brand-accent shrink-0" />
            <span>1. Wie is verantwoordelijk voor jouw gegevens?</span>
          </h2>
          <p className="text-sm opacity-85 leading-relaxed">
            Deze online werkomgeving hoort bij het boek <strong>{LEGAL_INFO.brandName}</strong> van{" "}
            {LEGAL_INFO.ownerName} en valt juridisch onder <strong>{LEGAL_INFO.companyName}</strong>. Heb je
            een vraag over je privacy of wil je gegevens laten aanpassen of verwijderen? Neem dan contact op
            via onderstaande gegevens:
          </p>
          <dl className="grid sm:grid-cols-2 gap-3 pt-2 text-xs">
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/10">
              <dt className="font-bold opacity-65 uppercase tracking-wider text-[10px]">Verantwoordelijke</dt>
              <dd className="font-bold mt-0.5">
                {LEGAL_INFO.companyName} ({LEGAL_INFO.brandName})
              </dd>
            </div>
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/10">
              <dt className="font-bold opacity-65 uppercase tracking-wider text-[10px]">KvK-nummer</dt>
              <dd className="font-bold mt-0.5">
                {LEGAL_INFO.kvkNumber} ({LEGAL_INFO.legalForm})
              </dd>
            </div>
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/10">
              <dt className="font-bold opacity-65 uppercase tracking-wider text-[10px]">Vestigingsadres</dt>
              <dd className="font-bold mt-0.5">{LEGAL_INFO.address}</dd>
            </div>
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/10">
              <dt className="font-bold opacity-65 uppercase tracking-wider text-[10px]">E-mailadres &amp; website</dt>
              <dd className="font-bold mt-0.5">
                <a href={`mailto:${LEGAL_INFO.contactEmail}`} className="text-brand-accent hover:underline">
                  {LEGAL_INFO.contactEmail}
                </a>{" "}
                ({LEGAL_INFO.domain})
              </dd>
            </div>
          </dl>
        </section>

        {/* 2. Welke gegevens en waarom */}
        <section className="p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2">
            <Database className="w-5 h-5 text-brand-accent shrink-0" />
            <span>2. Welke gegevens verwerken we en waarom?</span>
          </h2>
          <p className="text-sm opacity-85 leading-relaxed">
            We verzamelen alleen gegevens die nodig zijn om jouw persoonlijke werkomgeving te laten werken.
            We verkopen je gegevens nooit door en gebruiken ze niet voor advertenties.
          </p>
          <ul className="space-y-2.5 text-sm opacity-85 leading-relaxed list-disc pl-5">
            <li>
              <strong>Accountgegevens:</strong> je e-mailadres, eventueel je naam (als je inlogt met Google)
              en een versleutelde versie van je wachtwoord. We slaan nooit je echte wachtwoord leesbaar op.
            </li>
            <li>
              <strong>Jouw werkboek-voortgang:</strong> alles wat je zelf invult in Hoofdstuk 1 (idee,
              klantpaspoort, belofte), Hoofdstuk 2 (naamtester, rechtsvorm, KOR-keuze, KvK-voorbereiding)
              en Hoofdstuk 3 (logo-type, kleurenpalet, lettertypes, beeldregels en huisstijlkeuzes). Zo kun je
              op elk apparaat verdergaan waar je gebleven was.
            </li>
            <li>
              <strong>Rechtsgrond (AVG):</strong> we verwerken deze gegevens om de dienst te leveren waarvoor
              jij zelf een account aanmaakt (uitvoering van de overeenkomst) en om het platform veilig te
              houden (gerechtvaardigd belang).
            </li>
          </ul>
        </section>

        {/* 3. Cookies & lokale opslag */}
        <section
          id="cookies"
          className="scroll-mt-24 p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-4"
        >
          <h2 className="text-lg font-black flex items-center gap-2">
            <Cookie className="w-5 h-5 text-brand-accent shrink-0" />
            <span>3. Cookies en lokale opslag</span>
          </h2>
          <p className="text-sm opacity-85 leading-relaxed">
            We gebruiken <strong>uitsluitend functionele (strikt noodzakelijke) cookies</strong> en lokale
            browseropslag. We gebruiken geen Google Analytics, geen Facebook-pixel en geen tracking- of
            advertentiecookies. Onder de Nederlandse Telecommunicatiewet is voor strikt noodzakelijke cookies
            geen aparte cookie-toestemming verplicht, maar we laten je wel graag precies zien wat er wordt
            opgeslagen:
          </p>

          <div className="overflow-x-auto rounded-xl border border-black/10 dark:border-white/10">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-black/5 dark:bg-white/5 border-b border-black/10 dark:border-white/10">
                  <th className="p-3 font-extrabold">Naam</th>
                  <th className="p-3 font-extrabold">Type</th>
                  <th className="p-3 font-extrabold">Doel</th>
                  <th className="p-3 font-extrabold">Bewaartermijn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 dark:divide-white/10 bg-[var(--surface)]">
                <tr>
                  <td className="p-3 font-mono font-bold">vsg_session</td>
                  <td className="p-3">Functionele cookie (HttpOnly)</td>
                  <td className="p-3 opacity-85">Houdt je veilig ingelogd in jouw werkomgeving.</td>
                  <td className="p-3 whitespace-nowrap">30 dagen (of tot uitloggen)</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-bold">vsg_oauth_state</td>
                  <td className="p-3">Beveiligingscookie (HttpOnly)</td>
                  <td className="p-3 opacity-85">Voorkomt misbruik tijdens het inloggen via Google.</td>
                  <td className="p-3 whitespace-nowrap">Maximaal 10 minuten</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-bold">theme</td>
                  <td className="p-3">Lokale opslag</td>
                  <td className="p-3 opacity-85">Onthoudt jouw keuze tussen donkere en lichte modus.</td>
                  <td className="p-3 whitespace-nowrap">Tot je browser wist</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-bold">vsg_cookie_notice_v1</td>
                  <td className="p-3">Lokale opslag</td>
                  <td className="p-3 opacity-85">Onthoudt dat je de cookiemelding hebt gezien en gesloten.</td>
                  <td className="p-3 whitespace-nowrap">Tot je browser wist</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-bold">vsg_h1 / h2 / h3_data_*</td>
                  <td className="p-3">Lokale opslag</td>
                  <td className="p-3 opacity-85">Snelle lokale cache van jouw eigen werkboek-voortgang en gekozen huisstijl.</td>
                  <td className="p-3 whitespace-nowrap">Tot uitloggen of wissen</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Externe diensten */}
        <section className="p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-black">4. Delen met externe diensten</h2>
          <p className="text-sm opacity-85 leading-relaxed">
            Jouw gegevens blijven op onze eigen beveiligde webserver en database. Alleen wanneer je zelf een
            specifieke functie gebruikt, wordt er contact gemaakt met een externe dienst:
          </p>
          <ul className="space-y-2.5 text-sm opacity-85 leading-relaxed list-disc pl-5">
            <li>
              <strong>Google OAuth (Inloggen met Google):</strong> kies je ervoor om met je Google-account in te
              loggen, dan ontvangen we van Google alleen je e-mailadres en naam om je account aan te maken of te
              herkennen.
            </li>
            <li>
              <strong>Google Fonts:</strong> wanneer je in Hoofdstuk 3 lettertypes bekijkt of je eigen gekozen
              lettertype op het platform activeert, laadt je browser dat lettertype via Google Fonts.
            </li>
            <li>
              <strong>AI-diensten (zoals Google Gemini):</strong> wanneer je op het platform een AI-functie
              gebruikt (bijvoorbeeld om een logo-voorstel te laten maken), worden de door jou ingevulde
              bedrijfsnaam en stijlkeuzes naar de AI-dienst gestuurd om een ontwerp te genereren. Vul daar geen
              gevoelige privégegevens in.
            </li>
            <li>
              <strong>Externe links (KvK, SIDN, BOIP, social media):</strong> in Hoofdstuk 2 staan handige
              snelkoppelingen om je bedrijfsnaam of inschrijving te checken. Zodra je daarop klikt, verlaat je
              onze website en geldt het privacybeleid van die website.
            </li>
          </ul>
        </section>

        {/* 5. Beveiliging & bewaartermijn */}
        <section className="p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2">
            <Lock className="w-5 h-5 text-brand-accent shrink-0" />
            <span>5. Beveiliging en bewaartermijn</span>
          </h2>
          <p className="text-sm opacity-85 leading-relaxed">
            We nemen passende technische maatregelen om jouw gegevens te beschermen: een versleutelde
            HTTPS-verbinding, cryptografisch gehashte wachtwoorden (scrypt met unieke salt) en
            cryptografisch ondertekende HttpOnly sessiecookies.
          </p>
          <p className="text-sm opacity-85 leading-relaxed">
            We bewaren je account en voortgang zolang je jouw account gebruikt. Wil je stoppen en alles laten
            wissen? Stuur ons een bericht en we verwijderen je account en alle bijbehorende gegevens uit onze
            database.
          </p>
        </section>

        {/* 6. Jouw rechten */}
        <section className="p-6 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2">
            <Mail className="w-5 h-5 text-brand-accent shrink-0" />
            <span>6. Jouw rechten onder de AVG</span>
          </h2>
          <p className="text-sm opacity-85 leading-relaxed">
            Jij blijft de baas over jouw gegevens. Je hebt altijd het recht om:
          </p>
          <ul className="space-y-1.5 text-sm opacity-85 leading-relaxed list-disc pl-5">
            <li>In te zien welke persoonsgegevens we van jou bewaren.</li>
            <li>Onjuiste gegevens te laten aanpassen.</li>
            <li>Je account en alle opgeslagen gegevens volledig te laten verwijderen.</li>
            <li>Je gegevens op te vragen in een gangbaar formaat (dataportabiliteit).</li>
            <li>Een klacht in te dienen bij de Autoriteit Persoonsgegevens als je vindt dat we niet netjes met je gegevens omgaan.</li>
          </ul>
          <p className="text-sm opacity-85 leading-relaxed pt-1">
            Stuur voor een verzoek een e-mail naar{" "}
            <a href={`mailto:${LEGAL_INFO.contactEmail}`} className="text-brand-accent font-bold hover:underline">
              {LEGAL_INFO.contactEmail}
            </a>{" "}
            vanaf het e-mailadres waarmee je bent geregistreerd. We reageren zo snel mogelijk, en uiterlijk
            binnen 30 dagen.
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs font-bold">
          <Link href="/" className="opacity-75 hover:opacity-100 hover:underline">
            ← Terug naar start
          </Link>
          <Link href="/voorwaarden" className="text-brand-accent hover:underline">
            Bekijk ook de Algemene Voorwaarden →
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
