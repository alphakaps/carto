import dynamic from "next/dynamic";

const MapDisplay = dynamic(() => import("@/components/MapDisplay"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center text-gray-400">
      Loading map of Guinea…
    </div>
  ),
});

export default function PublicMapPage() {
  return (
    <div className="h-screen w-full">
      <div className="absolute top-4 left-4 z-10 rounded-xl bg-white shadow ring-1 ring-gray-200 px-4 py-3">
        <h1 className="text-base font-bold text-gray-900">Carto Guinea</h1>
        <p className="text-xs text-gray-500">Open street map of Guinea</p>
      </div>
      <MapDisplay />
    </div>
  );
}
