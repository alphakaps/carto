"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useAuth } from "@/lib/auth-context";
import { api, GeoJSONFeature, GeoJSONFeatureCollection, TYPE_COLORS } from "@/lib/api";

const MapDisplay = dynamic(() => import("@/components/MapDisplay"), { ssr: false,
  loading: () => <div className="flex items-center justify-center h-full text-gray-400 text-sm">Loading map…</div> });

export default function ReviewPage() {
  const { user, accessToken } = useAuth();
  const [features, setFeatures] = useState<GeoJSONFeature[]>([]);
  const [selected, setSelected] = useState<GeoJSONFeature | null>(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fc: GeoJSONFeatureCollection = { type: "FeatureCollection", features };

  const load = () => {
    if (!accessToken) return;
    api.getPendingFeatures(accessToken)
      .then((data) => setFeatures(data.features))
      .finally(() => setLoading(false));
  };

  useEffect(load, [accessToken]);

  if (user?.role !== "admin") return <p className="text-red-500 font-medium">Access denied.</p>;

  async function act(action: "approve" | "reject") {
    if (!selected || !accessToken) return;
    setActionLoading(true);
    try {
      await api.reviewFeature(accessToken, selected.id, action, note || undefined);
      setSelected(null);
      setNote("");
      load();
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Review Queue</h1>
        <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-700">
          {features.length} pending
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* List */}
        <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
          {loading && <p className="text-gray-400 text-sm">Loading…</p>}
          {!loading && features.length === 0 && (
            <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-gray-200 text-gray-500 text-sm">
              No pending submissions
            </div>
          )}
          {features.map((f) => (
            <button
              key={f.id}
              onClick={() => { setSelected(f); setNote(""); }}
              className={`w-full text-left rounded-xl p-4 ring-1 transition-colors ${
                selected?.id === f.id
                  ? "ring-blue-500 bg-blue-50"
                  : "ring-gray-200 bg-white hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">{f.properties.name}</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize text-gray-500">
                  <span className="w-2 h-2 rounded-full" style={{ background: TYPE_COLORS[f.properties.type] ?? "#94a3b8" }} />
                  {f.properties.type}
                </span>
              </div>
              <div className="mt-1 text-xs text-gray-500">
                {f.properties.region ?? "—"}
                {f.properties.prefecture ? ` · ${f.properties.prefecture}` : ""}
                {f.properties.length_km ? ` · ${f.properties.length_km} km` : ""}
              </div>
              <div className="mt-1 text-xs text-gray-400">
                By {f.properties.submitted_by_name ?? "unknown"} · {new Date(f.properties.created_at).toLocaleDateString()}
              </div>
            </button>
          ))}
        </div>

        {/* Detail + map */}
        <div className="rounded-2xl bg-white ring-1 ring-gray-200 overflow-hidden flex flex-col">
          {selected ? (
            <>
              <div className="h-60">
                <MapDisplay highlightId={selected.id} data={fc} />
              </div>
              <div className="p-5 flex-1 space-y-3">
                <h3 className="font-semibold text-gray-900">{selected.properties.name}</h3>
                {[
                  ["Type", selected.properties.type],
                  ["Region", selected.properties.region],
                  ["Prefecture", selected.properties.prefecture],
                  ["Length", selected.properties.length_km ? `${selected.properties.length_km} km` : null],
                  ["Description", (selected.properties as any).description],
                ].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k as string} className="flex text-sm gap-2">
                    <span className="text-gray-400 w-24 shrink-0">{k}</span>
                    <span className="text-gray-800 capitalize">{v as string}</span>
                  </div>
                ))}
                <div>
                  <label className="text-xs font-medium text-gray-500 block mb-1">Rejection note (if rejecting)</label>
                  <input
                    value={note} onChange={(e) => setNote(e.target.value)}
                    placeholder="Optional reason…"
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => act("reject")} disabled={actionLoading}
                    className="flex-1 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => act("approve")} disabled={actionLoading}
                    className="flex-1 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    Approve
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-gray-400 text-sm p-8">
              Select a submission to review
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
