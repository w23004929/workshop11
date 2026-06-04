"use client";
import { useEffect, useState } from "react";

interface Milestone {
  id: number;
  goal_id: number;
  title: string;
  completed: number;
}

interface Goal {
  id: number;
  title: string;
  description: string;
  target_date: string | null;
  status: "active" | "completed" | "paused";
  milestones: Milestone[];
  created_at: string;
}

const statusColors = {
  active: "bg-sky-100 text-sky-700",
  completed: "bg-emerald-100 text-emerald-700",
  paused: "bg-slate-100 text-slate-500",
};

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", target_date: "" });
  const [saving, setSaving] = useState(false);
  const [expandedGoal, setExpandedGoal] = useState<number | null>(null);
  const [newMilestone, setNewMilestone] = useState<Record<number, string>>({});

  async function load() {
    const res = await fetch("/api/goals");
    setGoals(await res.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function addGoal() {
    if (!form.title.trim()) return;
    setSaving(true);
    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, target_date: form.target_date || null }),
    });
    const goal = await res.json();
    setSaving(false);
    setForm({ title: "", description: "", target_date: "" });
    setShowForm(false);
    setExpandedGoal(goal.id);
    load();
  }

  async function updateStatus(goal: Goal, status: Goal["status"]) {
    await fetch(`/api/goals/${goal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function deleteGoal(id: number) {
    await fetch(`/api/goals/${id}`, { method: "DELETE" });
    load();
  }

  async function addMilestone(goalId: number) {
    const title = newMilestone[goalId]?.trim();
    if (!title) return;
    await fetch("/api/milestones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal_id: goalId, title }),
    });
    setNewMilestone((prev) => ({ ...prev, [goalId]: "" }));
    load();
  }

  async function toggleMilestone(m: Milestone) {
    await fetch(`/api/milestones/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: m.completed ? 0 : 1 }),
    });
    load();
  }

  async function deleteMilestone(id: number) {
    await fetch(`/api/milestones/${id}`, { method: "DELETE" });
    load();
  }

  const active = goals.filter((g) => g.status === "active");
  const paused = goals.filter((g) => g.status === "paused");
  const completed = goals.filter((g) => g.status === "completed");

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Goals</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + New goal
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-6">
          <input
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-sky-400"
            placeholder="Goal title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && addGoal()}
          />
          <textarea
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm mb-3 resize-none focus:outline-none focus:ring-2 focus:ring-sky-400"
            placeholder="Description (optional)"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="mb-4">
            <label className="text-xs text-slate-500 block mb-1">Target date (optional)</label>
            <input
              type="date"
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
              value={form.target_date}
              onChange={(e) => setForm({ ...form, target_date: e.target.value })}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={addGoal}
              disabled={saving}
              className="bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              {saving ? "Saving…" : "Add goal"}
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

      {loading ? (
        <p className="text-slate-400 text-sm">Loading…</p>
      ) : goals.length === 0 ? (
        <p className="text-slate-400 text-sm text-center py-16">No goals yet. Add one above.</p>
      ) : (
        <>
          {[["Active", active], ["Paused", paused], ["Completed", completed]].map(([label, list]) =>
            (list as Goal[]).length === 0 ? null : (
              <div key={label as string} className="mb-6">
                <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">{label as string}</h2>
                <div className="space-y-3">
                  {(list as Goal[]).map((goal) => {
                    const done = goal.milestones.filter((m) => m.completed).length;
                    const total = goal.milestones.length;
                    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                    const isExpanded = expandedGoal === goal.id;

                    return (
                      <div key={goal.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div
                          className="p-4 cursor-pointer hover:bg-slate-50 transition-colors"
                          onClick={() => setExpandedGoal(isExpanded ? null : goal.id)}
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="text-sm font-semibold text-slate-800">{goal.title}</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[goal.status]}`}>
                                  {goal.status}
                                </span>
                              </div>
                              {goal.description && (
                                <p className="text-xs text-slate-400 mt-0.5 truncate">{goal.description}</p>
                              )}
                              {goal.target_date && (
                                <p className="text-xs text-slate-400 mt-0.5">Target: {goal.target_date}</p>
                              )}
                              {total > 0 && (
                                <div className="mt-2">
                                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                                    <span>{done}/{total} milestones</span>
                                    <span>{pct}%</span>
                                  </div>
                                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-sky-500 rounded-full transition-all"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                            <span className="text-slate-300 text-xs">{isExpanded ? "▲" : "▼"}</span>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="border-t border-slate-100 px-4 pb-4 pt-3">
                            {/* Milestones */}
                            {goal.milestones.length > 0 && (
                              <div className="space-y-2 mb-3">
                                {goal.milestones.map((m) => (
                                  <div key={m.id} className="flex items-center gap-2">
                                    <button
                                      onClick={() => toggleMilestone(m)}
                                      className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors text-xs ${
                                        m.completed
                                          ? "bg-emerald-500 border-emerald-500 text-white"
                                          : "border-slate-300 hover:border-sky-400"
                                      }`}
                                    >
                                      {m.completed && "✓"}
                                    </button>
                                    <span className={`text-sm flex-1 ${m.completed ? "line-through text-slate-400" : "text-slate-700"}`}>
                                      {m.title}
                                    </span>
                                    <button
                                      onClick={() => deleteMilestone(m.id)}
                                      className="text-slate-300 hover:text-red-400 text-xs"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Add milestone */}
                            <div className="flex gap-2 mb-4">
                              <input
                                className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                                placeholder="Add milestone…"
                                value={newMilestone[goal.id] ?? ""}
                                onChange={(e) =>
                                  setNewMilestone((prev) => ({ ...prev, [goal.id]: e.target.value }))
                                }
                                onKeyDown={(e) => e.key === "Enter" && addMilestone(goal.id)}
                              />
                              <button
                                onClick={() => addMilestone(goal.id)}
                                className="bg-slate-100 hover:bg-sky-100 hover:text-sky-700 text-slate-600 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                              >
                                Add
                              </button>
                            </div>

                            {/* Status actions */}
                            <div className="flex flex-wrap gap-2">
                              {goal.status !== "active" && (
                                <button
                                  onClick={() => updateStatus(goal, "active")}
                                  className="text-xs px-3 py-1 rounded-lg bg-sky-100 text-sky-700 hover:bg-sky-200 font-medium"
                                >
                                  Mark active
                                </button>
                              )}
                              {goal.status !== "completed" && (
                                <button
                                  onClick={() => updateStatus(goal, "completed")}
                                  className="text-xs px-3 py-1 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 font-medium"
                                >
                                  Mark completed
                                </button>
                              )}
                              {goal.status !== "paused" && (
                                <button
                                  onClick={() => updateStatus(goal, "paused")}
                                  className="text-xs px-3 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 font-medium"
                                >
                                  Pause
                                </button>
                              )}
                              <button
                                onClick={() => deleteGoal(goal.id)}
                                className="text-xs px-3 py-1 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 font-medium ml-auto"
                              >
                                Delete goal
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}
