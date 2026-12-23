import { apiRequest } from './client';
import type { AuditLogEntry, EndpointMetricSummary } from '../types';

export type LogSourceId =
  | 'Safar_Backend'
  | 'PostgreSQL_18'
  | 'Safar_Developer_Web'
  | 'Safar_StationOperator_Web'
  | 'Safar_StationManager_Web'
  | 'Safar_RegionalManager_Web'
  | 'Safar_FederalManager_Web'
  | 'Safar_Passenger_Mobile'
  | 'Safar_Driver_Mobile';

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'AUDIT';

export interface LogLineEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  source: LogSourceId;
  tag: string;
  message: string;
  payload?: unknown;
}

export interface LogSourceSummary {
  id: LogSourceId;
  name: string;
  kind: 'Backend API' | 'Database' | 'Web Portal' | 'Mobile App';
  roleTag: string;
  logFilePath: string;
  status: 'Streaming' | 'Healthy' | 'Idle';
  eventCount: number;
  errorCount: number;
  processedCount: number;
  successCount: number;
  failedCount: number;
  lastTimestamp: string;
  lastLine: string;
  lines: LogLineEntry[];
}

interface LiveRequestLog {
  id: string;
  timestamp: string;
  method: string;
  path: string;
  routeGroup: string;
  status: number;
  latencyMs: number;
  level: 'INFO' | 'WARN' | 'ERROR';
}

interface LiveLogsSnapshot {
  requestLogs: LiveRequestLog[];
  apiMetrics: {
    uptimeSeconds: number;
    totalRequests: number;
    totalErrors: number;
    endpoints: EndpointMetricSummary[];
  };
  auditLogs: AuditLogEntry[];
  dbCounts: {
    auditLogs: number;
    payments: number;
    paidPayments: number;
    failedPayments: number;
    reservations: number;
    confirmedReservations: number;
    expiredOrCancelled: number;
    trips?: number;
    flaggedTrips?: number;
    approvals?: number;
    rejectedApprovals?: number;
    settlements?: number;
  };
}

interface SourceDescriptor {
  id: LogSourceId;
  name: string;
  kind: LogSourceSummary['kind'];
  roleTag: string;
  logFilePath: string;
  actorRoles: readonly string[];
}

export const LOG_SOURCES: readonly SourceDescriptor[] = [
  {
    id: 'Safar_Backend',
    name: 'Safar Backend API',
    kind: 'Backend API',
    roleTag: 'Express + PG18',
    logFilePath: '/var/log/safar/backend-api.log',
    actorRoles: ['SYSTEM'],
  },
  {
    id: 'PostgreSQL_18',
    name: 'PostgreSQL 18 Database',
    kind: 'Database',
    roleTag: 'PG18 Primary',
    logFilePath: '/var/log/safar/postgresql-18.log',
    actorRoles: [],
  },
  {
    id: 'Safar_Developer_Web',
    name: 'Developer Console Web',
    kind: 'Web Portal',
    roleTag: 'DEVELOPER',
    logFilePath: '/var/log/safar/developer-web.log',
    actorRoles: ['DEVELOPER'],
  },
  {
    id: 'Safar_StationOperator_Web',
    name: 'Station Operator Web',
    kind: 'Web Portal',
    roleTag: 'STATION_OPERATOR',
    logFilePath: '/var/log/safar/station-operator-web.log',
    actorRoles: ['STATION_OPERATOR'],
  },
  {
    id: 'Safar_StationManager_Web',
    name: 'Station Manager Web',
    kind: 'Web Portal',
    roleTag: 'STATION_MANAGER',
    logFilePath: '/var/log/safar/station-manager-web.log',
    actorRoles: ['STATION_MANAGER'],
  },
  {
    id: 'Safar_RegionalManager_Web',
    name: 'Regional Manager Web',
    kind: 'Web Portal',
    roleTag: 'REGIONAL_MANAGER',
    logFilePath: '/var/log/safar/regional-manager-web.log',
    actorRoles: ['REGIONAL_MANAGER'],
  },
  {
    id: 'Safar_FederalManager_Web',
    name: 'Federal Manager Web',
    kind: 'Web Portal',
    roleTag: 'FEDERAL_MANAGER',
    logFilePath: '/var/log/safar/federal-manager-web.log',
    actorRoles: ['FEDERAL_MANAGER'],
  },
  {
    id: 'Safar_Passenger_Mobile',
    name: 'Passenger Mobile App',
    kind: 'Mobile App',
    roleTag: 'PASSENGER',
    logFilePath: '/var/log/safar/passenger-mobile.log',
    actorRoles: ['PASSENGER'],
  },
  {
    id: 'Safar_Driver_Mobile',
    name: 'Driver Mobile App',
    kind: 'Mobile App',
    roleTag: 'DRIVER',
    logFilePath: '/var/log/safar/driver-mobile.log',
    actorRoles: ['DRIVER'],
  },
];

function inferAuditLevel(action: string): LogLevel {
  const upper = action.toUpperCase();
  if (upper.includes('FAIL') || upper.includes('ERROR') || upper.includes('REJECT')) {
    return 'ERROR';
  }
  if (upper.includes('FLAG') || upper.includes('LOCK') || upper.includes('EXPIRE') || upper.includes('TIMEOUT')) {
    return 'WARN';
  }
  return 'AUDIT';
}

function mapAuditToSource(entry: AuditLogEntry): LogSourceId {
  const role = entry.actorRole.toUpperCase();
  const matched = LOG_SOURCES.find((src) => src.actorRoles.includes(role));
  return matched ? matched.id : 'Safar_Backend';
}

