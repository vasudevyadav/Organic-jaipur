import { NextRequest, NextResponse } from "next/server";
import { getD1 } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/validation";
import { hashPassword } from "@/lib/auth-customer";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const db = getD1();

    const record = await db.prepare(`
      SELECT id, userId
      FROM "PasswordResetToken"
      WHERE token = ?
        AND used = 0
        AND julianday(expiresAt) > julianday('now')
    `).bind(parsed.data.token)
      .first<{ id: string; userId: string }>();

    if (!record) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const results = await db.batch([
      db.prepare(`
        UPDATE "User"
        SET passwordHash = ?, updatedAt = ?
        WHERE id = ?
          AND EXISTS (
            SELECT 1 FROM "PasswordResetToken"
            WHERE id = ?
              AND userId = ?
              AND used = 0
              AND julianday(expiresAt) > julianday('now')
          )
      `).bind(
        passwordHash,
        new Date().toISOString(),
        record.userId,
        record.id,
        record.userId
      ),

      db.prepare(`
        DELETE FROM "Session"
        WHERE userId = ? AND changes() = 1
      `).bind(record.userId),

      db.prepare(`
        UPDATE "PasswordResetToken"
        SET used = 1
        WHERE userId = ?
          AND EXISTS (
            SELECT 1 FROM "User"
            WHERE id = ? AND passwordHash = ?
          )
      `).bind(
        record.userId,
        record.userId,
        passwordHash
      ),
    ]);

    if (results[0].meta.changes !== 1) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });

  } catch {
    return NextResponse.json(
      { error: "Password reset is temporarily unavailable." },
      { status: 503 }
    );
  }
}
