"use client";

import { useState } from "react";
import { GUINEA_REGIONS, FEATURE_TYPES, CreateFeatureBody } from "@/lib/api";

export interface DrawnGeometry {
  geometry: GeoJSON.Geometry;
  startCoord?: [number, number];
  endCoord?: [number, number];
  pointCoord?: [number, number];
  lengthKm?: number;
}

interface Props {
  drawn: DrawnGeometry;
  onSubmit: (body: CreateFeatureBody) => Promise<void>;
  onCancel: () => void;
}

function fmt(coord: [number, number]) {
  const lat = Math.abs(coord[1]).toFixed(5) + (coord[1] >= 0 ? "° N" : "° S");
  const lng = Math.abs(coord[0]).toFixed(5) + (coord[0] >= 0 ? "° E" : "° W");
  return `${lat}, ${lng}`;
}

export default function FeatureForm({ drawn, onSubmit, onCancel }: Props) {
  const [name, setName]           = useState("");
  const [type, setType]           = useState("road");
  const [region, setRegion]       = useState("");
  const [prefecture, setPrefecture] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");

  const isLine  = drawn.geometry.type === "LineString";
  const isPoint = drawn.geometry.type === "Point";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!region) { setError("Please select a region"); return; }
    setError("");
    setLoading(true);
    try {
      await onSubmit({ name, type, region, prefecture: prefecture || undefined,
                       description: description || undefined, geometry: drawn.geometry });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="absolute top-4 right-4 z-10 w-80 rounded-2xl bg-white shadow-lg ring-1 ring-gray-200 overflow-hidden">
      <div className="bg-blue-600 px-5 py-4">
        <h2 className="text-base font-semibold text-white">Name this feature</h2>
        <p className="text-xs text-blue-200 mt-0.5">Coordinates detected automatically</p>
      </div>

      {/* Auto-detected coordinates */}
      <div className="bg-gray-50 border-b border-gray-100 px-5 py-3 space-y-1">
        {isLine && drawn.startCoord && (
          <>
            <CoordRow label="Start" value={fmt(drawn.startCoord)} />
            {drawn.endCoord && <CoordRow label="End" value={fmt(drawn.endCoord)} />}
            {drawn.lengthKm !== undefined && (
              <CoordRow label="Length" value={`${drawn.lengthKm.toFixed(2)} km`} />
            )}
          </>
        )}
        {isPoint && drawn.pointCoord && (
          <CoordRow label="Location" value={fmt(drawn.pointCoord)} />
        )}
      </div>

      <form onSubmit={handleSubmit} className="px-5 py-4 space-y-3">
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Name *</label>
          <input
            required value={name} onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Avenue de la République"
            className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Type *</label>
          <select
            required value={type} onChange={(e) => setType(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            {FEATURE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Region *</label>
          <select
            required value={region} onChange={(e) => setRegion(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Select region…</option>
            {GUINEA_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Prefecture / City</label>
          <input
            value={prefecture} onChange={(e) => setPrefecture(e.target.value)}
            placeholder="e.g. Kaloum"
            className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Description</label>
          <textarea
            rows={2} value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional notes…"
            className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 resize-none"
          />
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button" onClick={onCancel}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit" disabled={loading}
            className="flex-1 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Submitting…" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}

function CoordRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-xs">
      <span className="text-gray-400">{label}</span>
      <span className="font-mono text-gray-700">{value}</span>
    </div>
  );
}
