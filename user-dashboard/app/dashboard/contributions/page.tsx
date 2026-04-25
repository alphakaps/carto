"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { api, GeoJSONFeature, TYPE_COLORS } from "@/lib/api";

const STATUS_STYLE: Record<string, string> = {
  pending:  "bg-yellow-100 text-yellow-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-600",
};

export default function ContributionsPage() {
  const { accessToken } = useAuth();
  const [features, setFeatures] = useState<GeoJSONFeature[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!accessToken) return;
    api.getMyFeatures(accessToken)
      .then((fc) => setFeatures(fc.features))
      .finally(() => setLoading(false));
  }, [accessToken]);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">My Contributions</h1>

      {loading ? (
        <p className="text-gray-400">Loading…</p>
      ) : features.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-gray-200">
          <p className="text-gray-500">No contributions yet.</p>
          <a href="/dashboard/map" className="mt-3 inline-block text-sm font-medium text-blue-600 hover:underline">
            Go draw your first road →
          </a>
        </div>
      ) : (
        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                {["Name", "Type", "Region", "Length", "Status", "Submitted"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {features.map((f) => {
                const p = f.properties;
                return (
                  <tr key={f.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize text-gray-600">
                        <span className="w-2 h-2 rounded-full inline-block" style={{ background: TYPE_COLORS[p.type] ?? "#94a3b8" }} />
                        {p.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.region ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-500">{p.length_km ? `${p.length_km} km` : "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[p.status] ?? ""}`}>
                        {p.status}
                      </span>
                      {p.status === "rejected" && p.rejection_note && (
                        <p className="mt-0.5 text-xs text-red-500">{p.rejection_note}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
