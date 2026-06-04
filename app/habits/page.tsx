"use client";
import { useEffect, useState } from "react";

interface Habit {
  id: number;
  name: string;
  description: string;
  frequency: "daily" | "weekly";
  doneToday: boolean;
  streak: number;
  recentDates: string[];
  created_at: string;
}

function last7Days(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
}

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", frequency: "daily" });
  const [saving, setSaving] = useState(false);
  const days = last7Days();

  async function load() {
    const res = await fetch("/api/habits");
    setHabits(await res.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function addHabit() {
    if (!form.name.trim()) return;
    setSaving(true);
    await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ name: "", description: "", frequency: "daily" });
    setShowForm(false);
    setSaving(false);
    load();
  }

  async function toggle(habit: Habit) {
    await fetch(`/api/habits/${habit.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toggle: true }),
    });
    load();
  }

  async function deleteHabit(id: number) {
    await fetch(`/api/habits/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Habits</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + New habit
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-6">
          <input
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-sky-400"
            placeholder="Habit name (e.g. Morning run)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && addHabit()}
          />
          <textarea
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm mb-3 resize-none focus:outline-none focus:ring-2 focus:ring-sky-400"
            placeholder="Description (optional)"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <select
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm mb-4 w-full focus:outline-none focus:ring-2 focus:ring-sky-400"
            value={form.frequency}
            onChange={(e) => setForm({ ...form, frequency: e.target.value })}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
          <div className="flex gap-2">
            <button
              onClick={addHabit}
              disabled={saving}
              className="bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              {saving ? "Saving…" : "Add habit"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="text-sm text-slate-500 hover:text-slate-700 px-4 py-2 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* 7-day header */}
      {!loading && habits.length > 0 && (
        <div className="flex items-center mb-2 px-4">
          <div className="flex-1" />
          <div className="flex gap-1.5">
            {days.map((d) => (
              <div key={d} className="w-7 text-center text-[10px] text-slate-400 font-medium">
                {new Date(d + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 1)}
              </div>
            ))}
          </div>
          <div className="w-16 text-right text-[10px] text-slate-400 font-medium pr-1">Streak</div>
          <div className="w-6" />
        </div>
      )}

      {loading ? (
        <p className="text-slate-400 text-sm">Loading…</p>
      ) : habits.length === 0 ? (
        <p className="text-slate-400 text-sm text-center py-16">No habits yet. Add one above.</p>
      ) : (
        <div className="space-y-2">
          {habits.map((habit) => (
            <div
              key={habit.id}
              className="bg-white rounded-xl px-4 py-3 border border-slate-100 shadow-sm flex items-center gap-3"
            >
              <button
                onClick={() => toggle(habit)}
                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 transition-all text-sm ${
                  habit.doneToday
                    ? "bg-emerald-500 border-emerald-500 text-white"
                    : "border-slate-300 hover:border-sky-400"
                }`}
              >
                {habit.doneToday && "✓"}
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{habit.name}</p>
                {habit.description && (
                  <p className="text-xs text-slate-400 truncate">{habit.description}</p>
                )}
              </div>
              {/* 7-day dots */}
              <div className="flex gap-1.5 shrink-0">
                {days.map((d) => (
                  <div
                    key={d}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] ${
                      habit.recentDates.includes(d)
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-100 text-slate-300"
                    }`}
                  >
                    {habit.recentDates.includes(d) ? "✓" : ""}
                  </div>
                ))}
              </div>
              {/* streak */}
              <div className="w-16 text-right shrink-0">
                {habit.streak > 0 ? (
                  <span className="text-sm font-bold text-amber-500">{habit.streak} {habit.streak === 1 ? "day" : "days"}</span>
                ) : (
                  <span className="text-xs text-slate-300">—</span>
                )}
              </div>
              <button
                onClick={() => deleteHabit(habit.id)}
                className="text-slate-300 hover:text-red-400 text-sm transition-colors ml-1"
                title="Delete"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
