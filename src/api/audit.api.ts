import type { AuditLogEntry } from '../types';
import { apiRequest } from './client';

export const DEV_AUDIT_PREVIEW: AuditLogEntry[] = [
  {
    id: '9041',
    entityType: 'Route',
    entityId: 'route-aa-hw',
    action: 'UPDATE_OFFICIAL_FARE',
    oldValue: { officialFare: 620 },
    newValue: { officialFare: 650 },
    actorId: 'fed-401',
    actorRole: 'FEDERAL_MANAGER',
    channel: 'Web',
    createdAt: '2026-12-19T14:12:00.000Z',
  },
  {
    id: '9040',
    entityType: 'Approval',
    entityId: 'apr-2026-0142',
    action: 'APPROVE_DEPARTURE',
    oldValue: { status: 'Boarding' },
    newValue: { status: 'Approved', approvalCode: 'APR-2026-0142' },
    actorId: 'op-mercato-1',
    actorRole: 'STATION_OPERATOR',
    channel: 'Web',
    createdAt: '2026-12-19T08:55:00.000Z',
  },
  {
    id: '9039',
    entityType: 'Trip',
    entityId: 'trip-bd-088',
    action: 'FLAG_UNAPPROVED_DEPARTURE',
    oldValue: { isFlagged: false },
    newValue: { isFlagged: true },
    actorId: 'trip-flag-job',
    actorRole: 'SYSTEM',
    channel: 'SystemCron',
    createdAt: '2026-12-19T06:45:00.000Z',
  },
  {
    id: '9038',
    entityType: 'SystemConfig',
    entityId: 'safar-runtime-config',
    action: 'DEVELOPER_CONFIG_UPDATED',
    oldValue: { seatLockTtlMinutes: 10 },
    newValue: { seatLockTtlMinutes: 10, maintenanceMode: false },
    actorId: 'dev-001',
    actorRole: 'DEVELOPER',
    channel: 'Web',
    createdAt: '2026-12-18T18:10:00.000Z',
  },
];

export interface AuditQueryFilters {
  cursor?: string;
  limit?: number;
  action?: string;
  actorRole?: string;
  entityType?: string;
  from?: string;
  to?: string;
}

export async function fetchAuditLogs(filters: AuditQueryFilters = {}): Promise<{
  items: AuditLogEntry[];
  nextCursor: string | null;
  hasMore: boolean;
  isFallback: boolean;
}> {
  const params = new URLSearchParams();
  if (filters.cursor) params.set('cursor', filters.cursor);
  if (filters.limit) params.set('limit', String(filters.limit));
  if (filters.action) params.set('action', filters.action);
  if (filters.actorRole) params.set('actorRole', filters.actorRole);
  if (filters.entityType) params.set('entityType', filters.entityType);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);

  const qs = params.toString();
  try {
    const { data } = await apiRequest<{
      items: AuditLogEntry[];
      nextCursor: string | null;
      hasMore: boolean;
    }>(`/audit${qs ? `?${qs}` : ''}`);
    return { ...data, isFallback: false };
  } catch {
    const actionLower = filters.action?.toLowerCase();
    const entityLower = filters.entityType?.toLowerCase();
    const roleLower = filters.actorRole?.toLowerCase();

    const filtered = DEV_AUDIT_PREVIEW.filter((item) => {
      if (actionLower && !item.action.toLowerCase().includes(actionLower)) return false;
      if (entityLower && !item.entityType.toLowerCase().includes(entityLower)) return false;
      if (roleLower && item.actorRole.toLowerCase() !== roleLower) return false;
      return true;
    });

    return {
      items: filtered,
      nextCursor: null,
      hasMore: false,
      isFallback: true,
    };
  }
}
