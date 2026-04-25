"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import { api, TYPE_COLORS, GeoJSONFeatureCollection } from "@/lib/api";

const GUINEA_CENTER: [number, number] = [-11.3, 10.5];
const CARTO_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

interface Props {
  highlightId?: number;
  data?: GeoJSONFeatureCollection;
}

export default function MapDisplay({ highlightId, data }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: CARTO_STYLE,
      center: GUINEA_CENTER,
      zoom: 7,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-left");
    map.addControl(new maplibregl.ScaleControl(), "bottom-left");

    mapRef.current = map;

    map.on("load", async () => {
      const fc = data ?? (await api.getFeatures().catch(() => ({ type: "FeatureCollection", features: [] })));

      map.addSource("features", { type: "geojson", data: fc as GeoJSON.FeatureCollection });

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

      if (highlightId) {
        map.addLayer({ id: "feat-highlight", type: "line", source: "features",
          filter: ["==", ["id"], highlightId],
          paint: { "line-color": "#fbbf24", "line-width": 6, "line-opacity": 0.9 } });
      }

      // Popups
      ["feat-highway","feat-road","feat-avenue","feat-city"].forEach((lyr) => {
        map.on("click", lyr, (e) => {
          const p = e.features?.[0]?.properties;
          if (!p) return;
          const km = p.length_km ? `<br/><span class="text-xs text-gray-500">${p.length_km} km</span>` : "";
          new maplibregl.Popup()
            .setLngLat(e.lngLat)
            .setHTML(`<b>${p.name}</b><br/><span class="text-xs capitalize text-blue-600">${p.type}</span>${p.region ? ` · ${p.region}` : ""}${km}`)
            .addTo(map);
        });
        map.on("mouseenter", lyr, () => { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", lyr, () => { map.getCanvas().style.cursor = ""; });
      });
    });

    return () => { map.remove(); mapRef.current = null; };
  }, [data, highlightId]);

  return <div ref={containerRef} className="w-full h-full" />;
}
