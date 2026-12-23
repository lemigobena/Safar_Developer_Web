import type {
  Language,
  ManagedAccountRole,
  RegionOption,
  TopLevelManager,
} from '../types';
import { ApiClientError, apiRequest } from './client';

export const FALLBACK_REGIONS: RegionOption[] = [];

export const INITIAL_MANAGERS: TopLevelManager[] = [];

export interface ProvisionManagerPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: ManagedAccountRole;
  regionId?: string;
  preferredLang: Language;
}

export async function fetchManagedAccounts(): Promise<{
  accounts: TopLevelManager[];
  regions: RegionOption[];
  isFallback: boolean;
}> {
  try {
    const { data } = await apiRequest<{
      accounts: TopLevelManager[];
      regions: RegionOption[];
    }>('/developers/accounts');
    return { ...data, isFallback: false };
  } catch {
    return {
      accounts: [],
      regions: [],
      isFallback: true,
    };
  }
}

export async function provisionManagedAccount(
  payload: ProvisionManagerPayload,
  regions: RegionOption[],
): Promise<TopLevelManager> {
  try {
    const { data } = await apiRequest<TopLevelManager>('/developers/accounts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data;
  } catch (err) {
    if (
      err instanceof ApiClientError &&
      !err.isNetworkError &&
      err.status !== 0 &&
      err.status !== 404
    ) {
      throw err;
    }
    const targetRegion = regions.find((r) => r.id === payload.regionId);
    return {
      id: `mgr-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      role: payload.role,
      scope:
        payload.role === 'FederalManager'
          ? 'National (Ministry of Logistics)'
          : targetRegion
            ? `${targetRegion.name} (${targetRegion.code})`
            : 'Regional',
      regionId: payload.regionId ?? null,
      isActive: true,
      preferredLang: payload.preferredLang,
      createdAt: new Date().toISOString(),
    };
  }
}

export async function toggleManagedAccountStatus(
  id: string,
  role: ManagedAccountRole,
  isActive: boolean,
): Promise<{ id: string; role: ManagedAccountRole; isActive: boolean }> {
  try {
    const { data } = await apiRequest<{
      id: string;
      role: ManagedAccountRole;
      isActive: boolean;
    }>(`/developers/accounts/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ role, isActive }),
    });
    return data;
  } catch (err) {
    if (
      err instanceof ApiClientError &&
      !err.isNetworkError &&
      err.status !== 0 &&
      err.status !== 404
    ) {
      throw err;
    }
    return { id, role, isActive };
  }
}

export async function unlockManagedAccount(
  id: string,
  role: ManagedAccountRole,
): Promise<{ id: string; role: ManagedAccountRole; failedAttempts: number; lockedUntil: null }> {
  try {
    const { data } = await apiRequest<{
      id: string;
      role: ManagedAccountRole;
      failedAttempts: number;
      lockedUntil: null;
    }>(`/developers/accounts/${id}/unlock`, {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
    return data;
  } catch (err) {
    if (
      err instanceof ApiClientError &&
      !err.isNetworkError &&
      err.status !== 0 &&
      err.status !== 404
    ) {
      throw err;
    }
    return { id, role, failedAttempts: 0, lockedUntil: null };
  }
}
