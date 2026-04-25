"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";

const GUINEA_CENTER: [number, number] = [-11.3, 10.5];
const CARTO_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:6002/api";

const TYPE_COLORS: Record<string, string> = {
  highway: "#ef4444",
  road:    "#3b82f6",
  avenue:  "#22c55e",
  city:    "#f59e0b",
  district:"#a855f7",
};

export default function PublicMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [stats, setStats] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    fetch(`${API}/features/stats`)
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: CARTO_STYLE,
      center: GUINEA_CENTER,
      zoom: 7,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-left");
    map.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true } }), "top-left");
    map.addControl(new maplibregl.ScaleControl(), "bottom-left");

    mapRef.current = map;

    map.on("load", async () => {
      const fc = await fetch(`${API}/features`)
        .then((r) => r.json())
        .catch(() => ({ type: "FeatureCollection", features: [] }));

      map.addSource("features", { type: "geojson", data: fc });

      map.addLayer({ id: "feat-highway", type: "line", source: "features",
        filter: ["==", ["get", "type"], "highway"],
        paint: { "line-color": TYPE_COLORS.highway, "line-width": 5 } });
      map.addLayer({ id: "feat-road", type: "line", source: "features",
        filter: ["==", ["get", "type"], "road"],
        paint: { "line-color": TYPE_COLORS.road, "line-width": 3 } });
      map.addLayer({ id: "feat-avenue", type: "line", source: "features",
        filter: ["==", ["get", "type"], "avenue"],
        paint: { "line-color": TYPE_COLORS.avenue, "line-width": 2.5 } });
      map.addLayer({ id: "feat-district", type: "line", source: "features",
        filter: ["==", ["get", "type"], "district"],
        paint: { "line-color": TYPE_COLORS.district, "line-width": 2 } });
      map.addLayer({ id: "feat-city", type: "circle", source: "features",
        filter: ["==", ["get", "type"], "city"],
        paint: { "circle-radius": 7, "circle-color": TYPE_COLORS.city,
                 "circle-stroke-color": "#fff", "circle-stroke-width": 2 } });
      map.addLayer({ id: "feat-line-labels", type: "symbol", source: "features",
        filter: ["!=", ["get", "type"], "city"],
        layout: { "symbol-placement": "line", "text-field": ["get", "name"], "text-size": 11 },
        paint: { "text-color": "#1f2937", "text-halo-color": "#fff", "text-halo-width": 2 } });
      map.addLayer({ id: "feat-city-labels", type: "symbol", source: "features",
        filter: ["==", ["get", "type"], "city"],
        layout: { "text-field": ["get", "name"], "text-size": 12,
                  "text-offset": [0, 1.2], "text-anchor": "top" },
        paint: { "text-color": "#1f2937", "text-halo-color": "#fff", "text-halo-width": 2 } });

      ["feat-highway","feat-road","feat-avenue","feat-city","feat-district"].forEach((lyr) => {
        map.on("click", lyr, (e) => {
          const p = e.features?.[0]?.properties;
          if (!p) return;
          const km = p.length_km ? `<br/><span style="color:#6b7280;font-size:11px">${p.length_km} km</span>` : "";
          const region = p.region ? `<br/><span style="color:#6b7280;font-size:11px">${p.region}${p.prefecture ? " · " + p.prefecture : ""}</span>` : "";
          new maplibregl.Popup()
            .setLngLat(e.lngLat)
            .setHTML(`<b>${p.name}</b><br/><span style="color:#2563eb;font-size:11px;text-transform:capitalize">${p.type}</span>${region}${km}`)
            .addTo(map);
        });
        map.on("mouseenter", lyr, () => { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", lyr, () => { map.getCanvas().style.cursor = ""; });
      });
    });

    return () => { map.remove(); mapRef.current = null; };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      {/* Stats overlay */}
      {stats && (
        <div className="absolute bottom-8 right-4 z-10 rounded-xl bg-white shadow ring-1 ring-gray-200 px-4 py-3 space-y-1.5 min-w-36">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">National stats</p>
          {[
            { label: "Total km",  value: stats.total_km + " km", color: "#3b82f6" },
            { label: "Highways",  value: stats.highways,          color: TYPE_COLORS.highway },
            { label: "Roads",     value: stats.roads,             color: TYPE_COLORS.road    },
            { label: "Avenues",   value: stats.avenues,           color: TYPE_COLORS.avenue  },
            { label: "Cities",    value: stats.cities,            color: TYPE_COLORS.city    },
          ].map((s) => (
            <div key={s.label} className="flex justify-between items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-gray-500">
                <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                {s.label}
              </span>
              <span className="font-semibold text-gray-800">{s.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-8 left-14 z-10 rounded-xl bg-white shadow ring-1 ring-gray-200 px-4 py-3 space-y-1">
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-2 text-xs text-gray-600 capitalize">
            <span className="w-5 h-1.5 rounded-full" style={{ background: color }} />
            {type}
          </div>
        ))}
      </div>
    </div>
  );
}
