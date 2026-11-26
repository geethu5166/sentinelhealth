import { resolveSample, sampleProfileForSession } from "./sampleData";

const TOKEN_STORAGE_KEY = "sentinelhealth.demo_token";
const API_MODE_KEY = "sentinelhealth.api_mode";

export type ApiMode = "live" | "sample" | "unknown";

function readStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

let inMemoryToken: string | null = readStoredToken();
let apiMode: ApiMode = "unknown";

try {
  const stored = sessionStorage.getItem(API_MODE_KEY);
  if (stored === "live" || stored === "sample") apiMode = stored;
} catch {
  // ignore
}

function setApiMode(mode: ApiMode) {
  apiMode = mode;
  try {
    if (mode === "live" || mode === "sample") {
      sessionStorage.setItem(API_MODE_KEY, mode);
    }
  } catch {
    // ignore
  }
}

export function getApiMode(): ApiMode {
  return apiMode;
}

export function setApiToken(token: string | null) {
  inMemoryToken = token;
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // sessionStorage may be unavailable in some test environments
  }
}

export function getApiToken(): string | null {
  return inMemoryToken;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function isJsonResponse(response: Response): boolean {
  const ct = response.headers.get("content-type") || "";
  return ct.includes("application/json");
}

async function tryLiveFetch(url: string, options: RequestInit): Promise<Response | null> {
  try {
    const response = await fetch(url, options);
    // SPA hosts often return 200 HTML for unknown /api paths
    if (!isJsonResponse(response)) {
      return null;
    }
    return response;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});

  const token = getApiToken();
  // Only attach Bearer for live-shaped demo tokens; opaque sample sessions stay local.
  if (token?.startsWith("demo-token-") && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const url = endpoint.startsWith("http")
    ? endpoint
    : `/api/v1${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const method = (options.method || "GET").toUpperCase();

  // Prefer sample immediately if we already know the host has no API
  if (apiMode === "sample") {
    return resolveSampleWithSession<T>(url, method, options.body);
  }

  const response = await tryLiveFetch(url, { ...options, headers });

  if (!response) {
    setApiMode("sample");
    return resolveSampleWithSession<T>(url, method, options.body);
  }

  if (!response.ok) {
    // Auth/me failures on a real API should surface; other 404s may mean no backend route
    if (response.status >= 500 || response.status === 404) {
      setApiMode("sample");
      return resolveSampleWithSession<T>(url, method, options.body);
    }
    let errorDetail = "API request failed";
    try {
      const errJson = await response.json();
      errorDetail = errJson.message || errJson.detail || JSON.stringify(errJson);
    } catch {
      errorDetail = response.statusText || errorDetail;
    }
    throw new ApiError(errorDetail, response.status);
  }

  setApiMode("live");

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

function resolveSampleWithSession<T>(url: string, method: string, body: BodyInit | null | undefined): T {
  const path = url.replace(/^https?:\/\/[^/]+/, "");
  // /me should reflect the logged-in sample session
  if (path.replace(/\?.*$/, "") === "/api/v1/me" || path.replace(/\?.*$/, "") === "/me") {
    const profile = sampleProfileForSession(getApiToken());
    if (profile) return profile as T;
  }
  const bodyText = typeof body === "string" ? body : undefined;
  return resolveSample<T>(path.startsWith("/api/v1") ? path : `/api/v1${path}`, method, bodyText);
}
