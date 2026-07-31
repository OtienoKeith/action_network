import type {
  Activity,
  Alert,
  DashboardStats,
  District,
  Feedback,
  FeedbackStats,
  GeoData
} from "../types";

const API_URL = import.meta.env.VITE_API_URL || "/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("action-network-token");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(payload.detail || `Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ access_token: string; token_type: string; user: { username: string; role: string } }>(
        "/auth/login",
        { method: "POST", body: JSON.stringify({ email, password }) }
      ),
    me: () => request<{ username: string; email: string; role: string }>("/auth/me")
  },
  dashboard: {
    stats: () => request<DashboardStats>("/dashboard/stats"),
    alerts: () => request<Alert[]>("/dashboard/alerts"),
    activity: () => request<Activity[]>("/dashboard/activity")
  },
  alerts: {
    list: (search = "") => request<Alert[]>(`/alerts${search}`),
    trigger: (payload: Record<string, unknown>) =>
      request<Alert>("/alerts/trigger", { method: "POST", body: JSON.stringify(payload) }),
    send: (id: number) => request<Record<string, unknown>>(`/alerts/${id}/send`, { method: "POST" }),
    status: (id: number, status: string) =>
      request<Alert>(`/alerts/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status })
      }),
    triggers: () =>
      request<
        Array<{
          id: number;
          hazard_type: string;
          threshold_value: number;
          action: string;
          severity: string;
          is_active: boolean;
        }>
      >("/alerts/triggers")
  },
  feedback: {
    list: () => request<Feedback[]>("/feedback"),
    stats: () => request<FeedbackStats>("/feedback/stats"),
    simulate: (payload: { from: string; text: string; alert_id?: number }) =>
      request<{ success: boolean; response_type: string; confirmation: string }>("/feedback/sms", {
        method: "POST",
        body: JSON.stringify(payload)
      })
  },
  districts: {
    list: () => request<District[]>("/districts"),
    detail: (id: number) => request<District & { stats: Record<string, number> }>(`/districts/${id}`),
    geojson: () => request<GeoData>("/districts/geojson")
  },
  admin: {
    users: () =>
      request<
        Array<{
          id: number;
          username: string;
          email: string;
          role: string;
          phone?: string;
          is_active: boolean;
        }>
      >("/admin/users"),
    settings: () => request<Record<string, string | number | boolean>>("/admin/settings"),
    updateSettings: (payload: Record<string, unknown>) =>
      request<Record<string, string | number | boolean>>("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(payload)
      }),
    audit: () =>
      request<
        Array<{ id: number; actor: string; action: string; detail: string; created_at: string }>
      >("/admin/audit")
  }
};
