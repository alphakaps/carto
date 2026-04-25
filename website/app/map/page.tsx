"use client";

import dynamic from "next/dynamic";
import Link from "next/link";

const PublicMap = dynamic(() => import("@/components/PublicMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-gray-400">
      Chargement de la carte…
    </div>
  ),
});

const DASHBOARD_URL = process.env.NEXT_PUBLIC_USER_DASHBOARD_URL ?? "http://localhost:6001";

export default function MapPage() {
  return (
    <div className="relative h-screen w-full">
      <PublicMap />

      {/* Header overlay */}
      <div className="absolute top-4 left-4 z-10 rounded-xl bg-white shadow ring-1 ring-gray-200 px-4 py-3">
        <Link href="/" className="text-base font-bold text-blue-600">Carto Guinea</Link>
        <p className="text-xs text-gray-400 mt-0.5">Carte nationale ouverte</p>
      </div>

      {/* Contribute button */}
      <div className="absolute top-4 right-4 z-10">
        <a
          href={`${DASHBOARD_URL}/dashboard/map`}
          className="block rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-700"
        >
          + Contribuer
        </a>
      </div>
    </div>
  );
}
