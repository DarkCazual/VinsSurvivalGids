export type LogoType = 
  | 'beeldmerk'
  | 'lettermerk'
  | 'woordmerk'
  | 'combinatiemerk'
  | 'embleem'
  | 'abstract'
  | 'mascotte';

export type ColorHarmony = 
  | 'complementair'
  | 'monochroom'
  | 'analoog'
  | 'triadisch'
  | 'tetradisch';

export type H3Tab = 'lijst' | 'generator' | 'kleuren' | 'typografie' | 'beeld' | 'schrijfstijl' | 'huisstijl';

export interface LogoLijstData {
  welTags: string[];
  nietTags: string[];
  sfeerWoorden: [string, string, string] | string[];
  preferredType: LogoType | '';
}

export interface LogoGeneratorData {
  initials: string;
  subtitle: string;
  selectedLogoType: LogoType | '';
  selectedLogoUrl: string;
  selectedLogoPrompt: string;
  savedLogos: Partial<Record<LogoType, string>>;
  uploadedLogoUrl?: string;
  uploadedLogoName?: string;
  faviconDataUrl?: string;
}

export interface ColorPaletteData {
  primary: string; // Hoofdkleur
  accent: string;  // Steunkleur
  dark: string;    // Zwart-vervanger (berekend of custom)
  light: string;   // Wit-vervanger (berekend of custom)
  harmony: ColorHarmony;
  isConfirmed: boolean;
  recoloredLogoUrl: string | null;
}

export interface TypographyData {
  headingFont: string;
  bodyFont: string;
  headlineText: string;
  sublineText: string;
  isConfirmed: boolean;
}

export interface BrandImageryData {
  expression: 'lachend' | 'serieus';
  gaze: 'camera' | 'wegkijkend';
  lighting: 'licht' | 'donker';
  photos: string[];
  patternUrl: string | null;
  iconStyle: 'lijn' | 'vlak';
}

export interface ToneOfVoiceRule {
  niet: string;
  wel: string;
}

export interface ToneOfVoiceData {
  addressing: 'je' | 'u';
  lengthStyle: 'kort' | 'uitgebreid';
  humorStyle: 'humor' | 'zakelijk';
  banEmDashes: boolean;
  banRuleOfThree: boolean;
  banMarketingBuzzwords: boolean;
  banPassiveVoice: boolean;
  banEnglishBuzzwords: boolean;
  forbiddenWords: string[];
  rules: ToneOfVoiceRule[];
  sampleText: string;
  isConfirmed: boolean;
}

export interface H3Data {
  companyName: string;
  lijst: LogoLijstData;
  logo: LogoGeneratorData;
  colors: ColorPaletteData;
  typography: TypographyData;
  imagery: BrandImageryData;
  toneOfVoice: ToneOfVoiceData;
  isCompleted: boolean;
  isRevealed: boolean;
  updatedAt: string;
}

export const DEFAULT_H3_DATA: H3Data = {
  companyName: "",
  lijst: {
    welTags: [],
    nietTags: [],
    sfeerWoorden: ["", "", ""],
    preferredType: "",
  },
  logo: {
    initials: "",
    subtitle: "",
    selectedLogoType: "",
    selectedLogoUrl: "",
    selectedLogoPrompt: "",
    savedLogos: {},
  },
  colors: {
    primary: "#1E3A8A",
    accent: "#DFB25A",
    dark: "#0F172A",
    light: "#F8FAFC",
    harmony: "complementair",
    isConfirmed: false,
    recoloredLogoUrl: null,
  },
  typography: {
    headingFont: "Montserrat",
    bodyFont: "Inter",
    headlineText: "",
    sublineText: "",
    isConfirmed: false,
  },
  imagery: {
    expression: "lachend",
    gaze: "camera",
    lighting: "licht",
    photos: [],
    patternUrl: null,
    iconStyle: "lijn",
  },
  toneOfVoice: {
    addressing: "je",
    lengthStyle: "kort",
    humorStyle: "humor",
    banEmDashes: true,
    banRuleOfThree: true,
    banMarketingBuzzwords: true,
    banPassiveVoice: true,
    banEnglishBuzzwords: true,
    forbiddenWords: ["ontzorgen", "naadloos", "transformatie", "essentieel", "cruciaal"],
    rules: [
      {
        niet: "Er kan door ons een vrijblijvende offerte worden opgesteld.",
        wel: "We sturen je direct een duidelijke prijs.",
      },
    ],
    sampleText: "",
    isConfirmed: false,
  },
  isCompleted: false,
  isRevealed: false,
  updatedAt: new Date().toISOString(),
};
