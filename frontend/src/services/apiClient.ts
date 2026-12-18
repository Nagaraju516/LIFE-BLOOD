const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem('lifeblood_access_token');
}

export function setAuthSession(accessToken: string, refreshToken: string, user: unknown): void {
  localStorage.setItem('lifeblood_access_token', accessToken);
  localStorage.setItem('lifeblood_refresh_token', refreshToken);
  localStorage.setItem('lifeblood_user', JSON.stringify(user));
}

export function clearAuthSession(): void {
  localStorage.removeItem('lifeblood_access_token');
  localStorage.removeItem('lifeblood_refresh_token');
  localStorage.removeItem('lifeblood_user');
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errMsg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      errMsg = data.message || data.error || errMsg;
    } catch {
      // ignore non-json error body
    }
    throw new ApiError(errMsg, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}
