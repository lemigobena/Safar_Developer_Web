import { apiRequest } from './client';
import type { AuditLogEntry } from '../types';

export interface AuditQueryFilters {
  cursor?: string;
  limit?: number;
  action?: string;
  actorRole?: string;
  actorId?: string;
  entityType?: string;
  entityId?: string;
  channel?: string;
  search?: string;
  severity?: 'error' | 'warning' | 'success' | 'info';
  sort?: 'desc' | 'asc';
  from?: string;
  to?: string;
}

export interface AuditQueryResponse {
  items: AuditLogEntry[];
  total: number;
  nextCursor: string | null;
  hasMore: boolean;
}

export async function fetchAuditLogs(
  filters: AuditQueryFilters = {},
): Promise<AuditQueryResponse> {
  const params = new URLSearchParams();
  if (filters.cursor) params.set('cursor', filters.cursor);
  if (filters.limit) params.set('limit', String(filters.limit));
  if (filters.action) params.set('action', filters.action);
  if (filters.actorRole) params.set('actorRole', filters.actorRole);
  if (filters.actorId) params.set('actorId', filters.actorId);
  if (filters.entityType) params.set('entityType', filters.entityType);
  if (filters.entityId) params.set('entityId', filters.entityId);
  if (filters.channel) params.set('channel', filters.channel);
  if (filters.search) params.set('search', filters.search);
  if (filters.severity) params.set('severity', filters.severity);
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);

  const qs = params.toString();
  const { data } = await apiRequest<AuditQueryResponse>(`/audit${qs ? `?${qs}` : ''}`);
  return data;
}
