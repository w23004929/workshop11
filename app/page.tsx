import getDb from "@/lib/db";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Task { id: number; completed: number; due_date: string | null }
interface Habit { id: number }
interface HabitCompletion { habit_id: number; completed_date: string }
interface Goal { id: number; status: string }
interface Milestone { goal_id: number; completed: number }

export default function Dashboard() {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);

  const tasks = db.prepare("SELECT id, completed, due_date FROM tasks").all() as Task[];
  const habits = db.prepare("SELECT id FROM habits").all() as Habit[];
  const habitCompletions = db.prepare(
    "SELECT habit_id, completed_date FROM habit_completions WHERE completed_date = ?"
  ).all(today) as HabitCompletion[];
  const goals = db.prepare("SELECT id, status FROM goals").all() as Goal[];
  const milestones = db.prepare("SELECT goal_id, completed FROM milestones").all() as Milestone[];

  const openTasks = tasks.filter((t) => !t.completed).length;
  const overdue = tasks.filter(
    (t) => !t.completed && t.due_date && t.due_date < today
  ).length;
  const doneHabitsToday = habitCompletions.length;
  const activeGoals = goals.filter((g) => g.status === "active").length;
  const totalMilestones = milestones.length;
  const doneMilestones = milestones.filter((m) => m.completed).length;

  const stats = [
    {
      label: "Open Tasks",
      value: openTasks,
      sub: overdue > 0 ? `${overdue} overdue` : "all on track",
      color: overdue > 0 ? "text-red-500" : "text-emerald-500",
      href: "/tasks",
    },
    {
      label: "Habits Today",
      value: `${doneHabitsToday}/${habits.length}`,
      sub: habits.length === 0 ? "add a habit" : doneHabitsToday === habits.length ? "all done!" : "keep going",
      color: doneHabitsToday === habits.length ? "text-emerald-500" : "text-amber-500",
      href: "/habits",
    },
    {
      label: "Active Goals",
      value: activeGoals,
      sub: totalMilestones > 0 ? `${doneMilestones}/${totalMilestones} milestones` : "no milestones yet",
      color: "text-sky-500",
      href: "/goals",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-1">Good day!</h1>
      <p className="text-slate-500 mb-8 text-sm">
        {new Date().toLocaleDateString("en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
          >
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">{s.label}</p>
            <p className="text-3xl font-bold text-slate-800 mb-1">{s.value}</p>
            <p className={`text-xs font-medium ${s.color}`}>{s.sub}</p>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">Quick links</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { href: "/tasks", label: "+ Add task" },
            { href: "/habits", label: "+ Add habit" },
            { href: "/goals", label: "+ Add goal" },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-sm px-4 py-2 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-slate-600 font-medium transition-colors"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