export async function fetchAllPortalAndBackendLogs(): Promise<{
  sources: LogSourceSummary[];
  isFallback: boolean;
}> {
  let snapshot: LiveLogsSnapshot | null = null;
  try {
    const { data } = await apiRequest<LiveLogsSnapshot>('/developers/logs');
    snapshot = data;
  } catch {
    snapshot = null;
  }

  const nowIso = new Date().toISOString();
  const buckets = new Map<LogSourceId, LogLineEntry[]>();
  for (const src of LOG_SOURCES) {
    buckets.set(src.id, []);
  }

  if (snapshot) {
    // 1. Real live HTTP requests from Express metrics ring buffer
    const beBucket = buckets.get('Safar_Backend')!;
    for (const reqLog of snapshot.requestLogs) {
      beBucket.push({
        id: reqLog.id,
        timestamp: reqLog.timestamp,
        level: reqLog.level,
        source: 'Safar_Backend',
        tag: `${reqLog.method} ${reqLog.status}`,
        message: `${reqLog.path} — ${reqLog.latencyMs}ms`,
        payload: reqLog,
      });
    }

    // 2. Real PostgreSQL DB summary line
    buckets.get('PostgreSQL_18')!.push({
      id: `pg-snapshot-${Date.now()}`,
      timestamp: nowIso,
      level: 'INFO',
      source: 'PostgreSQL_18',
      tag: 'PG18',
      message: `Live counts: ${snapshot.dbCounts.auditLogs} audit logs, ${snapshot.dbCounts.reservations} reservations (${snapshot.dbCounts.confirmedReservations} confirmed), ${snapshot.dbCounts.payments} payments (${snapshot.dbCounts.paidPayments} paid)`,
      payload: snapshot.dbCounts,
    });

    // 3. Real PostgreSQL AuditLog entries routed by actorRole AND mirrored to Backend stream
    for (const entry of snapshot.auditLogs) {
      const sourceId = mapAuditToSource(entry);
      const line: LogLineEntry = {
        id: `audit-${entry.id}`,
        timestamp: entry.createdAt,
        level: inferAuditLevel(entry.action),
        source: sourceId,
        tag: `#${entry.id} ${entry.channel}`,
        message: `${entry.action} on ${entry.entityType}(${entry.entityId}) by ${entry.actorRole}`,
        payload: {
          actorId: entry.actorId,
          oldValue: entry.oldValue,
          newValue: entry.newValue,
        },
      };
      buckets.get(sourceId)!.push(line);
      if (sourceId !== 'Safar_Backend') {
        beBucket.push({
          ...line,
          id: `be-audit-${entry.id}`,
          source: 'Safar_Backend',
          tag: `${entry.actorRole}`,
        });
      }
    }
  }

  const endpointMap = new Map(
    (snapshot?.apiMetrics.endpoints ?? []).map((ep) => [ep.routeGroup, ep]),
  );

  const sources: LogSourceSummary[] = LOG_SOURCES.map((src) => {
    const lines = buckets.get(src.id)!;
    lines.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

    let processedCount = 0;
    let failedCount = 0;

    if (snapshot) {
      if (src.id === 'Safar_Backend') {
        processedCount = snapshot.apiMetrics.totalRequests + snapshot.dbCounts.auditLogs;
        failedCount = snapshot.apiMetrics.totalErrors;
      } else if (src.id === 'PostgreSQL_18') {
        processedCount = snapshot.dbCounts.auditLogs + snapshot.dbCounts.reservations + snapshot.dbCounts.payments;
        failedCount = snapshot.dbCounts.failedPayments + snapshot.dbCounts.expiredOrCancelled;
      } else if (src.id === 'Safar_Developer_Web') {
        const ep = endpointMap.get('/api/developers');
        processedCount = Math.max(ep?.requestCount ?? 0, lines.length);
        failedCount = ep?.errorCount ?? lines.filter((l) => l.level === 'ERROR').length;
      } else if (src.id === 'Safar_Passenger_Mobile') {
        const ep = endpointMap.get('/api/passengers');
        processedCount = Math.max(ep?.requestCount ?? 0, lines.length);
        failedCount = ep?.errorCount ?? lines.filter((l) => l.level === 'ERROR').length;
      } else if (src.id === 'Safar_Driver_Mobile') {
        const ep = endpointMap.get('/api/drivers');
        processedCount = Math.max(ep?.requestCount ?? 0, snapshot.dbCounts.trips ?? 0, lines.length);
        failedCount = ep?.errorCount ?? lines.filter((l) => l.level === 'ERROR').length;
      } else if (src.id === 'Safar_StationOperator_Web') {
        processedCount = Math.max(
          (snapshot.dbCounts.approvals ?? 0) + (snapshot.dbCounts.settlements ?? 0),
          lines.length,
        );
        failedCount = snapshot.dbCounts.rejectedApprovals ?? lines.filter((l) => l.level === 'ERROR').length;
      } else {
        processedCount = lines.length;
        failedCount = lines.filter((l) => l.level === 'ERROR').length;
      }
    }

    const successCount = Math.max(0, processedCount - failedCount);
    const errorCount = lines.filter((l) => l.level === 'ERROR').length;
    const newest = lines[lines.length - 1];

    return {
      id: src.id,
      name: src.name,
      kind: src.kind,
      roleTag: src.roleTag,
      logFilePath: src.logFilePath,
      status: errorCount > 0 ? 'Healthy' : lines.length > 0 ? 'Streaming' : 'Idle',
      eventCount: lines.length,
      errorCount,
      processedCount,
      successCount,
      failedCount,
      lastTimestamp: newest?.timestamp ?? nowIso,
      lastLine: newest ? `[${newest.level}] ${newest.message}` : 'Waiting for events...',
      lines,
    };
  });

  return {
    sources,
    isFallback: snapshot === null,
  };
}
