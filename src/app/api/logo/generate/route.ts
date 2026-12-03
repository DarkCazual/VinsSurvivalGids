import { NextRequest, NextResponse } from "next/server";

const ARCHETYPE_INSTRUCTIONS: Record<string, string> = {
  beeldmerk:
    "Create a Pictorial Mark (Beeldmerk): ONE clean, iconic, recognizable flat geometric symbol/icon centered on the canvas. NO text or letters at all.",
  lettermerk:
    "Create a Lettermark / Monogram (Lettermerk): Focus strictly on the bold stylized initials inside a clean geometric frame or crest. Minimalist luxury monogram.",
  woordmerk:
    "Create a Wordmark (Woordmerk): Focus strictly on the full company name in distinctive, balanced, high-craft typography with subtle decorative accent lines. Ensure the text is centered at x=200 and fits comfortably within x=40..360 (never clipped).",
  combinatiemerk:
    "Create a Combination Mark (Combinatiemerk): A crisp minimal vector icon positioned cleanly above the full company name (centered at x=200, comfortably within x=40..360 so zero letters are cut off), optionally with a subtle subtitle underneath.",
  embleem:
    "Create a Circular Emblem / Seal (Embleem): A balanced circular badge/seal with concentric rings, an icon/initials in the center, and the company name curved cleanly along a circular <textPath> inside the ring (or cleanly framed inside a classic shield emblem).",
  abstract:
    "Create an Abstract Mark (Abstract Merk): A striking, original, balanced geometric abstract symbol (overlapping curves, ribbons, or minimal faceted geometry) with clean negative space. No clutter, optional small company name below.",
  mascotte:
    "Create a Mascot Logo (Mascotte): A friendly, bold, clean flat-vector illustrated character/mascot emblem inside a badge, with the company name cleanly centered below inside x=40..360.",
};

