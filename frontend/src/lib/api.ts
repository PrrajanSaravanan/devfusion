// In dev, Vite proxies `/api` → the backend. In prod, set `VITE_API_URL`
// to your deployed backend, e.g. `https://devfusion-0j0l.onrender.com/api`.
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "/api";

// ── Token storage (in-memory + localStorage for persistence) ─────────────────
const isBrowser = typeof localStorage !== "undefined";
let _accessToken: string | null = isBrowser ? localStorage.getItem("accessToken") : null;
let _refreshToken: string | null = isBrowser ? localStorage.getItem("refreshToken") : null;

export function setTokens(access: string, refresh: string) {
  _accessToken = access;
  _refreshToken = refresh;
  if (isBrowser) {
    localStorage.setItem("accessToken", access);
    localStorage.setItem("refreshToken", refresh);
  }
}

export function clearTokens() {
  _accessToken = null;
  _refreshToken = null;
  if (isBrowser) {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  }
}

export function getAccessToken() {
  return _accessToken;
}

// ── Refresh token rotation ────────────────────────────────────────────────────
let refreshPromise: Promise<string> | null = null;

async function rotateTokens(): Promise<string> {
  if (!_refreshToken) throw new Error("No refresh token");
  const res = await fetch(`${BASE}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: _refreshToken }),
  });
  if (!res.ok) {
    clearTokens();
    window.location.href = "/login";
    throw new Error("Session expired");
  }
  const body = await res.json();
  const payload = body?.data ?? body;
  setTokens(payload.accessToken, payload.refreshToken);
  return payload.accessToken;
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────
type RequestOptions = RequestInit & { skipAuth?: boolean };

async function request<T = unknown>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { skipAuth = false, ...init } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };

  if (!skipAuth && _accessToken) {
    headers["Authorization"] = `Bearer ${_accessToken}`;
  }

  let res = await fetch(`${BASE}${path}`, { ...init, headers });

  // Auto-refresh on 401
  if (res.status === 401 && !skipAuth && _refreshToken) {
    try {
      refreshPromise ??= rotateTokens();
      const newToken = await refreshPromise;
      refreshPromise = null;
      headers["Authorization"] = `Bearer ${newToken}`;
      res = await fetch(`${BASE}${path}`, { ...init, headers });
    } catch {
      refreshPromise = null;
      throw new Error("Session expired");
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.message ?? "Request failed", body);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;
  const json = await res.json();
  // Unwrap the standard { success, data } envelope the backend always sends
  if (json && typeof json === "object" && "data" in json) {
    return json.data as T;
  }
  return json as T;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body: unknown = {}
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ── Convenience helpers ───────────────────────────────────────────────────────
export const api = {
  get: <T>(path: string, opts?: RequestOptions) =>
    request<T>(path, { method: "GET", ...opts }),

  post: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    request<T>(path, {
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...opts,
    }),

  put: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    request<T>(path, {
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...opts,
    }),

  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    request<T>(path, {
      method: "PATCH",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...opts,
    }),

  delete: <T>(path: string, opts?: RequestOptions) =>
    request<T>(path, { method: "DELETE", ...opts }),
};
