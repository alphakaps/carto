"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { api, GeoJSONFeature, TYPE_COLORS } from "@/lib/api";

const STATUS_DOT: Record<string, string> = {
  pending: "bg-yellow-400", approved: "bg-green-500", rejected: "bg-red-400",
};

export default function ReviewPage() {
  const { accessToken } = useAuth();
  const [features, setFeatures] = useState<GeoJSONFeature[]>([]);
  const [selected, setSelected] = useState<GeoJSONFeature | null>(null);
  const [note, setNote]         = useState("");
  const [busy, setBusy]         = useState(false);
  const [loading, setLoading]   = useState(true);

  const load = () => {
    if (!accessToken) return;
    api.getPendingFeatures(accessToken)
      .then((fc) => setFeatures(fc.features))
      .finally(() => setLoading(false));
  };
  useEffect(load, [accessToken]);

  async function act(action: "approve" | "reject") {
    if (!selected || !accessToken) return;
    setBusy(true);
    try {
      await api.reviewFeature(accessToken, selected.id, action, note || undefined);
      setSelected(null); setNote(""); load();
    } finally { setBusy(false); }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Review Queue</h1>
        <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-700">
          {features.length} pending
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* List */}
        <div className="space-y-2 max-h-[75vh] overflow-y-auto">
          {loading && <p className="text-gray-400 text-sm">Loading…</p>}
          {!loading && features.length === 0 && (
            <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-gray-200 text-gray-400 text-sm">
              No pending submissions
            </div>
          )}
          {features.map((f) => (
            <button key={f.id} onClick={() => { setSelected(f); setNote(""); }}
              className={`w-full text-left rounded-xl p-4 ring-1 transition-colors ${
                selected?.id === f.id ? "ring-gray-900 bg-gray-900 text-white" : "ring-gray-200 bg-white hover:bg-gray-50"}`}>
              <div className="flex items-center justify-between">
                <span className="font-medium">{f.properties.name}</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize opacity-70">
                  <span className="w-2 h-2 rounded-full" style={{ background: TYPE_COLORS[f.properties.type] ?? "#94a3b8" }} />
                  {f.properties.type}
                </span>
              </div>
              <div className="mt-1 text-xs opacity-60">
                {f.properties.region ?? "—"}{f.properties.prefecture ? ` · ${f.properties.prefecture}` : ""}
                {f.properties.length_km ? ` · ${f.properties.length_km} km` : ""}
              </div>
              <div className="mt-1 text-xs opacity-50">
                By {f.properties.submitted_by_name ?? "unknown"} · {new Date(f.properties.created_at).toLocaleDateString()}
              </div>
            </button>
          ))}
        </div>

        {/* Detail panel */}
        <div className="rounded-2xl bg-white ring-1 ring-gray-200 overflow-hidden flex flex-col">
          {selected ? (
            <div className="p-6 flex-1 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{selected.properties.name}</h3>
                <span className="inline-block mt-1 rounded-full px-2 py-0.5 text-xs font-semibold capitalize"
                  style={{ background: TYPE_COLORS[selected.properties.type] + "20", color: TYPE_COLORS[selected.properties.type] }}>
                  {selected.properties.type}
                </span>
              </div>
              <div className="space-y-2">
                {[
                  ["Region",      selected.properties.region],
                  ["Prefecture",  selected.properties.prefecture],
                  ["Length",      selected.properties.length_km ? `${selected.properties.length_km} km` : null],
                  ["Submitted by",selected.properties.submitted_by_name],
                  ["Date",        new Date(selected.properties.created_at).toLocaleDateString()],
                ].filter(([,v]) => v).map(([k,v]) => (
                  <div key={k as string} className="flex text-sm gap-2">
                    <span className="text-gray-400 w-28 shrink-0">{k}</span>
                    <span className="text-gray-800">{v as string}</span>
                  </div>
                ))}
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 block mb-1">Rejection note (optional)</label>
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reason for rejection…"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-gray-400" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => act("reject")} disabled={busy}
                  className="flex-1 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50">
                  Reject
                </button>
                <button onClick={() => act("approve")} disabled={busy}
                  className="flex-1 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">
                  Approve
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center text-gray-400 text-sm p-10">
              Select a submission to review
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
