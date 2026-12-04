import Link from "next/link";
import { ArrowRight, Compass, Palette, ShieldCheck, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";
import { SiteFooter } from "@/components/SiteFooter";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col bg-[var(--surface)] text-[var(--text)]">
      {/* Strakke header met hoog contrast */}
      <header className="sticky top-0 z-30 border-b border-black/10 dark:border-white/10 bg-[var(--surface)]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center gap-4">
          <BrandLogo />
          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="px-4 py-2 bg-gradient-brand text-[var(--on-primary)] hover:brightness-105 rounded-xl transition-all text-sm font-bold shadow-sm"
            >
              Inloggen
            </Link>
          </div>
        </div>
      </header>

      {/* Hero sectie */}
      <section className="flex-grow flex items-center justify-center px-4 sm:px-6 py-12 sm:py-20">
        <div className="max-w-3xl w-full text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-soft border border-brand-soft text-brand-accent text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Online Werkomgeving bij het Boek</span>
          </div>

          <div className="space-y-4">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.1]">
              Het boek waarmee jij{" "}
              <span className="text-gradient-brand">ondernemer</span> kunt volhouden
            </h2>
            <p className="text-base sm:text-lg opacity-80 max-w-xl mx-auto leading-relaxed">
              Welkom in jouw werkomgeving. Je hebt de QR-code gescand — hier zetten we theorie om in
              concrete actie. Geen vage plannen meer in je hoofd, we bouwen jouw bedrijf stap voor stap strak op.
            </p>
          </div>

          {/* 3-stappen overzicht */}
          <div className="grid sm:grid-cols-3 gap-3.5 text-left pt-2">
            <div className="p-4 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand-accent flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
              <h3 className="font-extrabold text-sm">1. Het Denkwerk</h3>
              <p className="text-xs opacity-75 leading-relaxed">
                Scherp je idee aan, bouw je ideale klantpaspoort en formuleer je belofte.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand-accent flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="font-extrabold text-sm">2. Naam &amp; KvK</h3>
              <p className="text-xs opacity-75 leading-relaxed">
                Test je bedrijfsnaam, kies je rechtsvorm, doorloop de KOR-wijzer en print je spiekbriefje.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--section-bg)] border border-black/10 dark:border-white/10 space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-brand-soft text-brand-accent flex items-center justify-center">
                <Palette className="w-4 h-4" />
              </div>
              <h3 className="font-extrabold text-sm">3. Visuele Identiteit</h3>
              <p className="text-xs opacity-75 leading-relaxed">
                Ontwerp je logo, kleurenpalet en typografie en bekijk het hele platform in jouw stijl.
              </p>
            </div>
          </div>

          {/* CTA Kaart */}
          <div className="bg-[var(--section-bg)] p-6 sm:p-8 rounded-2xl text-left shadow-sm border border-black/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h3 className="font-black text-xl">Klaar om te beginnen?</h3>
              <p className="text-sm opacity-80 max-w-md leading-relaxed">
                Maak gratis een account aan of log in om direct verder te gaan waar je gebleven was in het boek.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 bg-gradient-brand text-[var(--on-primary)] px-6 py-3.5 rounded-xl font-extrabold text-sm shadow-md hover:brightness-105 transition-all shrink-0"
            >
              Start jouw plan <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
