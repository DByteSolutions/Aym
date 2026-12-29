const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/* ---------------- fetch helper ---------------- */
export interface ApiResult<T = any> {
  ok: boolean;
  status: number;
  data: T;
}

let refreshPromise: Promise<boolean> | null = null;

// Rotates the httpOnly refresh cookie into a fresh session. Deduped so
// parallel 401s trigger only one refresh call.
export async function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    })
      .then((r) => r.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

const doFetch = (path: string, options: { method?: string; body?: unknown }) =>
  fetch(`${API_URL}${path}`, {
    method: options.method || "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // required to send and receive the httpOnly cookie
    cache: "no-store", // never reuse a cached response
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

const NO_REFRESH = ["/auth/login", "/auth/refresh", "/auth/logout", "/auth/signup"];

export async function api<T = any>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<ApiResult<T>> {
  try {
    let res = await doFetch(path, options);
    // Access token expired — rotate once via the refresh cookie, then retry
    if (res.status === 401 && !NO_REFRESH.includes(path)) {
      if (await refreshSession()) {
        res = await doFetch(path, options);
      }
    }
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch {
    return {
      ok: false,
      status: 0,
      data: { message: "Network error. Please check your connection." } as T,
    };
  }
}

/* ---------------- auth helpers ---------------- */
export type Role = "user" | "instructor" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  country?: string | null;
  postalCode?: string | null;
  role: Role;
  avatar?: string;
  bio?: string;
  dob?: string | null;
  createdAt?: string;
}

export interface Notification {
  id: string;
  type: "assignment" | "class" | "announcement" | "course" | "payment" | "certificate" | "new_content" | "recorded_class" | "promo" | "deadline" | "incomplete_lesson" | "account";
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
  expiresAt?: string;
}

// Where to redirect after login, based on the user's role.
// Student route: app/(dashboard)/studentdashboard/...
export const DASHBOARD_PATH: Record<Role, string> = {
  user: "/studentdashboard",
  instructor: "/instructor",
  admin: "/admin",
};

// Same-tab event and cross-tab storage key used to hide protected pages on logout
export const LOGOUT_EVENT = "auth:logout";
export const LOGOUT_STORAGE_KEY = "auth:logout-at";

export async function loginRequest(email: string, password: string) {
  return api<{
    success: boolean;
    message: string;
    user?: AuthUser;
    errors?: Record<string, string>;
  }>("/auth/login", { method: "POST", body: { email, password } });
}

export async function fetchMe(): Promise<AuthUser | null> {
  const res = await api<{ user: AuthUser }>("/auth/me");
  return res.ok ? res.data.user : null;
}

export async function logoutRequest(): Promise<boolean> {
  const res = await api("/auth/logout", { method: "POST" });
  return res.ok;
}

// Use this for every logout button (admin, instructor, student)
export async function logoutAndRedirect() {
  // Hide protected content right away (this also covers the back/forward cache snapshot)
  window.dispatchEvent(new Event(LOGOUT_EVENT));

  const ok = await logoutRequest();
  if (!ok) {
    window.alert("Could not log out. Please try again.");
    window.location.reload();
    return;
  }

  // Tell the other open tabs
  try {
    localStorage.setItem(LOGOUT_STORAGE_KEY, String(Date.now()));
  } catch {
    // Storage can be unavailable (private mode); ignore
  }

  // A hard navigation clears the Next.js client cache and all in-memory state
  window.location.replace("/auth/login");
}

/* ---------------- notification helpers ---------------- */
export async function fetchNotifications(params?: { page?: number; limit?: number; unreadOnly?: boolean }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.unreadOnly) query.set("unreadOnly", "true");
  const res = await api<{
    success: boolean;
    message: string;
    notifications: Notification[];
    total: number;
    page: number;
    limit: number;
    unreadCount: number;
    data?: {
      notifications: Notification[];
      total: number;
      page: number;
      limit: number;
      unreadCount: number;
    };
  }>(`/notifications?${query}`);
  if (!res.ok) return null;
  // Backend spreads data at top level, but also support nested data format
  const raw = res.data.data || {
    notifications: res.data.notifications || [],
    total: res.data.total || 0,
    page: res.data.page || 1,
    limit: res.data.limit || 20,
    unreadCount: res.data.unreadCount || 0,
  };
  // Map _id → id for frontend consistency
  return {
    ...raw,
    notifications: raw.notifications.map((n: any) => ({
      ...n,
      id: n.id || n._id,
    })),
  };
}

export async function markNotificationAsRead(id: string) {
  const res = await api<{ success: boolean; message: string; data?: Notification }>(`/notifications/${id}/read`, { method: "PATCH" });
  if (!res.ok) return null;
  return res.data.data || null;
}

export async function markAllNotificationsAsRead() {
  const res = await api<{ success: boolean; message: string; modifiedCount?: number; data?: { modifiedCount: number } }>("/notifications/read-all", { method: "PATCH" });
  if (!res.ok) return null;
  return res.data.data || { modifiedCount: res.data.modifiedCount || 0 };
}

export async function deleteNotification(id: string) {
  const res = await api<{ success: boolean; message: string; data?: Notification }>(`/notifications/${id}`, { method: "DELETE" });
  return res.ok ? (res.data.data || null) : null;
}

export async function clearReadNotifications() {
  const res = await api<{ success: boolean; message: string; deletedCount?: number; data?: { deletedCount: number } }>("/notifications/clear-read", { method: "DELETE" });
  if (!res.ok) return null;
  return res.data.data || { deletedCount: res.data.deletedCount || 0 };
}