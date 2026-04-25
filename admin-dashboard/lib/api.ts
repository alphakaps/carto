const BASE = process.env.NEXT_PUBLIC_API_URL!;

async function req<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data as T;
}

export const api = {
  login:   (email: string, password: string) =>
    req<{ accessToken: string; refreshToken: string; user: User }>("/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) }),
  logout:  (refreshToken: string) =>
    req("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) }),

  getUsers:  (token: string) => req<{ users: User[] }>("/users", {}, token),
  deleteUser:(token: string, id: number) => req(`/users/${id}`, { method: "DELETE" }, token),
  updateUser:(token: string, id: number, body: Partial<User>) =>
    req<{ user: User }>(`/users/${id}`, { method: "PATCH", body: JSON.stringify(body) }, token),

  getFeatures: (params?: Record<string,string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return req<GeoJSONFC>(`/features${qs}`);
  },
  getPendingFeatures: (token: string) => req<GeoJSONFC>("/features/pending", {}, token),
  getStats:           ()              => req<Stats>("/features/stats"),
  reviewFeature: (token: string, id: number, action: "approve"|"reject", note?: string) =>
    req<{ feature: Feature }>(`/features/${id}/review`,
      { method: "PATCH", body: JSON.stringify({ action, rejection_note: note }) }, token),
  deleteFeature: (token: string, id: number) =>
    req(`/features/${id}`, { method: "DELETE" }, token),
};

export interface User { id: number; email: string; name: string; role: string; created_at?: string; }

export interface Feature {
  id: number; name: string; type: string; region: string; prefecture?: string;
  status: "pending"|"approved"|"rejected"; rejection_note?: string;
  submitted_by_name?: string; length_km?: number;
  created_at: string; reviewed_at?: string;
}

export interface GeoJSONFeature { type: "Feature"; id: number; geometry: any; properties: Feature; }
export interface GeoJSONFC { type: "FeatureCollection"; features: GeoJSONFeature[]; }

export interface Stats {
  approved: string; pending: string; rejected: string;
  roads: string; avenues: string; highways: string; cities: string; total_km: string;
}

export const TYPE_COLORS: Record<string, string> = {
  highway:"#ef4444", road:"#3b82f6", avenue:"#22c55e", city:"#f59e0b", district:"#a855f7",
};
