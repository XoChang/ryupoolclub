import { firebaseAuth } from '../lib/firebase';

const BASE_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function authHeader(): Promise<Record<string, string>> {
  const user = firebaseAuth?.currentUser;
  if (!user) return {};
  const idToken = await user.getIdToken();
  return { Authorization: `Bearer ${idToken}` };
}

async function throwApiError(res: Response): Promise<never> {
  const raw = await res.text();
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    throw new ApiError(res.status, parsed.error || raw);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(res.status, raw || `Error ${res.status}`);
  }
}

export const apiClient = {
  async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const query = params ? `?${new URLSearchParams(params).toString()}` : '';
    const res = await fetch(`${BASE_URL}${path}${query}`, { headers: await authHeader() });
    if (!res.ok) await throwApiError(res);
    return res.json() as Promise<T>;
  },

  async postJson<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { ...(await authHeader()), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) await throwApiError(res);
    return res.json() as Promise<T>;
  },

  async patchJson<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'PATCH',
      headers: { ...(await authHeader()), 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) await throwApiError(res);
    return res.json() as Promise<T>;
  },

  async postMultipart<T>(path: string, formData: FormData): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, { method: 'POST', headers: await authHeader(), body: formData });
    if (!res.ok) await throwApiError(res);
    return res.json() as Promise<T>;
  },

  async putJson<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'PUT',
      headers: { ...(await authHeader()), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) await throwApiError(res);
    return res.json() as Promise<T>;
  },

  async deleteJson<T>(path: string): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, { method: 'DELETE', headers: await authHeader() });
    if (!res.ok) await throwApiError(res);
    return res.json() as Promise<T>;
  },
};

export function isApiConflictError(err: unknown): err is ApiError {
  return err instanceof ApiError && err.status === 409;
}
