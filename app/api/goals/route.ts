import { NextRequest, NextResponse } from "next/server";
import getDb from "@/lib/db";

interface GoalRow { id: number; title: string; description: string; target_date: string | null; status: string; created_at: string }

export async function GET() {
  const db = getDb();
  const goals = db.prepare("SELECT * FROM goals ORDER BY status ASC, target_date ASC, created_at DESC").all() as GoalRow[];

  const withMilestones = goals.map((g) => {
    const milestones = db
      .prepare("SELECT * FROM milestones WHERE goal_id = ? ORDER BY created_at ASC")
      .all(g.id);
    return { ...g, milestones };
  });

  return NextResponse.json(withMilestones);
}

export async function POST(req: NextRequest) {
  const { title, description, target_date } = await req.json();
  if (!title?.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  const db = getDb();
  const result = db
    .prepare("INSERT INTO goals (title, description, target_date) VALUES (?, ?, ?)")
    .run(title.trim(), description ?? "", target_date ?? null);
  const goal = db.prepare("SELECT * FROM goals WHERE id = ?").get(result.lastInsertRowid) as GoalRow;
  return NextResponse.json({ ...goal, milestones: [] }, { status: 201 });
}
