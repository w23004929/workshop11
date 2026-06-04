import { NextRequest, NextResponse } from "next/server";
import getDb from "@/lib/db";

export async function GET() {
  const db = getDb();
  const tasks = db
    .prepare(
      "SELECT * FROM tasks ORDER BY completed ASC, priority DESC, due_date ASC, created_at DESC"
    )
    .all();
  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const { title, description, priority, due_date } = await req.json();
  if (!title?.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  const db = getDb();
  const result = db
    .prepare(
      "INSERT INTO tasks (title, description, priority, due_date) VALUES (?, ?, ?, ?)"
    )
    .run(title.trim(), description ?? "", priority ?? "medium", due_date ?? null);
  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(result.lastInsertRowid);
  return NextResponse.json(task, { status: 201 });
}
