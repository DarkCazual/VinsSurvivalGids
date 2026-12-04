import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { BrandThemeSync } from "@/components/BrandThemeSync";
import { CookieBanner } from "@/components/CookieBanner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Vin's Survival Gids",
  description: "De online werkomgeving waarmee jij ondernemer kunt volhouden.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl" suppressHydrationWarning>
      <body className={`${inter.className} antialiased bg-[var(--surface)] text-[var(--text)] transition-colors duration-300`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <BrandThemeSync />
          {children}
          <CookieBanner />
        </ThemeProvider>
      </body>
    </html>
  );
}
