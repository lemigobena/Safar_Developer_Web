const TOKEN_STORAGE_KEY = 'safar_dev_token';
const USER_STORAGE_KEY = 'safar_dev_user';

export const API_BASE_URL =
  (import.meta.env['VITE_API_BASE_URL'] as string | undefined)?.replace(/\/+$/, '') ||
  'http://localhost:3000/api';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly isNetworkError: boolean;

  constructor(
    message: string,
    status: number,
    code = 'API_ERROR',
    isNetworkError = false,
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.isNetworkError = isNetworkError;
  }
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredSession(token: string, userJson: string): void {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, userJson);
  } catch {
    // Ignore storage quota errors in restricted contexts.
  }
}

export function getStoredUserRaw(): string | null {
  try {
    return localStorage.getItem(USER_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearStoredSession(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

interface Envelope<T> {
  success: boolean;
  data?: T;
  meta?: Record<string, unknown>;
  error?: {
    code?: string;
    message?: string;
  };
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<{ data: T; meta?: Record<string, unknown> }> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach Safar Backend API',
      0,
      'NETWORK_UNAVAILABLE',
      true,
    );
  }

  let payload: Envelope<T> | null = null;
  try {
    payload = (await response.json()) as Envelope<T>;
  } catch {
    throw new ApiClientError(
      `Unexpected server response (${response.status})`,
      response.status,
      'INVALID_RESPONSE',
    );
  }

  if (!response.ok || !payload.success || payload.data === undefined) {
    if (response.status === 401 && path !== '/auth/developer/login') {
      clearStoredSession();
      window.dispatchEvent(new Event('safar:auth-expired'));
    }
    throw new ApiClientError(
      payload.error?.message ?? `Request failed with status ${response.status}`,
      response.status,
      payload.error?.code ?? 'API_ERROR',
    );
  }

  return payload.meta !== undefined
    ? { data: payload.data, meta: payload.meta }
    : { data: payload.data };
}

export async function rawApiRequest(
  method: string,
  path: string,
  rawBody?: string,
): Promise<{
  ok: boolean;
  status: number;
  latencyMs: number;
  headers: Record<string, string>;
  body: unknown;
  isNetworkError: boolean;
}> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const targetUrl =
    normalizedPath === '/health'
      ? `${API_BASE_URL.replace(/\/api$/, '')}/health`
      : `${API_BASE_URL}${normalizedPath.replace(/^\/api(?=\/|$)/, '')}`;

  const startedAt = performance.now();
  try {
    const response = await fetch(targetUrl, {
      method: method.toUpperCase(),
      headers,
      ...(rawBody && !['GET', 'HEAD'].includes(method.toUpperCase())
        ? { body: rawBody }
        : {}),
    });
    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    const resHeaders: Record<string, string> = {};
    response.headers.forEach((v, k) => {
      resHeaders[k] = v;
    });
    const text = await response.text();
    let parsed: unknown = text;
    try {
      parsed = JSON.parse(text);
    } catch {
      // keep raw text
    }
    return {
      ok: response.ok,
      status: response.status,
      latencyMs,
      headers: resHeaders,
      body: parsed,
      isNetworkError: false,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      latencyMs: Math.max(1, Math.round(performance.now() - startedAt)),
      headers: {},
      body: { error: 'NETWORK_UNAVAILABLE', message: 'Unable to reach Safar Backend API' },
      isNetworkError: true,
    };
  }
}
