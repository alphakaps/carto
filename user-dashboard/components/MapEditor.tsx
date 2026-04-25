"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import maplibregl from "maplibre-gl";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import { length } from "@turf/length";
import FeatureForm, { DrawnGeometry } from "./FeatureForm";
import { api, CreateFeatureBody, GeoJSONFeatureCollection, TYPE_COLORS } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

const GUINEA_CENTER: [number, number] = [-11.3, 10.5];
const GUINEA_ZOOM = 7;
const CARTO_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

const DRAW_STYLES = [
  { id: "gl-draw-line", type: "line", filter: ["all", ["==", "$type", "LineString"], ["!=", "mode", "static"]],
    paint: { "line-color": "#3b82f6", "line-width": 3, "line-dasharray": [2, 1] } },
  { id: "gl-draw-polygon-fill", type: "fill", filter: ["all", ["==", "$type", "Polygon"], ["!=", "mode", "static"]],
    paint: { "fill-color": "#3b82f6", "fill-opacity": 0.1 } },
  { id: "gl-draw-point", type: "circle", filter: ["all", ["==", "$type", "Point"], ["!=", "mode", "static"]],
    paint: { "circle-radius": 6, "circle-color": "#3b82f6", "circle-stroke-color": "#fff", "circle-stroke-width": 2 } },
];

