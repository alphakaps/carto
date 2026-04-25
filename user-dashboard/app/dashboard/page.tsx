"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { api, FeatureStats } from "@/lib/api";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<FeatureStats | null>(null);

  useEffect(() => {
    api.getStats().then(setStats).catch(() => {});
  }, []);

  const mapStats = stats
    ? [
        { label: "Total Roads Mapped", value: stats.total_km + " km", color: "text-blue-600" },
        { label: "Approved Features",  value: stats.approved,          color: "text-green-600" },
        { label: "Pending Review",     value: stats.pending,           color: "text-yellow-600" },
        { label: "Highways",           value: stats.highways,          color: "text-red-500" },
        { label: "Roads",              value: stats.roads,             color: "text-blue-500" },
        { label: "Avenues",            value: stats.avenues,           color: "text-green-500" },
        { label: "Cities",             value: stats.cities,            color: "text-amber-500" },
      ]
    : [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">
        Welcome back, {user?.name ?? user?.email}
      </h1>
      <p className="text-sm text-gray-500 mb-8">
        Help map Guinea — draw roads, avenues and cities to build the national reference.
      </p>

      {/* Quick actions */}
      <div className="flex gap-3 mb-8">
        <Link href="/dashboard/map"
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
          + Draw a road
        </Link>
        <Link href="/map" target="_blank"
          className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
          View public map
        </Link>
      </div>

      {/* Map statistics */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {mapStats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{s.label}</p>
              <p className={`mt-2 text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* User info */}
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 flex gap-6">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Account</p>
          <p className="mt-1 text-sm font-medium text-gray-800">{user?.email}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Role</p>
          <p className="mt-1 text-sm font-medium capitalize text-gray-800">{user?.role}</p>
        </div>
      </div>
    </div>
  );
}
