"use client";
import dynamic from "next/dynamic";

const AdminMap = dynamic(() => import("@/components/AdminMap"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-gray-400">Loading map…</div>,
});

export default function MapPage() {
  return <div className="h-screen"><AdminMap /></div>;
}
