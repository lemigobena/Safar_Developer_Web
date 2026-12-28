import type {
  Language,
  ManageableAccountRole,
  ManagedAccount,
  RegionOption,
} from '../types';
import { apiRequest } from './client';

export interface AddSystemAdminPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  preferredLang: Language;
}

export async function fetchManagedAccounts(): Promise<{
  accounts: ManagedAccount[];
  regions: RegionOption[];
  primaryAdminId: string | null;
  isCurrentPrimaryAdmin: boolean;
}> {
  const { data } = await apiRequest<{
    accounts: ManagedAccount[];
    regions: RegionOption[];
    primaryAdminId: string | null;
    isCurrentPrimaryAdmin: boolean;
  }>('/developers/accounts');
  return data;
}

export async function createSystemAdmin(
  payload: AddSystemAdminPayload,
): Promise<ManagedAccount> {
  const { data } = await apiRequest<ManagedAccount>('/developers/accounts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data;
}

export async function toggleManagedAccountStatus(
  id: string,
  role: ManageableAccountRole,
  isActive: boolean,
): Promise<{ id: string; role: ManageableAccountRole; isActive: boolean }> {
  const { data } = await apiRequest<{
    id: string;
    role: ManageableAccountRole;
    isActive: boolean;
  }>(`/developers/accounts/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ role, isActive }),
  });
  return data;
}

export async function unlockManagedAccount(
  id: string,
  role: ManageableAccountRole,
): Promise<{ id: string; role: ManageableAccountRole; failedAttempts: number; lockedUntil: null }> {
  const { data } = await apiRequest<{
    id: string;
    role: ManageableAccountRole;
    failedAttempts: number;
    lockedUntil: null;
  }>(`/developers/accounts/${id}/unlock`, {
    method: 'POST',
    body: JSON.stringify({ role }),
  });
  return data;
}
