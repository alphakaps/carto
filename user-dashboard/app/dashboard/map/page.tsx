"use client";

import dynamic from "next/dynamic";

const MapEditor = dynamic(() => import("@/components/MapEditor"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-gray-400">
      Loading map…
    </div>
  ),
});

export default function MapPage() {
  return (
    <div className="-m-8 h-[calc(100vh-64px)]">
      <MapEditor />
    </div>
  );
}