export default function MapEditor() {
  const { accessToken } = useAuth();
  const mapRef = useRef<maplibregl.Map | null>(null);
  const drawRef = useRef<InstanceType<typeof MapboxDraw> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<DrawnGeometry | null>(null);
  const [drawMode, setDrawMode] = useState<"line" | "point" | null>(null);
  const [successMsg, setSuccessMsg] = useState("");

  const loadApproved = useCallback(async (map: maplibregl.Map) => {
    try {
      const fc = await api.getFeatures();
      const src = map.getSource("features") as maplibregl.GeoJSONSource | undefined;
      if (src) src.setData(fc as GeoJSON.FeatureCollection);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: CARTO_STYLE,
      center: GUINEA_CENTER,
      zoom: GUINEA_ZOOM,
    });

    const draw = new MapboxDraw({
      displayControlsDefault: false,
      styles: DRAW_STYLES as any,
    });

    map.addControl(draw as any);
    map.addControl(new maplibregl.NavigationControl(), "top-left");
    map.addControl(new maplibregl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
    }), "top-left");
    map.addControl(new maplibregl.ScaleControl(), "bottom-left");

    mapRef.current = map;
    drawRef.current = draw;

    map.on("load", () => {
      // Source for approved features
      map.addSource("features", { type: "geojson", data: { type: "FeatureCollection", features: [] } });

      // Highways
      map.addLayer({ id: "feat-highway", type: "line", source: "features",
        filter: ["==", ["get", "type"], "highway"],
        paint: { "line-color": TYPE_COLORS.highway, "line-width": 5, "line-opacity": 0.9 } });
      // Roads
      map.addLayer({ id: "feat-road", type: "line", source: "features",
        filter: ["==", ["get", "type"], "road"],
        paint: { "line-color": TYPE_COLORS.road, "line-width": 3, "line-opacity": 0.85 } });
      // Avenues
      map.addLayer({ id: "feat-avenue", type: "line", source: "features",
        filter: ["==", ["get", "type"], "avenue"],
        paint: { "line-color": TYPE_COLORS.avenue, "line-width": 2.5, "line-opacity": 0.85 } });
      // Districts
      map.addLayer({ id: "feat-district", type: "line", source: "features",
        filter: ["==", ["get", "type"], "district"],
        paint: { "line-color": TYPE_COLORS.district, "line-width": 2, "line-opacity": 0.7 } });
      // Cities
      map.addLayer({ id: "feat-city", type: "circle", source: "features",
        filter: ["==", ["get", "type"], "city"],
        paint: { "circle-radius": 7, "circle-color": TYPE_COLORS.city,
                 "circle-stroke-color": "#fff", "circle-stroke-width": 2 } });
      // Line labels
      map.addLayer({ id: "feat-line-labels", type: "symbol", source: "features",
        filter: ["!=", ["get", "type"], "city"],
        layout: { "symbol-placement": "line", "text-field": ["get", "name"],
                  "text-size": 11, "text-max-angle": 30 },
        paint: { "text-color": "#1f2937", "text-halo-color": "#fff", "text-halo-width": 2 } });
      // City labels
      map.addLayer({ id: "feat-city-labels", type: "symbol", source: "features",
        filter: ["==", ["get", "type"], "city"],
        layout: { "text-field": ["get", "name"], "text-size": 12,
                  "text-offset": [0, 1.2], "text-anchor": "top" },
        paint: { "text-color": "#1f2937", "text-halo-color": "#fff", "text-halo-width": 2 } });

      // Click popup for lines
      ["feat-highway", "feat-road", "feat-avenue", "feat-district"].forEach((layerId) => {
        map.on("click", layerId, (e) => {
          const props = e.features?.[0]?.properties;
          if (!props) return;
          new maplibregl.Popup()
            .setLngLat(e.lngLat)
            .setHTML(popupHtml(props))
            .addTo(map);
        });
        map.on("mouseenter", layerId, () => { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", layerId, () => { map.getCanvas().style.cursor = ""; });
      });

      // Click popup for cities
      map.on("click", "feat-city", (e) => {
        const props = e.features?.[0]?.properties;
        if (!props) return;
        new maplibregl.Popup()
          .setLngLat(e.lngLat)
          .setHTML(popupHtml(props))
          .addTo(map);
      });

      loadApproved(map);
    });

    // Handle draw.create
    map.on("draw.create" as any, (e: any) => {
      const feature = e.features[0];
      const geom = feature.geometry as GeoJSON.Geometry;
      let info: DrawnGeometry = { geometry: geom };

      if (geom.type === "LineString") {
        const coords = geom.coordinates as [number, number][];
        info.startCoord = coords[0];
        info.endCoord = coords[coords.length - 1];
        info.lengthKm = length(feature as any, { units: "kilometers" });
      } else if (geom.type === "Point") {
        info.pointCoord = geom.coordinates as [number, number];
      }
      setDrawn(info);
      setDrawMode(null);
    });

    return () => { map.remove(); mapRef.current = null; };
  }, [loadApproved]);

  function startDraw(mode: "line" | "point") {
    setDrawMode(mode);
    setDrawn(null);
    drawRef.current?.deleteAll();
    (drawRef.current as any)?.changeMode(mode === "line" ? "draw_line_string" : "draw_point");
  }

  function cancelDraw() {
    drawRef.current?.deleteAll();
    (drawRef.current as any)?.changeMode("simple_select");
    setDrawn(null);
    setDrawMode(null);
  }

  async function handleSubmit(body: CreateFeatureBody) {
    if (!accessToken) throw new Error("Not authenticated");
    await api.createFeature(accessToken, body);
    drawRef.current?.deleteAll();
    drawRef.current?.changeMode("simple_select");
    setDrawn(null);
    setDrawMode(null);
    setSuccessMsg("Submitted for review!");
    setTimeout(() => setSuccessMsg(""), 4000);
    if (mapRef.current) loadApproved(mapRef.current);
  }

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      {/* Toolbar */}
      <div className="absolute top-4 left-14 z-10 flex gap-2">
        <ToolBtn active={drawMode === "line"} onClick={() => drawMode === "line" ? cancelDraw() : startDraw("line")}>
          Draw Road / Avenue / Highway
        </ToolBtn>
        <ToolBtn active={drawMode === "point"} onClick={() => drawMode === "point" ? cancelDraw() : startDraw("point")}>
          Place City / District
        </ToolBtn>
      </div>

      {/* Legend */}
      <div className="absolute bottom-8 right-4 z-10 rounded-xl bg-white shadow ring-1 ring-gray-200 px-4 py-3 space-y-1">
        {[
          { label: "Highway",  color: TYPE_COLORS.highway },
          { label: "Road",     color: TYPE_COLORS.road    },
          { label: "Avenue",   color: TYPE_COLORS.avenue  },
          { label: "City",     color: TYPE_COLORS.city    },
          { label: "District", color: TYPE_COLORS.district},
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-2 text-xs text-gray-600">
            <span className="w-5 h-1.5 rounded-full inline-block" style={{ background: l.color }} />
            {l.label}
          </div>
        ))}
      </div>

      {/* Feature form */}
      {drawn && (
        <FeatureForm drawn={drawn} onSubmit={handleSubmit} onCancel={cancelDraw} />
      )}

      {/* Success toast */}
      {successMsg && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 rounded-full bg-green-600 px-5 py-2 text-sm font-medium text-white shadow">
          {successMsg}
        </div>
      )}

      {/* Draw hint */}
      {drawMode && !drawn && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10 rounded-full bg-gray-900/80 px-5 py-2 text-sm text-white">
          {drawMode === "line"
            ? "Click to add points — double-click to finish the road"
            : "Click on the map to place the location"}
        </div>
      )}
    </div>
  );
}

function ToolBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-4 py-2 text-sm font-medium shadow ring-1 transition-colors ${
        active
          ? "bg-blue-600 text-white ring-blue-600"
          : "bg-white text-gray-700 ring-gray-200 hover:bg-gray-50"
      }`}
    >
      {children}
    </button>
  );
}

function popupHtml(props: Record<string, any>) {
  const km = props.length_km ? `<div class="text-gray-500 text-xs">${props.length_km} km</div>` : "";
  const region = props.region ? `<div class="text-gray-500 text-xs">${props.region}${props.prefecture ? " · " + props.prefecture : ""}</div>` : "";
  return `
    <div class="font-medium text-gray-900">${props.name}</div>
    <div class="text-xs text-blue-600 capitalize mb-1">${props.type}</div>
    ${region}${km}
  `;
}
