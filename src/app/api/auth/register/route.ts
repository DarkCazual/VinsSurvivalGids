import crypto from "crypto";
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { ensureSchema, getPool } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

interface ExistingUserRow extends RowDataPacket {
  id: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Vul een geldig e-mailadres in." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Wachtwoord moet minimaal 6 tekens lang zijn." },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();

    const [existing] = await pool.execute<ExistingUserRow[]>(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        {
          error:
            "Er bestaat al een account met dit e-mailadres. Kies 'Inloggen' of log in met Google.",
        },
        { status: 409 }
      );
    }

    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(password);

    await pool.execute(
      "INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)",
      [userId, email, passwordHash]
    );

    await setSessionCookie({
      id: userId,
      email,
      name: null,
    });

    return NextResponse.json({
      ok: true,
      user: { id: userId, email },
    });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Account aanmaken mislukt. Controleer de database-instellingen op de server." },
      { status: 500 }
    );
  }
}
