"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const activeMessage =
    message ??
    (urlError ? { text: decodeURIComponent(urlError), type: "error" as const } : null);

  // Verwijder legacy unscoped testdata en actieve huisstijl-koppeling zodat de inlogpagina altijd schoon is
  useEffect(() => {
    try {
      localStorage.removeItem("vsg_active_user_id");
      localStorage.removeItem("vsg_h1_data");
      localStorage.removeItem("vsg_h2_data");
      localStorage.removeItem("vsg_brand_name");
      localStorage.removeItem("vsg_h1_data_gast-gebruiker");
      localStorage.removeItem("vsg_h2_data_gast-gebruiker");
      localStorage.removeItem("vsg_brand_name_gast-gebruiker");
      window.dispatchEvent(new Event("vsg_brand_style_changed"));
    } catch {}
  }, []);

  // Google Inloggen (rechtstreeks via eigen Plesk API route, zonder Supabase)
  const handleGoogleLogin = () => {
    setLoading(true);
    setMessage(null);
    window.location.href = "/api/auth/google";
  };

  // Inloggen met Wachtwoord
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage({
          text: data.error || "Inloggen mislukt. Probeer opnieuw.",
          type: "error",
        });
        setLoading(false);
        return;
      }

      setMessage({
        text: "Succesvol ingelogd! Je wordt doorgestuurd...",
        type: "success",
      });
      window.location.href = "/dashboard";
    } catch {
      setMessage({
        text: "Kan geen verbinding maken met de server. Probeer het opnieuw.",
        type: "error",
      });
      setLoading(false);
    }
  };

  // Nieuw Account Registreren met Wachtwoord
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage({
          text: data.error || "Registreren mislukt. Probeer opnieuw.",
          type: "error",
        });
        setLoading(false);
        return;
      }

      setMessage({
        text: "Account aangemaakt! Je wordt doorgestuurd...",
        type: "success",
      });
      window.location.href = "/dashboard";
    } catch {
      setMessage({
        text: "Kan geen verbinding maken met de server. Probeer het opnieuw.",
        type: "error",
      });
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {activeMessage && (
        <div
          className={`p-3 rounded-lg text-xs leading-relaxed ${
            activeMessage.type === "success"
              ? "bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300 border border-green-500/20"
              : activeMessage.type === "info"
              ? "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-500/20"
              : "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300 border border-red-500/20"
          }`}
        >
          {activeMessage.text}
        </div>
      )}

      {/* Google Login Button */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full bg-white text-black border border-gray-200 dark:border-white/15 p-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2.5 shadow-sm disabled:opacity-50 text-sm cursor-pointer"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="18px" height="18px">
          <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
          <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
          <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
          <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
        </svg>
        Inloggen met Google
      </button>

      <div className="relative flex items-center py-2">
        <div className="flex-grow border-t border-black/10 dark:border-white/10"></div>
        <span className="flex-shrink-0 mx-3 opacity-60 text-[11px] font-semibold uppercase tracking-wider">
          Of met e-mail
        </span>
        <div className="flex-grow border-t border-black/10 dark:border-white/10"></div>
      </div>

      {/* Tabs: Inloggen | Registreren */}
      <div className="grid grid-cols-2 rounded-xl bg-black/5 dark:bg-white/5 p-1 text-xs font-bold gap-1">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setMessage(null);
          }}
          className={`py-2 rounded-lg transition-all cursor-pointer ${
            mode === "login"
              ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
              : "opacity-65 hover:opacity-100"
          }`}
        >
          Inloggen
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setMessage(null);
          }}
          className={`py-2 rounded-lg transition-all cursor-pointer ${
            mode === "register"
              ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
              : "opacity-65 hover:opacity-100"
          }`}
        >
          Account aanmaken
        </button>
      </div>

      {/* Formulier: Inloggen met Wachtwoord */}
      {mode === "login" && (
        <form onSubmit={handlePasswordLogin} className="space-y-3 text-left">
          <div>
            <label className="block text-xs font-semibold mb-1 opacity-80">
              E-mailadres
            </label>
            <input
              type="email"
              placeholder="jouw@email.nl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-black/20 dark:border-white/20 p-2.5 rounded-lg focus:outline-none focus:border-[var(--brand-primary-start)] bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1 opacity-80">
              Wachtwoord
            </label>
            <input
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-black/20 dark:border-white/20 p-2.5 rounded-lg focus:outline-none focus:border-[var(--brand-primary-start)] bg-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-brand text-[var(--on-primary)] p-2.5 rounded-xl font-bold shadow-sm transition-all disabled:opacity-50 mt-2 text-sm cursor-pointer"
          >
            {loading ? "Bezig met inloggen..." : "Inloggen"}
          </button>
        </form>
      )}

      {/* Formulier: Nieuw Account Registreren */}
      {mode === "register" && (
        <form onSubmit={handleRegister} className="space-y-3 text-left">
          <div>
            <label className="block text-xs font-semibold mb-1 opacity-80">
              E-mailadres
            </label>
            <input
              type="email"
              placeholder="jouw@email.nl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-black/20 dark:border-white/20 p-2.5 rounded-lg focus:outline-none focus:border-[var(--brand-primary-start)] bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1 opacity-80">
              Kies een wachtwoord
            </label>
            <input
              type="password"
              placeholder="Minimaal 6 tekens"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full border border-black/20 dark:border-white/20 p-2.5 rounded-lg focus:outline-none focus:border-[var(--brand-primary-start)] bg-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-brand text-[var(--on-primary)] p-2.5 rounded-xl font-bold shadow-sm transition-all disabled:opacity-50 mt-2 text-sm cursor-pointer"
          >
            {loading ? "Bezig met registreren..." : "Account aanmaken"}
          </button>
        </form>
      )}

      <p className="text-[11px] opacity-70 leading-relaxed pt-2 border-t border-black/10 dark:border-white/10">
        Door in te loggen of een account aan te maken ga je akkoord met de{" "}
        <Link href="/voorwaarden" className="text-brand-accent font-semibold hover:underline">
          algemene voorwaarden
        </Link>{" "}
        en lees je in de{" "}
        <Link href="/privacy" className="text-brand-accent font-semibold hover:underline">
          privacyverklaring
        </Link>{" "}
        hoe we met je gegevens omgaan.
      </p>
    </div>
  );
}
