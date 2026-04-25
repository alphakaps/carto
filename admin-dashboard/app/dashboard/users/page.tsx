"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { api, User } from "@/lib/api";

export default function UsersPage() {
  const { accessToken } = useAuth();
  const [users, setUsers]   = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!accessToken) return;
    api.getUsers(accessToken).then((d) => setUsers(d.users)).finally(() => setLoading(false));
  };
  useEffect(load, [accessToken]);

  async function toggleRole(u: User) {
    if (!accessToken) return;
    await api.updateUser(accessToken, u.id, { role: u.role === "admin" ? "user" : "admin" });
    load();
  }

  async function remove(id: number) {
    if (!accessToken || !confirm("Delete this user?")) return;
    await api.deleteUser(accessToken, id);
    load();
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Users</h1>
      {loading ? <p className="text-gray-400 text-sm">Loading…</p> : (
        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>{["Name","Email","Role","Joined","Actions"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{u.name ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${
                      u.role === "admin" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button onClick={() => toggleRole(u)}
                      className="rounded px-2 py-1 text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-700">
                      {u.role === "admin" ? "Demote" : "Make admin"}
                    </button>
                    <button onClick={() => remove(u.id)}
                      className="rounded px-2 py-1 text-xs font-medium bg-red-50 hover:bg-red-100 text-red-600">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
