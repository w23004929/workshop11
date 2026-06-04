"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/", label: "Dashboard", icon: "⊞" },
  { href: "/tasks", label: "Tasks", icon: "✓" },
  { href: "/habits", label: "Habits", icon: "⟳" },
  { href: "/goals", label: "Goals", icon: "◎" },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="w-56 min-h-screen bg-slate-900 text-slate-100 flex flex-col py-8 px-4 shrink-0">
      <div className="mb-10">
        <span className="text-xl font-bold tracking-tight text-white">Life Manager</span>
      </div>
      <nav className="flex flex-col gap-1">
        {nav.map(({ href, label, icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              path === href
                ? "bg-sky-500 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <span className="text-base">{icon}</span>
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
