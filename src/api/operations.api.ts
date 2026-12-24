import type {
  BackupDocument,
  BackupEntityInfo,
  BackupEntityName,
  BackupRestoreMode,
  ManagedServiceId,
  RestoreBackupResult,
  SavedBackupSummary,
  ServiceStatusValue,
  ServicesOverviewResponse,
} from '../types';
import { API_BASE_URL, apiRequest, getStoredToken } from './client';

export async function fetchManagedServices(): Promise<ServicesOverviewResponse> {
  const { data } = await apiRequest<ServicesOverviewResponse>('/developers/services');
  return data;
}

export async function stopManagedService(
  serviceId: ManagedServiceId,
  mode: 'process' | 'api-gate' = 'process',
): Promise<{
  serviceId: ManagedServiceId;
  status: ServiceStatusValue | 'Stopping';
  stoppedPids: number[];
  message: string;
}> {
  const { data } = await apiRequest<{
    serviceId: ManagedServiceId;
    status: ServiceStatusValue | 'Stopping';
    stoppedPids: number[];
    message: string;
  }>(`/developers/services/${serviceId}/stop`, {
    method: 'POST',
    body: JSON.stringify({ mode }),
  });
  return data;
}

export async function startManagedService(serviceId: ManagedServiceId): Promise<{
  serviceId: ManagedServiceId;
  status: ServiceStatusValue;
  pids: number[];
  message: string;
}> {
  const { data } = await apiRequest<{
    serviceId: ManagedServiceId;
    status: ServiceStatusValue;
    pids: number[];
    message: string;
  }>(`/developers/services/${serviceId}/start`, {
    method: 'POST',
  });
  return data;
}

export async function fetchBackupEntities(): Promise<{
  entities: BackupEntityInfo[];
  dbAvailable: boolean;
}> {
  const { data } = await apiRequest<{
    entities: BackupEntityInfo[];
    dbAvailable: boolean;
  }>('/developers/backups/entities');
  return data;
}

export async function fetchSavedBackups(): Promise<SavedBackupSummary[]> {
  const { data } = await apiRequest<{ backups: SavedBackupSummary[] }>('/developers/backups');
  return data.backups;
}

export async function createDataBackup(payload: {
  entities?: BackupEntityName[];
  all?: boolean;
  label?: string;
  saveToDisk?: boolean;
}): Promise<BackupDocument> {
  const { data } = await apiRequest<BackupDocument>('/developers/backups', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data;
}

export async function downloadSavedBackup(backupId: string): Promise<BackupDocument> {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE_URL}/developers/backups/${backupId}/download`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error(`Failed to download backup (${res.status})`);
  }
  const text = await res.text();
  return JSON.parse(text) as BackupDocument;
}

export async function deleteSavedBackup(backupId: string): Promise<void> {
  await apiRequest<{ backupId: string; deleted: boolean }>(
    `/developers/backups/${backupId}`,
    { method: 'DELETE' },
  );
}

export async function restoreDataBackup(payload: {
  backup?: BackupDocument;
  backupId?: string;
  mode: BackupRestoreMode;
  entities?: BackupEntityName[];
  cascadeDependents?: boolean;
}): Promise<RestoreBackupResult> {
  const { data } = await apiRequest<RestoreBackupResult>('/developers/backups/restore', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data;
}
