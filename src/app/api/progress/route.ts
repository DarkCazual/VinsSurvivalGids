import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { ensureSchema, getPool } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

interface ProgressRow extends RowDataPacket {
  h1_data: string | null;
  h2_data: string | null;
  h3_data: string | null;
  h5_data: string | null;
  brand_name: string | null;
  custom_style_active: number;
}

function safeJsonParse(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Niet ingelogd" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const pool = getPool();
    const [rows] = await pool.execute<ProgressRow[]>(
      "SELECT h1_data, h2_data, h3_data, h5_data, brand_name, custom_style_active FROM user_progress WHERE user_id = ? LIMIT 1",
      [user.id]
    );

    if (rows.length === 0) {
      return NextResponse.json({
        h1: null,
        h2: null,
        h3: null,
        h5: null,
        brandName: "",
        customStyleActive: false,
      });
    }

    const row = rows[0];
    return NextResponse.json({
      h1: safeJsonParse(row.h1_data),
      h2: safeJsonParse(row.h2_data),
      h3: safeJsonParse(row.h3_data),
      h5: safeJsonParse(row.h5_data),
      brandName: row.brand_name || "",
      customStyleActive: Boolean(row.custom_style_active),
    });
  } catch (err) {
    console.error("GET /api/progress error:", err);
    return NextResponse.json(
      { error: "Kon voortgang niet laden." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Niet ingelogd" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      h1?: unknown;
      h2?: unknown;
      h3?: unknown;
      h5?: unknown;
      brandName?: string;
      customStyleActive?: boolean;
    };

    await ensureSchema();
    const pool = getPool();

    // Zorg eerst dat de rij bestaat voor deze gebruiker
    await pool.execute(
      "INSERT IGNORE INTO user_progress (user_id) VALUES (?)",
      [user.id]
    );

    const updates: string[] = [];
    const params: (string | number | null)[] = [];

    if (body.h1 !== undefined) {
      updates.push("h1_data = ?");
      params.push(body.h1 === null ? null : JSON.stringify(body.h1));
    }
    if (body.h2 !== undefined) {
      updates.push("h2_data = ?");
      params.push(body.h2 === null ? null : JSON.stringify(body.h2));
    }
    if (body.h3 !== undefined) {
      updates.push("h3_data = ?");
      params.push(body.h3 === null ? null : JSON.stringify(body.h3));
    }
    if (body.h5 !== undefined) {
      updates.push("h5_data = ?");
      params.push(body.h5 === null ? null : JSON.stringify(body.h5));
    }
    if (body.brandName !== undefined) {
      updates.push("brand_name = ?");
      params.push(String(body.brandName).slice(0, 255));
    }
    if (body.customStyleActive !== undefined) {
      updates.push("custom_style_active = ?");
      params.push(body.customStyleActive ? 1 : 0);
    }

    if (updates.length > 0) {
      params.push(user.id);
      await pool.execute(
        `UPDATE user_progress SET ${updates.join(", ")} WHERE user_id = ?`,
        params
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PUT /api/progress error:", err);
    return NextResponse.json(
      { error: "Kon voortgang niet opslaan." },
      { status: 500 }
    );
  }
}
