import { NextRequest, NextResponse } from "next/server";
import getDb from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const db = getDb();

  if ("completed" in body) {
    db.prepare("UPDATE milestones SET completed = ? WHERE id = ?").run(body.completed ? 1 : 0, Number(id));
  }
  if ("title" in body) {
    db.prepare("UPDATE milestones SET title = ? WHERE id = ?").run(body.title, Number(id));
  }
  const milestone = db.prepare("SELECT * FROM milestones WHERE id = ?").get(Number(id));
  return NextResponse.json(milestone);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM milestones WHERE id = ?").run(Number(id));
  return NextResponse.json({ success: true });
}
