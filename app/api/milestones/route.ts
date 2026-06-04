import { NextRequest, NextResponse } from "next/server";
import getDb from "@/lib/db";

export async function POST(req: NextRequest) {
  const { goal_id, title } = await req.json();
  if (!goal_id || !title?.trim()) {
    return NextResponse.json({ error: "goal_id and title are required" }, { status: 400 });
  }
  const db = getDb();
  const result = db
    .prepare("INSERT INTO milestones (goal_id, title) VALUES (?, ?)")
    .run(Number(goal_id), title.trim());
  const milestone = db.prepare("SELECT * FROM milestones WHERE id = ?").get(result.lastInsertRowid);
  return NextResponse.json(milestone, { status: 201 });
}
