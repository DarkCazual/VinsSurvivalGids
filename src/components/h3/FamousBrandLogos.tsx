"use client";

import React from "react";
import { LogoType } from "./types";
import { BearIcon } from "@/components/BearIcon";

export interface FamousBrandInfo {
  brand: string;
  tagline: string;
  why: string;
  svgPath?: string;
}

export const FAMOUS_BRAND_EXAMPLES: Record<LogoType, FamousBrandInfo> = {
  beeldmerk: {
    brand: "Apple",
    tagline: "Eén iconisch symbool zonder tekst",
    why: "De appel met de hap eruit is wereldwijd herkenbaar zonder dat er één letter bij staat.",
    svgPath: "/brand-examples/apple.svg",
  },
  lettermerk: {
    brand: "HP",
    tagline: "Krachtige initialen als monogram",
    why: "Hewlett-Packard teruggebracht tot twee schuine, direct herkenbare letters in een cirkel.",
    svgPath: "/brand-examples/hp.svg",
  },
  woordmerk: {
    brand: "Coca-Cola",
    tagline: "Bedrijfsnaam in unieke typografie",
    why: "De volledige merknaam in een iconisch handgeschreven lettertype vormt zelf het hele logo.",
    svgPath: "/brand-examples/cocacola.svg",
  },
  combinatiemerk: {
    brand: "Burger King",
    tagline: "Beeldvorm & woordmerk gecombineerd",
    why: "De twee burgerbroodjes en de dikke typografie vormen samen direct één herkenbare hamburger.",
    svgPath: "/brand-examples/burgerking.svg",
  },
  embleem: {
    brand: "Warner Bros.",
    tagline: "Naam en initialen omsloten in een schild",
    why: "De initialen zitten strak verwerkt in een klassiek schild — straalt autoriteit en traditie uit.",
    svgPath: "/brand-examples/warnerbros.svg",
  },
  abstract: {
    brand: "Toyota",
    tagline: "Geometrische vorm met diepere betekenis",
    why: "Drie overlappende ovalen vormen samen een abstracte 'T' voor vertrouwen en verbinding.",
    svgPath: "/brand-examples/toyota.svg",
  },
  mascotte: {
    brand: "Vin's Survival Gids",
    tagline: "Getekend karakter als gezicht van je merk",
    why: "De beer geeft het boek en platform direct persoonlijkheid, warmte en directe herkenbaarheid.",
  },
};

interface FamousBrandLogoProps {
  type: LogoType;
  /** Zwart-wit weergave zodat elk voorbeeld (inclusief de Vin's Survival Gids mascotte) in zwart-wit getest kan worden */
  bw?: boolean;
  className?: string;
}

/**
 * Toont de officiële vector-logo's uit /public/brand-examples/
 * plus onze echte BearIcon-mascotte (met volledige ondersteuning voor zwart-wit!).
 */
export function FamousBrandLogo({
  type,
  bw = false,
  className = "w-full h-full",
}: FamousBrandLogoProps) {
  const info = FAMOUS_BRAND_EXAMPLES[type];

  if (type === "mascotte") {
    return (
      <div className={`flex items-center justify-center p-1 ${className}`}>
        <BearIcon
          monochrome={bw}
          monoColor="#111111"
          viewBox="48 47 266 254"
          className="w-full h-full transition-all duration-300 select-none"
        />
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center p-3 ${className}`}>
      <img
        src={info.svgPath}
        alt={`Officieel logo voorbeeld: ${info.brand}`}
        className="max-w-full max-h-full object-contain transition-all duration-300 select-none"
        style={bw ? { filter: "brightness(0)" } : undefined}
        draggable={false}
      />
    </div>
  );
}
