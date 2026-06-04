import { NextRequest, NextResponse } from "next/server";
import getDb from "@/lib/db";

interface HabitRow { id: number; name: string; description: string; frequency: string; created_at: string }

export async function GET() {
  const db = getDb();
  const habits = db.prepare("SELECT * FROM habits ORDER BY created_at ASC").all() as HabitRow[];
  const today = new Date().toISOString().slice(0, 10);

  const withStatus = habits.map((h) => {
    const completions = db
      .prepare("SELECT completed_date FROM habit_completions WHERE habit_id = ? ORDER BY completed_date DESC LIMIT 30")
      .all(h.id) as { completed_date: string }[];

    const dates = completions.map((c) => c.completed_date);
    const doneToday = dates.includes(today);

    let streak = 0;
    const check = new Date();
    while (true) {
      const d = check.toISOString().slice(0, 10);
      if (dates.includes(d)) {
        streak++;
        check.setDate(check.getDate() - 1);
      } else {
        break;
      }
    }

    return { ...h, doneToday, streak, recentDates: dates.slice(0, 7) };
  });

  return NextResponse.json(withStatus);
}

export async function POST(req: NextRequest) {
  const { name, description, frequency } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  const db = getDb();
  const result = db
    .prepare("INSERT INTO habits (name, description, frequency) VALUES (?, ?, ?)")
    .run(name.trim(), description ?? "", frequency ?? "daily");
  const habit = db.prepare("SELECT * FROM habits WHERE id = ?").get(result.lastInsertRowid);
  return NextResponse.json(habit, { status: 201 });
}
