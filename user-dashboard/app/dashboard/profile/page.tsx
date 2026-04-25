"use client";

import { useAuth } from "@/lib/auth-context";

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>
      <div className="max-w-lg rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200 space-y-4">
        {[
          { label: "Name", value: user?.name ?? "—" },
          { label: "Email", value: user?.email ?? "—" },
          { label: "Role", value: user?.role ?? "—" },
        ].map((row) => (
          <div key={row.label} className="flex justify-between border-b border-gray-100 pb-3 last:border-0 last:pb-0">
            <span className="text-sm font-medium text-gray-500">{row.label}</span>
            <span className="text-sm text-gray-900 capitalize">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
