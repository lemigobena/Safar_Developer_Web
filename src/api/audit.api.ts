import { apiRequest } from './client';
import type { AuditLogEntry } from '../types';

export interface AuditQueryFilters {
  cursor?: string;
  limit?: number;
  action?: string;
  actorRole?: string;
  entityType?: string;
  from?: string;
  to?: string;
}

export const DEV_AUDIT_PREVIEW: AuditLogEntry[] = [];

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
    return {
      items: [],
      nextCursor: null,
      hasMore: false,
      isFallback: true,
    };
  }
}
