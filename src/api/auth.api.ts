import type { DeveloperUser } from '../types';
import {
  ApiClientError,
  apiRequest,
  clearStoredSession,
  getStoredToken,
  getStoredUserRaw,
  setStoredSession,
} from './client';

export interface DeveloperAuthSession {
  user: DeveloperUser;
  mode: 'live';
}

export function restoreDeveloperSession(): DeveloperAuthSession | null {
  const token = getStoredToken();
  const rawUser = getStoredUserRaw();
  if (!token || !rawUser || token === 'offline-fallback-token') {
    if (token === 'offline-fallback-token') {
      clearStoredSession();
    }
    return null;
  }
  try {
    const parsed = JSON.parse(rawUser) as DeveloperUser;
    return {
      user: parsed,
      mode: 'live',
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
}

export async function fetchDeveloperProfile(): Promise<DeveloperAuthSession | null> {
  const token = getStoredToken();
  if (!token || token === 'offline-fallback-token') {
    clearStoredSession();
    return null;
  }
  try {
    const { data } = await apiRequest<{ role: string; user: DeveloperUser }>('/auth/me');
    if (data.role !== 'DEVELOPER') {
      clearStoredSession();
      return null;
    }
    setStoredSession(token, JSON.stringify(data.user));
    return { user: data.user, mode: 'live' };
  } catch (err) {
    if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
      clearStoredSession();
      return null;
    }
    return restoreDeveloperSession();
  }
}

export async function changeSystemAdminPassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ changed: boolean }> {
  const { data } = await apiRequest<{ changed: boolean }>(
    '/developers/profile/change-password',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return data;
}

export async function deleteSystemAdminAccount(password: string): Promise<{
  deleted: boolean;
  deactivated: boolean;
  message: string;
}> {
  const { data } = await apiRequest<{
    deleted: boolean;
    deactivated: boolean;
    message: string;
  }>('/developers/profile', {
    method: 'DELETE',
    body: JSON.stringify({ password }),
  });
  return data;
}

export async function logoutDeveloper(): Promise<void> {
  const token = getStoredToken();
  if (token) {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session even if server is already unreachable.
    }
  }
  clearStoredSession();
}
