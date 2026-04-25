"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
  return (
    <Link
      href={href}
      className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        active ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-100"
      }`}
    >
      {children}
    </Link>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading || !user) {
    return <div className="flex min-h-screen items-center justify-center text-gray-400">Loading…</div>;
  }

  const isMapPage = pathname === "/dashboard/map";

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 bg-white border-r border-gray-200 flex flex-col">
        <div className="px-6 py-5 border-b border-gray-100">
          <span className="font-bold text-xl text-blue-600">Carto</span>
          <p className="text-xs text-gray-400 mt-0.5">Guinea Mapping</p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-0.5">
          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">Map</p>
          <NavLink href="/dashboard/map">Draw Roads</NavLink>
          <NavLink href="/dashboard/contributions">My Contributions</NavLink>

          <p className="px-3 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">Account</p>
          <NavLink href="/dashboard">Overview</NavLink>
          <NavLink href="/dashboard/profile">Profile</NavLink>

          {user.role === "admin" && (
            <>
              <p className="px-3 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">Admin</p>
              <NavLink href="/dashboard/review">Review Queue</NavLink>
              <NavLink href="/dashboard/users">Users</NavLink>
            </>
          )}
        </nav>

        <div className="px-4 py-5 border-t border-gray-100">
          <p className="mb-2 text-xs text-gray-500 truncate">{user.email}</p>
          <button
            onClick={() => { logout(); router.push("/login"); }}
            className="w-full rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className={isMapPage ? "flex-1 overflow-hidden" : "flex-1 p-8"}>
        {children}
      </main>
    </div>
  );
}
