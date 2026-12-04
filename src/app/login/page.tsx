import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "./LoginForm";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SiteFooter } from "@/components/SiteFooter";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface)] text-[var(--text)]">
      <div className="flex-grow flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold opacity-75 hover:opacity-100 transition-opacity"
            >
              <ArrowLeft size={16} /> Terug naar start
            </Link>
            <ThemeToggle />
          </div>

          <div className="bg-[var(--section-bg)] p-6 sm:p-8 rounded-2xl shadow-sm border border-black/10 dark:border-white/10 text-center space-y-6">
            <div className="flex flex-col items-center gap-3">
              <BrandLogo title="" />
              <div>
                <h1 className="text-2xl font-black font-heading">Inloggen</h1>
                <p className="text-sm opacity-75 mt-1">Ga verder met jouw werkomgeving.</p>
              </div>
            </div>

            <Suspense fallback={<div className="py-8 text-sm opacity-60">Laden...</div>}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
