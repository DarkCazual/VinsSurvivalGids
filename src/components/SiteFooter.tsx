import Link from "next/link";
import { LEGAL_INFO } from "@/config/legal";

interface SiteFooterProps {
  compact?: boolean;
}

export function SiteFooter({ compact = false }: SiteFooterProps) {
  return (
    <footer
      className={`print:hidden border-t border-black/10 dark:border-white/10 ${
        compact ? "py-5 mt-10" : "py-6"
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs opacity-75">
        <p>
          &copy; {new Date().getFullYear()} {LEGAL_INFO.brandName} &middot; Onderdeel van{" "}
          {LEGAL_INFO.companyName} (KvK {LEGAL_INFO.kvkNumber})
        </p>

        <nav
          aria-label="Juridische links"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-semibold"
        >
          <Link href="/privacy" className="hover:opacity-100 hover:underline">
            Privacyverklaring
          </Link>
          <Link href="/privacy#cookies" className="hover:opacity-100 hover:underline">
            Cookies
          </Link>
          <Link href="/voorwaarden" className="hover:opacity-100 hover:underline">
            Algemene voorwaarden
          </Link>
        </nav>
      </div>
    </footer>
  );
}
