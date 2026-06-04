import { NextRequest, NextResponse } from "next/server";
import getDb from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const db = getDb();

  const fields = ["title", "description", "target_date", "status"];
  const updates: string[] = [];
  const values: unknown[] = [];
  for (const f of fields) {
    if (f in body) {
      updates.push(`${f} = ?`);
      values.push(body[f]);
    }
  }
  if (updates.length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }
  values.push(Number(id));
  db.prepare(`UPDATE goals SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  const goal = db.prepare("SELECT * FROM goals WHERE id = ?").get(Number(id));
  const milestones = db.prepare("SELECT * FROM milestones WHERE goal_id = ? ORDER BY created_at ASC").all(Number(id));
  return NextResponse.json({ ...goal as object, milestones });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM goals WHERE id = ?").run(Number(id));
  return NextResponse.json({ success: true });
}
