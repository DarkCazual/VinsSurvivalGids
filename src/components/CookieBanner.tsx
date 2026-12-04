"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Cookie, X } from "lucide-react";

const STORAGE_KEY = "vsg_cookie_notice_v1";
const CHANGE_EVENT = "vsg_cookie_notice_changed";

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getClientSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "accepted";
  } catch {
    return true;
  }
}

function getServerSnapshot(): boolean {
  // Op de server verbergen we de melding om hydration-mismatch te voorkomen
  return true;
}

export function CookieBanner() {
  const isDismissed = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  if (isDismissed) return null;

  const handleAccept = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "accepted");
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // Negeer opslagfouten in strikte privémodi
    }
  };

  return (
    <aside
      aria-label="Cookiemelding"
      className="print:hidden fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-50 rounded-2xl bg-[var(--section-bg)] text-[var(--text)] border border-black/15 dark:border-white/15 shadow-2xl p-4 sm:p-5 backdrop-blur-md"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand-accent flex items-center justify-center shrink-0 mt-0.5">
          <Cookie className="w-4 h-4" />
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-sm font-black tracking-tight">
              Alleen functionele cookies
            </h2>
            <button
              type="button"
              onClick={handleAccept}
              aria-label="Sluit cookiemelding"
              className="p-1 -m-1 rounded-lg opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs opacity-80 leading-relaxed">
            Deze website gebruikt alleen strikt noodzakelijke cookies om je ingelogd te
            houden en je voorkeuren (zoals donkere modus) te bewaren. We plaatsen geen
            tracking- of advertentiecookies.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-3 text-xs font-semibold">
              <Link
                href="/privacy#cookies"
                className="text-brand-accent hover:underline"
              >
                Cookie-overzicht
              </Link>
              <Link
                href="/privacy"
                className="opacity-75 hover:opacity-100 hover:underline"
              >
                Privacy
              </Link>
              <Link
                href="/voorwaarden"
                className="opacity-75 hover:opacity-100 hover:underline"
              >
                Voorwaarden
              </Link>
            </div>

            <button
              type="button"
              onClick={handleAccept}
              className="px-4 py-1.5 rounded-xl bg-gradient-brand text-[var(--on-primary)] text-xs font-extrabold shadow-sm cursor-pointer"
            >
              Begrepen
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
