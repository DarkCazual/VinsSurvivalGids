import crypto from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import type { RowDataPacket } from "mysql2";
import { ensureSchema, getPool } from "@/lib/db";
import { getSiteUrl, setSessionCookie } from "@/lib/auth";

interface UserRow extends RowDataPacket {
  id: string;
  email: string;
  name: string | null;
  google_id: string | null;
}

export async function GET(request: Request) {
  const siteUrl = getSiteUrl(request);
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  if (errorParam) {
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent(
        "Inloggen met Google is geannuleerd of mislukt."
      )}`
    );
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get("vsg_oauth_state")?.value;
  cookieStore.set("vsg_oauth_state", "", { path: "/", maxAge: 0 });

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent(
        "Ongeldige of verlopen Google-inlogsessie. Probeer opnieuw."
      )}`
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent(
        "Google inloggen is nog niet volledig ingesteld op de server (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)."
      )}`
    );
  }

  try {
    const redirectUri = `${siteUrl}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      const errBody = await tokenRes.text();
      console.error("Google token exchange error:", errBody);
      return NextResponse.redirect(
        `${siteUrl}/login?error=${encodeURIComponent(
          "Google-verificatie mislukt. Controleer of de Redirect URI in Google Cloud Console klopt."
        )}`
      );
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      throw new Error("Geen access_token ontvangen van Google.");
    }

    const userRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    if (!userRes.ok) {
      throw new Error("Kon gebruikersprofiel niet ophalen bij Google.");
    }

    const googleUser = (await userRes.json()) as {
      id?: string;
      email?: string;
      name?: string;
    };

    const email = String(googleUser.email || "").trim().toLowerCase();
    const googleId = String(googleUser.id || "").trim();
    const name = googleUser.name ? String(googleUser.name).trim() : null;

    if (!email || !googleId) {
      throw new Error("Google gaf geen geldig e-mailadres terug.");
    }

    await ensureSchema();
    const pool = getPool();

    // Zoek gebruiker op google_id of e-mailadres
    const [rows] = await pool.execute<UserRow[]>(
      "SELECT id, email, name, google_id FROM users WHERE google_id = ? OR email = ? LIMIT 1",
      [googleId, email]
    );

    let userId: string;
    let userName: string | null = name;

    if (rows.length > 0) {
      const existing = rows[0];
      userId = existing.id;
      userName = existing.name || name;

      if (!existing.google_id) {
        await pool.execute(
          "UPDATE users SET google_id = ?, name = COALESCE(name, ?) WHERE id = ?",
          [googleId, name, userId]
        );
      }
    } else {
      userId = crypto.randomUUID();
      await pool.execute(
        "INSERT INTO users (id, email, name, google_id) VALUES (?, ?, ?, ?)",
        [userId, email, name, googleId]
      );
    }

    await setSessionCookie({
      id: userId,
      email,
      name: userName,
    });

    return NextResponse.redirect(`${siteUrl}/dashboard`);
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent(
        "Inloggen via Google is niet gelukt. Probeer het opnieuw."
      )}`
    );
  }
}
