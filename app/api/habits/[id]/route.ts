import { NextRequest, NextResponse } from "next/server";
import getDb from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const db = getDb();

  if ("toggle" in body) {
    const today = new Date().toISOString().slice(0, 10);
    const existing = db
      .prepare("SELECT id FROM habit_completions WHERE habit_id = ? AND completed_date = ?")
      .get(Number(id), today);
    if (existing) {
      db.prepare("DELETE FROM habit_completions WHERE habit_id = ? AND completed_date = ?").run(Number(id), today);
    } else {
      db.prepare("INSERT INTO habit_completions (habit_id, completed_date) VALUES (?, ?)").run(Number(id), today);
    }
    return NextResponse.json({ success: true, done: !existing });
  }

  const fields = ["name", "description", "frequency"];
  const updates: string[] = [];
  const values: unknown[] = [];
  for (const f of fields) {
    if (f in body) {
      updates.push(`${f} = ?`);
      values.push(body[f]);
    }
  }
  if (updates.length > 0) {
    values.push(Number(id));
    db.prepare(`UPDATE habits SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM habits WHERE id = ?").run(Number(id));
  return NextResponse.json({ success: true });
}
