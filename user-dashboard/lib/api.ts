const BASE = process.env.NEXT_PUBLIC_API_URL!;

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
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
  // Auth
  login: (email: string, password: string) =>
    request<{ accessToken: string; refreshToken: string; user: User }>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) }
    ),
  register: (email: string, password: string, name: string) =>
    request<{ user: User }>(
      "/auth/register",
      { method: "POST", body: JSON.stringify({ email, password, name }) }
    ),
  logout: (refreshToken: string) =>
    request("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) }),
  getMe: (token: string) =>
    request<{ user: User }>("/users/me", {}, token),
  getUsers: (token: string) =>
    request<{ users: User[] }>("/users", {}, token),

  // Features
  getFeatures: (params?: { region?: string; type?: string }) => {
    const qs = params ? "?" + new URLSearchParams(params as Record<string,string>).toString() : "";
    return request<GeoJSONFeatureCollection>(`/features${qs}`);
  },
  getPendingFeatures: (token: string) =>
    request<GeoJSONFeatureCollection>("/features/pending", {}, token),
  getMyFeatures: (token: string) =>
    request<GeoJSONFeatureCollection>("/features/mine", {}, token),
  getStats: () =>
    request<FeatureStats>("/features/stats"),
  createFeature: (token: string, body: CreateFeatureBody) =>
    request<{ feature: FeatureRecord }>("/features", {
      method: "POST",
      body: JSON.stringify(body),
    }, token),
  reviewFeature: (token: string, id: number, action: "approve" | "reject", rejection_note?: string) =>
    request<{ feature: FeatureRecord }>(`/features/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify({ action, rejection_note }),
    }, token),
  deleteFeature: (token: string, id: number) =>
    request(`/features/${id}`, { method: "DELETE" }, token),
};

// Types
export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  created_at?: string;
}

export interface FeatureRecord {
  id: number;
  name: string;
  type: string;
  region: string;
  prefecture?: string;
  status: "pending" | "approved" | "rejected";
  rejection_note?: string;
  submitted_by?: number;
  submitted_by_name?: string;
  length_km?: number;
  created_at: string;
  reviewed_at?: string;
}

export interface GeoJSONFeature {
  type: "Feature";
  id: number;
  geometry: GeoJSON.Geometry;
  properties: FeatureRecord;
}

export interface GeoJSONFeatureCollection {
  type: "FeatureCollection";
  features: GeoJSONFeature[];
}

export interface FeatureStats {
  approved: string;
  pending: string;
  rejected: string;
  roads: string;
  avenues: string;
  highways: string;
  cities: string;
  total_km: string;
}

export interface CreateFeatureBody {
  name: string;
  type: string;
  region: string;
  prefecture?: string;
  description?: string;
  geometry: GeoJSON.Geometry;
}

export const GUINEA_REGIONS = [
  "Boké", "Conakry", "Faranah", "Kankan", "Kindia", "Labé", "Mamou", "N'Zérékoré",
];

export const FEATURE_TYPES = [
  { value: "road",     label: "Route (Road)" },
  { value: "avenue",   label: "Avenue" },
  { value: "highway",  label: "Route Nationale (Highway)" },
  { value: "city",     label: "Ville / Quartier (City)" },
  { value: "district", label: "Préfecture / District" },
];

export const TYPE_COLORS: Record<string, string> = {
  highway: "#ef4444",
  road:    "#3b82f6",
  avenue:  "#22c55e",
  city:    "#f59e0b",
  district:"#a855f7",
};
