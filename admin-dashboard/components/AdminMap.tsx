"use client";
import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { api, TYPE_COLORS, GeoJSONFeature } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

const GUINEA_CENTER: [number, number] = [-11.3, 10.5];
const CARTO_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const BASE = process.env.NEXT_PUBLIC_API_URL!;

export default function AdminMap() {
  const { accessToken } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [filter, setFilter] = useState<"all"|"pending"|"approved">("all");
  const [count, setCount] = useState(0);

  async function loadFeatures(map: maplibregl.Map, status: string) {
    const qs = status !== "all" ? `?status=${status}` : "";
    let fc;
    if (status === "pending" && accessToken) {
      fc = await api.getPendingFeatures(accessToken);
    } else {
      fc = await fetch(`${BASE}/features${qs}`).then((r) => r.json());
    }
    setCount(fc.features?.length ?? 0);
    const src = map.getSource("features") as maplibregl.GeoJSONSource | undefined;
    if (src) src.setData(fc);
  }

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current, style: CARTO_STYLE, center: GUINEA_CENTER, zoom: 7,
    });
    map.addControl(new maplibregl.NavigationControl(), "top-left");
    map.addControl(new maplibregl.ScaleControl(), "bottom-left");
    mapRef.current = map;

    map.on("load", () => {
      map.addSource("features", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      map.addLayer({ id: "feat-highway", type: "line", source: "features",
        filter: ["==", ["get","type"],"highway"],
        paint: { "line-color": TYPE_COLORS.highway, "line-width": 5 } });
      map.addLayer({ id: "feat-road", type: "line", source: "features",
        filter: ["==", ["get","type"],"road"],
        paint: { "line-color": TYPE_COLORS.road, "line-width": 3 } });
      map.addLayer({ id: "feat-avenue", type: "line", source: "features",
        filter: ["==", ["get","type"],"avenue"],
        paint: { "line-color": TYPE_COLORS.avenue, "line-width": 2.5 } });
      map.addLayer({ id: "feat-city", type: "circle", source: "features",
        filter: ["==", ["get","type"],"city"],
        paint: { "circle-radius": 7, "circle-color": TYPE_COLORS.city,
                 "circle-stroke-color":"#fff", "circle-stroke-width": 2 } });
      map.addLayer({ id: "feat-labels", type: "symbol", source: "features",
        filter: ["!=",["get","type"],"city"],
        layout: { "symbol-placement":"line","text-field":["get","name"],"text-size":11 },
        paint: { "text-color":"#1f2937","text-halo-color":"#fff","text-halo-width":2 } });

      ["feat-highway","feat-road","feat-avenue","feat-city"].forEach((lyr) => {
        map.on("click", lyr, (e) => {
          const p = e.features?.[0]?.properties;
          if (!p) return;
          new maplibregl.Popup().setLngLat(e.lngLat)
            .setHTML(`<b>${p.name}</b><br/><span style="font-size:11px;color:#6b7280;text-transform:capitalize">${p.type}</span>
              ${p.region ? `<br/><span style="font-size:11px;color:#9ca3af">${p.region}</span>` : ""}
              ${p.length_km ? `<br/><span style="font-size:11px;color:#9ca3af">${p.length_km} km</span>` : ""}
              <br/><span style="font-size:11px;font-weight:600;color:${p.status==="approved"?"#16a34a":p.status==="pending"?"#d97706":"#dc2626"}">${p.status}</span>`)
            .addTo(map);
        });
        map.on("mouseenter", lyr, () => { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", lyr, () => { map.getCanvas().style.cursor = ""; });
      });

      loadFeatures(map, "all");
    });

    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    if (mapRef.current?.loaded()) loadFeatures(mapRef.current, filter);
  }, [filter, accessToken]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute top-4 left-14 z-10 flex gap-2">
        {(["all","approved","pending"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`rounded-lg px-4 py-2 text-sm font-medium shadow ring-1 capitalize transition-colors ${
              filter === f ? "bg-gray-900 text-white ring-gray-900" : "bg-white text-gray-700 ring-gray-200 hover:bg-gray-50"}`}>
            {f}
          </button>
        ))}
        <span className="flex items-center rounded-lg bg-white px-3 text-sm text-gray-500 shadow ring-1 ring-gray-200">
          {count} features
        </span>
      </div>
    </div>
  );
}
