/**
 * Hulpfuncties voor het veilig uploaden, verkleinen en opslaan van een eigen logo
 * inclusief een scherpe vierkante favicon voor het browsertabblad.
 */

export interface ProcessedLogoResult {
  logoDataUrl: string;
  faviconDataUrl: string;
  fileName: string;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_LOGO_DIMENSION = 512;
const FAVICON_SIZE = 64;

/**
 * Verwijdert scripts en inline event handlers uit een geüploade SVG.
 */
export function sanitizeSvgMarkup(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

function encodeUtf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Kan afbeelding niet uitlezen."));
    img.src = src;
  });
}

function renderToDataUrls(img: HTMLImageElement): {
  logoDataUrl: string;
  faviconDataUrl: string;
} {
  const naturalW = img.naturalWidth || img.width || 256;
  const naturalH = img.naturalHeight || img.height || 256;

  // 1. Geoptimaliseerd logo (max 512x512 met behoud van verhouding en transparantie)
  const scale = Math.min(1, MAX_LOGO_DIMENSION / Math.max(naturalW, naturalH));
  const targetW = Math.max(1, Math.round(naturalW * scale));
  const targetH = Math.max(1, Math.round(naturalH * scale));

  const logoCanvas = document.createElement("canvas");
  logoCanvas.width = targetW;
  logoCanvas.height = targetH;
  const logoCtx = logoCanvas.getContext("2d");
  if (!logoCtx) {
    throw new Error("Canvas context niet beschikbaar.");
  }
  logoCtx.imageSmoothingEnabled = true;
  logoCtx.imageSmoothingQuality = "high";
  logoCtx.drawImage(img, 0, 0, targetW, targetH);

  let logoDataUrl = logoCanvas.toDataURL("image/png");
  if (logoDataUrl.length > 220_000) {
    const webp = logoCanvas.toDataURL("image/webp", 0.88);
    if (webp.startsWith("data:image/webp")) {
      logoDataUrl = webp;
    }
  }

  // 2. Scherpe vierkante 64x64 favicon met zacht afgeronde hoeken (vult het hele blok)
  const favCanvas = document.createElement("canvas");
  favCanvas.width = FAVICON_SIZE;
  favCanvas.height = FAVICON_SIZE;
  const favCtx = favCanvas.getContext("2d");
  if (!favCtx) {
    throw new Error("Canvas context niet beschikbaar.");
  }
  favCtx.imageSmoothingEnabled = true;
  favCtx.imageSmoothingQuality = "high";

  // Zacht afgerond vierkant (radius ~20% van 64px)
  const r = 13;
  favCtx.beginPath();
  favCtx.moveTo(r, 0);
  favCtx.lineTo(FAVICON_SIZE - r, 0);
  favCtx.quadraticCurveTo(FAVICON_SIZE, 0, FAVICON_SIZE, r);
  favCtx.lineTo(FAVICON_SIZE, FAVICON_SIZE - r);
  favCtx.quadraticCurveTo(FAVICON_SIZE, FAVICON_SIZE, FAVICON_SIZE - r, FAVICON_SIZE);
  favCtx.lineTo(r, FAVICON_SIZE);
  favCtx.quadraticCurveTo(0, FAVICON_SIZE, 0, FAVICON_SIZE - r);
  favCtx.lineTo(0, r);
  favCtx.quadraticCurveTo(0, 0, r, 0);
  favCtx.closePath();
  favCtx.clip();

  const aspectRatio = naturalW / naturalH;
  const isNearSquare = aspectRatio >= 0.82 && aspectRatio <= 1.22;
  const favScale = isNearSquare
    ? Math.max(FAVICON_SIZE / naturalW, FAVICON_SIZE / naturalH)
    : Math.min(FAVICON_SIZE / naturalW, FAVICON_SIZE / naturalH);
  const drawW = Math.max(1, naturalW * favScale);
  const drawH = Math.max(1, naturalH * favScale);
  const dx = (FAVICON_SIZE - drawW) / 2;
  const dy = (FAVICON_SIZE - drawH) / 2;
  favCtx.drawImage(img, dx, dy, drawW, drawH);

  const faviconDataUrl = favCanvas.toDataURL("image/png");

  return { logoDataUrl, faviconDataUrl };
}

export async function processUploadedLogoFile(
  file: File
): Promise<ProcessedLogoResult> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Bestand is te groot (maximaal 5 MB).");
  }

  const lowerName = file.name.toLowerCase();
  const isSvg =
    file.type === "image/svg+xml" || lowerName.endsWith(".svg");
  const isRaster =
    file.type === "image/png" ||
    file.type === "image/jpeg" ||
    file.type === "image/webp" ||
    lowerName.endsWith(".png") ||
    lowerName.endsWith(".jpg") ||
    lowerName.endsWith(".jpeg") ||
    lowerName.endsWith(".webp");

  if (!isSvg && !isRaster) {
    throw new Error("Upload een PNG, SVG, JPG of WebP bestand.");
  }

  if (isSvg) {
    const rawText = await file.text();
    if (!/<svg[\s>]/i.test(rawText)) {
      throw new Error("Dit lijkt geen geldig SVG-bestand te zijn.");
    }
    const cleanSvg = sanitizeSvgMarkup(rawText);
    const svgDataUrl = `data:image/svg+xml;base64,${encodeUtf8ToBase64(cleanSvg)}`;

    // Compacte SVG direct gebruiken voor scherp logo én favicon
    if (svgDataUrl.length <= 160_000) {
      return {
        logoDataUrl: svgDataUrl,
        faviconDataUrl: svgDataUrl,
        fileName: file.name,
      };
    }

    // Grote SVG terugbrengen naar scherpe PNG
    const img = await loadImage(svgDataUrl);
    const { logoDataUrl, faviconDataUrl } = renderToDataUrls(img);
    return { logoDataUrl, faviconDataUrl, fileName: file.name };
  }

  // Rasterafbeelding (PNG/JPG/WebP)
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const { logoDataUrl, faviconDataUrl } = renderToDataUrls(img);
    return {
      logoDataUrl,
      faviconDataUrl,
      fileName: file.name,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
