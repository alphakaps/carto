"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
  return (
    <Link href={href} className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      active ? "bg-white/10 text-white" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}>
      {children}
    </Link>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading || !user) return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 text-gray-400">Loading…</div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 bg-gray-900 flex flex-col">
        <div className="px-6 py-5 border-b border-white/10">
          <span className="text-lg font-bold text-white">Carto</span>
          <span className="ml-2 rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">Admin</span>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-0.5">
          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Overview</p>
          <NavLink href="/dashboard">Dashboard</NavLink>
          <p className="px-3 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Cartography</p>
          <NavLink href="/dashboard/review">Review Queue</NavLink>
          <NavLink href="/dashboard/map">Map</NavLink>
          <p className="px-3 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Management</p>
          <NavLink href="/dashboard/users">Users</NavLink>
        </nav>
        <div className="px-4 py-5 border-t border-white/10">
          <p className="mb-2 text-xs text-gray-500 truncate">{user.email}</p>
          <button onClick={() => { logout(); router.push("/login"); }}
            className="w-full rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-gray-300 hover:bg-white/20">
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 bg-gray-50">{children}</main>
    </div>
  );
}