function sanitizeSvg(raw: string): string | null {
  const cleaned = raw
    .replace(/```(?:svg|xml|html)?/gi, "")
    .replace(/```/g, "")
    .trim();

  const match = cleaned.match(/<svg[\s\S]*<\/svg>/i);
  if (!match) return null;

  let svg = match[0]
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*["'][^"']*["']/gi, "")
    .replace(/javascript:/gi, "");

  if (!/xmlns=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/viewBox=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg viewBox="0 0 400 400"');
  }

  return svg;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name || "Mijn Bedrijf").trim();
    const subtitle = String(body?.subtitle || "").trim();
    const initials = String(body?.initials || "").trim().toUpperCase();
    const logoType = String(body?.logoType || "combinatiemerk");
    const primaryColor = String(body?.primaryColor || "#B57D2C");
    const accentColor = String(body?.accentColor || "#1A0F08");
    const bgColor = String(body?.bgColor || "#FFFFFF");
    const welTags: string[] = Array.isArray(body?.welTags) ? body.welTags : [];
    const nietTags: string[] = Array.isArray(body?.nietTags) ? body.nietTags : [];
    const sfeerWoorden: string[] = Array.isArray(body?.sfeerWoorden)
      ? body.sfeerWoorden.filter(Boolean)
      : [];

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is niet geconfigureerd op de server." },
        { status: 500 }
      );
    }

    const archetypeRule =
      ARCHETYPE_INSTRUCTIONS[logoType] || ARCHETYPE_INSTRUCTIONS.combinatiemerk;

    // 1. Probeer eerst Gemini Native Image Generation (indien billing actief op API key)
    const imagePrompt = [
      `Design a single flat professional vector-style brand logo on a clean solid ${bgColor} background.`,
      `Company name: "${name}"${subtitle ? `, tagline: "${subtitle}"` : ""}${initials ? `, initials: "${initials}"` : ""}.`,
      `Logo archetype: ${logoType}. ${archetypeRule}`,
      `Strict brand colors: primary ${primaryColor}, secondary/dark ${accentColor}, background ${bgColor}.`,
      welTags.length ? `Include subtle visual inspiration from: ${welTags.join(", ")}.` : "",
      nietTags.length ? `Strictly AVOID: ${nietTags.join(", ")}.` : "",
      sfeerWoorden.length ? `Brand mood & style: ${sfeerWoorden.join(", ")}.` : "",
      `Rules: flat clean graphic design, studio quality, sharp edges, centered with generous margins, NO 3D mockups, NO photo backgrounds, NO watermarks, exact Dutch spelling of "${name}".`,
    ]
      .filter(Boolean)
      .join(" ");

    for (const imgModel of ["gemini-2.5-flash-image"]) {
      try {
        const imgRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${imgModel}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(8000),
            body: JSON.stringify({
              contents: [{ parts: [{ text: imagePrompt }] }],
              generationConfig: { responseModalities: ["IMAGE", "TEXT"] },
            }),
          }
        );

        if (imgRes.ok) {
          const imgData = await imgRes.json();
          const parts = imgData.candidates?.[0]?.content?.parts || [];
          const inline = parts.find(
            (p: { inlineData?: { mimeType?: string; data?: string } }) =>
              p.inlineData?.data
          );
          if (inline?.inlineData?.data) {
            const mime = inline.inlineData.mimeType || "image/png";
            return NextResponse.json({
              success: true,
              format: "png",
              logoDataUrl: `data:${mime};base64,${inline.inlineData.data}`,
              model: imgModel,
            });
          }
        }
      } catch {
        // Fallback naar vector SVG generatie
      }
    }

    // 2. Betrouwbare Vector SVG Logo Generator via Gemini (werkt altijd + echt vectorbestand!)
    const svgPrompt = `You are a senior Dutch brand identity designer specializing in minimalist, timeless vector SVG logos.
Return ONLY a single valid standalone SVG element starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"> and ending with </svg>. Do NOT include markdown code fences, explanations, or comments outside the SVG.

Brief:
- Brand Name: "${name}"
${subtitle ? `- Tagline / Subtitle: "${subtitle}"` : ""}
${initials ? `- Monogram Initials: "${initials}"` : ""}
- Archetype: ${logoType}
- Archetype Rule: ${archetypeRule}
- Primary Color: ${primaryColor}
- Secondary / Dark Color: ${accentColor}
- Canvas Background: ${bgColor} (draw <rect width="400" height="400" fill="${bgColor}" /> as the first element)
${welTags.length ? `- Visual themes to include: ${welTags.join(", ")}` : ""}
${nietTags.length ? `- Strictly avoid: ${nietTags.join(", ")}` : ""}
${sfeerWoorden.length ? `- Brand vibe: ${sfeerWoorden.join(", ")}` : ""}

Strict Craftsmanship Rules:
1. Clean, bold, balanced geometry with generous whitespace (stay within x=36..364, y=36..364). Prefer confident solid filled geometric shapes and clever negative space over flimsy thin hairlines.
2. If rendering "${name}", spell it 100% accurately, use text-anchor="middle" at x="200", and pick a font-size so the entire text fits easily inside 320px width (never clipped on left or right!).
3. Use clean web-safe typography stacks (Georgia, 'Times New Roman', serif OR system-ui, 'Segoe UI', Arial, sans-serif) with intentional font-weight and letter-spacing.
4. No external URLs, no <image>, no <script>, no messy clutter. Make it look like an authentic, refined agency logo concept.`;

    const svgModels = [
      "gemini-flash-lite-latest",
      "gemini-3.5-flash-lite",
      "gemini-flash-latest",
      "gemini-3.1-flash-lite",
      "gemini-flash-lite-latest",
    ];

    for (let i = 0; i < svgModels.length; i++) {
      const model = svgModels[i];
      if (i > 0) {
        await new Promise((r) => setTimeout(r, 400));
      }
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(22000),
            body: JSON.stringify({
              contents: [{ parts: [{ text: svgPrompt }] }],
              generationConfig: {
                temperature: 0.85,
                maxOutputTokens: 3000,
              },
            }),
          }
        );

        if (!res.ok) continue;

        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const svg = sanitizeSvg(text);

        if (svg) {
          const base64 = Buffer.from(svg, "utf8").toString("base64");
          return NextResponse.json({
            success: true,
            format: "svg",
            logoDataUrl: `data:image/svg+xml;base64,${base64}`,
            svgCode: svg,
            model,
          });
        }
      } catch {
        continue;
      }
    }

    return NextResponse.json(
      {
        error:
          "AI kon dit moment geen logo genereren. Probeer het over een paar seconden nog eens.",
      },
      { status: 503 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Interne serverfout";
    console.error("Fout in /api/logo/generate:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
