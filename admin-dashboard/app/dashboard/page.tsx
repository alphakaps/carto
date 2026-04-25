"use client";
import { useEffect, useState } from "react";
import { api, Stats } from "@/lib/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => { api.getStats().then(setStats).catch(() => {}); }, []);

  const cards = stats ? [
    { label: "Total km mapped",  value: stats.total_km + " km", color: "text-blue-600",   bg: "bg-blue-50"  },
    { label: "Approved features",value: stats.approved,          color: "text-green-600",  bg: "bg-green-50" },
    { label: "Pending review",   value: stats.pending,           color: "text-yellow-600", bg: "bg-yellow-50"},
    { label: "Rejected",         value: stats.rejected,          color: "text-red-500",    bg: "bg-red-50"   },
    { label: "Highways",         value: stats.highways,          color: "text-red-500",    bg: "bg-red-50"   },
    { label: "Roads",            value: stats.roads,             color: "text-blue-600",   bg: "bg-blue-50"  },
    { label: "Avenues",          value: stats.avenues,           color: "text-green-600",  bg: "bg-green-50" },
    { label: "Cities",           value: stats.cities,            color: "text-amber-600",  bg: "bg-amber-50" },
  ] : [];

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
      <p className="text-sm text-gray-500 mb-8">National cartography of Guinea — overview</p>

      {stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => (
            <div key={c.label} className={`rounded-2xl ${c.bg} p-5 ring-1 ring-black/5`}>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{c.label}</p>
              <p className={`mt-2 text-2xl font-bold ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-400 text-sm">Loading stats…</p>
      )}
    </div>
  );
}
