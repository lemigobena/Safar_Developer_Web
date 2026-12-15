import type { DeveloperUser } from '../types';
import {
  ApiClientError,
  MOCK_DEVELOPER,
  apiRequest,
  clearStoredSession,
  getStoredToken,
  getStoredUserRaw,
  setStoredSession,
} from './client';

export interface DeveloperAuthSession {
  user: DeveloperUser;
  mode: 'live' | 'fallback';
}

export function restoreDeveloperSession(): DeveloperAuthSession | null {
  const token = getStoredToken();
  const rawUser = getStoredUserRaw();
  if (!token || !rawUser) {
    return null;
  }
  try {
    const parsed = JSON.parse(rawUser) as DeveloperUser;
    return {
      user: parsed,
      mode: token === 'offline-fallback-token' ? 'fallback' : 'live',
    };
  } catch {
    clearStoredSession();
    return null;
  }
}

export async function loginDeveloper(
  email: string,
  password: string,
): Promise<DeveloperAuthSession> {
  try {
    const { data } = await apiRequest<{
      token: string;
      role: string;
      user: DeveloperUser;
    }>('/auth/developer/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, channel: 'Web' }),
    });
    setStoredSession(data.token, JSON.stringify(data.user));
    return { user: data.user, mode: 'live' };
  } catch (err) {
    if (err instanceof ApiClientError && err.isNetworkError) {
      const fallbackUser: DeveloperUser = {
        ...MOCK_DEVELOPER,
        email: email || MOCK_DEVELOPER.email,
      };
      setStoredSession('offline-fallback-token', JSON.stringify(fallbackUser));
      return { user: fallbackUser, mode: 'fallback' };
    }
    throw err;
  }
}

export async function fetchDeveloperProfile(): Promise<DeveloperAuthSession | null> {
  const token = getStoredToken();
  if (!token) return null;
  if (token === 'offline-fallback-token') {
    return restoreDeveloperSession();
  }
  try {
    const { data } = await apiRequest<{ role: string; user: DeveloperUser }>('/auth/me');
    if (data.role !== 'DEVELOPER') {
      clearStoredSession();
      return null;
    }
    setStoredSession(token, JSON.stringify(data.user));
    return { user: data.user, mode: 'live' };
  } catch {
    return restoreDeveloperSession();
  }
}

export function logoutDeveloper(): void {
  clearStoredSession();
}
