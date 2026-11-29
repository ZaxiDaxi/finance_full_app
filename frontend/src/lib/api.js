const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

let accessToken = null;
let refreshPromise = null;

export function setAccessToken(token) {
  accessToken = token;
}

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

export function getAvatarUrl(profileImage) {
  if (!profileImage) return null;
  return `${API_BASE}/uploads/avatars/${encodeURIComponent(profileImage)}`;
}

export function getRecordImageUrl(imageFilename) {
  if (!imageFilename) return null;
  return `${API_BASE}/uploads/records/${encodeURIComponent(imageFilename)}`;
}

async function send(path, { body, headers, ...options } = {}) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(body !== undefined && !isFormData ? { "Content-Type": "application/json" } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: isFormData ? body : JSON.stringify(body) } : {}),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Cannot reach the server. Check that the backend is running.", 0);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.error || `Request failed (${response.status}).`, response.status, data);
  }
  if (data === null && response.status !== 204) {
    throw new ApiError("The server returned an unexpected response. Check the API URL.", response.status);
  }
  return data;
}

export function refreshAccessToken() {
  // Share cookie rotation across simultaneous requests and React StrictMode effects.
  if (!refreshPromise) {
    refreshPromise = send("/auth/refresh", { method: "POST" })
      .then((session) => {
        setAccessToken(session.token);
        return session;
      })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export async function apiRequest(path, options = {}, retry = true) {
  try {
    return await send(path, options);
  } catch (error) {
    if (error.status !== 401 || !retry) throw error;
    try {
      await refreshAccessToken();
    } catch (refreshError) {
      if (refreshError.status === 401) {
        setAccessToken(null);
        window.dispatchEvent(new Event("moneywise:session-expired"));
      }
      throw refreshError;
    }
    return apiRequest(path, options, false);
  }
}
