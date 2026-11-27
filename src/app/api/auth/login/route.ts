import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { ensureSchema, getPool } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";

interface UserRow extends RowDataPacket {
  id: string;
  email: string;
  name: string | null;
  password_hash: string | null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Vul zowel een e-mailadres als wachtwoord in." },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();
    const [rows] = await pool.execute<UserRow[]>(
      "SELECT id, email, name, password_hash FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    const user = rows[0];
    if (!user) {
      return NextResponse.json(
        { error: "Onjuist e-mailadres of wachtwoord." },
        { status: 401 }
      );
    }

    if (!user.password_hash) {
      return NextResponse.json(
        {
          error:
            "Dit account is aangemaakt met Google. Klik op 'Inloggen met Google'.",
        },
        { status: 401 }
      );
    }

    const valid = verifyPassword(password, user.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: "Onjuist e-mailadres of wachtwoord." },
        { status: 401 }
      );
    }

    await setSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    return NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Kon niet verbinden met de database. Controleer de database-instellingen op de server." },
      { status: 500 }
    );
  }
}
