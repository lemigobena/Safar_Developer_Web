import { useSyncExternalStore } from 'react';
import { apiRequest, rawApiRequest } from './client';
import { fetchAllPortalAndBackendLogs, type LogLineEntry, type LogSourceId } from './logs.api';

export type ManagedTargetId =
  | 'backend'
  | 'postgres'
  | 'developer-web'
  | 'station-operator'
  | 'station-manager'
  | 'regional-manager'
  | 'federal-manager'
  | 'passenger-mobile'
  | 'driver-mobile';

export interface ManagedTargetInfo {
  id: ManagedTargetId;
  logSourceId: LogSourceId | null;
  name: string;
  kind: 'Backend' | 'Database' | 'Web Portal' | 'Mobile App' | 'Gateway';
  port: number | null;
  status: 'Running' | 'Stopped';
  updatedAt: string;
}

const INITIAL_TARGETS: ManagedTargetInfo[] = [
  {
    id: 'backend',
    logSourceId: 'Safar_Backend',
    name: 'Safar Backend API',
    kind: 'Backend',
    port: 3000,
    status: 'Running',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'postgres',
    logSourceId: 'PostgreSQL_18',
    name: 'PostgreSQL 18 Database',
    kind: 'Database',
    port: 5432,
    status: 'Running',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'developer-web',
    logSourceId: 'Safar_Developer_Web',
    name: 'Developer Console Web',
    kind: 'Web Portal',
    port: 5173,
    status: 'Running',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'station-operator',
    logSourceId: 'Safar_StationOperator_Web',
    name: 'Station Operator Web',
    kind: 'Web Portal',
    port: 5174,
    status: 'Running',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'station-manager',
    logSourceId: 'Safar_StationManager_Web',
    name: 'Station Manager Web',
    kind: 'Web Portal',
    port: 5175,
    status: 'Running',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'regional-manager',
    logSourceId: 'Safar_RegionalManager_Web',
    name: 'Regional Manager Web',
    kind: 'Web Portal',
    port: 5176,
    status: 'Running',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'federal-manager',
    logSourceId: 'Safar_FederalManager_Web',
    name: 'Federal Manager Web',
    kind: 'Web Portal',
    port: 5177,
    status: 'Running',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'passenger-mobile',
    logSourceId: 'Safar_Passenger_Mobile',
    name: 'Passenger Mobile App',
    kind: 'Mobile App',
    port: null,
    status: 'Running',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'driver-mobile',
    logSourceId: 'Safar_Driver_Mobile',
    name: 'Driver Mobile App',
    kind: 'Mobile App',
    port: null,
    status: 'Running',
    updatedAt: new Date().toISOString(),
  },
];

let targetsState: ManagedTargetInfo[] = [...INITIAL_TARGETS];
const runtimeLogEvents = new Map<LogSourceId, LogLineEntry[]>();
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export async function syncServiceTargetsFromBackend(): Promise<ManagedTargetInfo[]> {
  const { data } = await apiRequest<{ services: ManagedTargetInfo[] }>('/developers/services');
  const next = data.services.map((item) => ({
    ...item,
    logSourceId: item.logSourceId as LogSourceId | null,
  }));
  const changed =
    next.length !== targetsState.length ||
    next.some((item, idx) => {
      const prev = targetsState[idx];
      return !prev || prev.id !== item.id || prev.status !== item.status || prev.updatedAt !== item.updatedAt;
    });
  if (changed) {
    targetsState = next;
    notify();
  }
  return targetsState;
}

export function subscribeServiceTargets(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getServiceTargetsSnapshot(): ManagedTargetInfo[] {
  return targetsState;
}

export function useServiceTargets(): ManagedTargetInfo[] {
  return useSyncExternalStore(subscribeServiceTargets, getServiceTargetsSnapshot);
}

export function getRuntimeLogEvents(sourceId: LogSourceId): LogLineEntry[] {
  return runtimeLogEvents.get(sourceId) ?? [];
}

function appendRuntimeLog(sourceId: LogSourceId | null, entry: Omit<LogLineEntry, 'id' | 'source'>) {
  if (!sourceId) return;
  const list = runtimeLogEvents.get(sourceId) ?? [];
  const next: LogLineEntry = {
    id: `rt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    source: sourceId,
    ...entry,
  };
  runtimeLogEvents.set(sourceId, [next, ...list].slice(0, 50));
}

export function resolveTargetId(raw: string): ManagedTargetInfo | null {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return null;
  return (
    targetsState.find(
      (t) =>
        t.id === normalized ||
        t.logSourceId?.toLowerCase() === normalized ||
        t.name.toLowerCase() === normalized,
    ) ?? null
  );
}

export async function probeBackendHealth(): Promise<{
  reachable: boolean;
  status: number;
  latencyMs: number;
  body: unknown;
}> {
  const backend = targetsState.find((t) => t.id === 'backend');
  if (backend?.status === 'Stopped') {
    return {
      reachable: false,
      status: 503,
      latencyMs: 1,
      body: { error: 'SERVICE_STOPPED', message: 'Safar Backend API is stopped in Developer Console.' },
    };
  }
  const res = await rawApiRequest('GET', '/health');
  return {
    reachable: res.ok,
    status: res.status,
    latencyMs: res.latencyMs,
    body: res.body,
  };
}

export async function stopSingleService(rawTarget: string): Promise<{
  ok: boolean;
  target?: ManagedTargetInfo;
  message: string;
}> {
  const trimmed = rawTarget.trim();
  if (!trimmed) {
    return {
      ok: false,
      message: 'Specify one service to stop (e.g. "stop backend" or "stop station-operator").',
    };
  }
  if (trimmed.toLowerCase() === 'all' || trimmed.includes(' ') || trimmed.includes(',')) {
    return {
      ok: false,
      message: 'Bulk stop is disabled. Stop services one by one: stop <service>.',
    };
  }

  const found = resolveTargetId(trimmed);
  if (!found) {
    return {
      ok: false,
      message: `Unknown service '${trimmed}'. Run "ps" to list valid service IDs.`,
    };
  }

  if (found.status === 'Stopped') {
    return {
      ok: true,
      target: found,
      message: `${found.name} (${found.id}) is already stopped.`,
    };
  }

  try {
    const { data } = await apiRequest<ManagedTargetInfo>(
      `/developers/services/${found.id}/stop`,
      { method: 'POST' },
    );
    const updated: ManagedTargetInfo = {
      ...data,
      logSourceId: data.logSourceId as LogSourceId | null,
    };
    targetsState = targetsState.map((item) => (item.id === updated.id ? updated : item));
    appendRuntimeLog(updated.logSourceId, {
      timestamp: updated.updatedAt,
      level: 'WARN',
      tag: 'CONTROL',
      message: `Service '${updated.id}' stopped by Developer CLI`,
      payload: { serviceId: updated.id, port: updated.port, action: 'STOP' },
    });
    notify();

    return {
      ok: true,
      target: updated,
      message: `Stopped ${updated.name} (${updated.id})${updated.port ? ` on port ${updated.port}` : ''}.`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : `Failed to stop '${found.id}'.`,
    };
  }
}

export async function startSingleService(rawTarget: string): Promise<{
  ok: boolean;
  target?: ManagedTargetInfo;
  message: string;
}> {
  const trimmed = rawTarget.trim();
  if (!trimmed) {
    return {
      ok: false,
      message: 'Specify one service to start (e.g. "start backend" or "start station-operator").',
    };
  }
  if (trimmed.toLowerCase() === 'all' || trimmed.includes(' ') || trimmed.includes(',')) {
    return {
      ok: false,
      message: 'Bulk start is disabled. Start services one by one: start <service>.',
    };
  }

  const found = resolveTargetId(trimmed);
  if (!found) {
    return {
      ok: false,
      message: `Unknown service '${trimmed}'. Run "ps" to list valid service IDs.`,
    };
  }

  if (found.status === 'Running') {
    return {
      ok: true,
      target: found,
      message: `${found.name} (${found.id}) is already running.`,
    };
  }

  try {
    const { data } = await apiRequest<ManagedTargetInfo>(
      `/developers/services/${found.id}/start`,
      { method: 'POST' },
    );
    const updated: ManagedTargetInfo = {
      ...data,
      logSourceId: data.logSourceId as LogSourceId | null,
    };
    targetsState = targetsState.map((item) => (item.id === updated.id ? updated : item));
    appendRuntimeLog(updated.logSourceId, {
      timestamp: updated.updatedAt,
      level: 'INFO',
      tag: 'CONTROL',
      message: `Service '${updated.id}' started by Developer CLI`,
      payload: { serviceId: updated.id, port: updated.port, action: 'START' },
    });
    notify();

    return {
      ok: true,
      target: updated,
      message: `Started ${updated.name} (${updated.id})${updated.port ? ` on port ${updated.port}` : ''}.`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : `Failed to start '${found.id}'.`,
    };
  }
}

export async function fetchServiceLogsMerged(targetId?: string) {
  const [, res] = await Promise.all([
    syncServiceTargetsFromBackend().catch(() => targetsState),
    fetchAllPortalAndBackendLogs(),
  ]);
  const targetMap = new Map(targetsState.map((t) => [t.logSourceId, t]));

  const merged = res.sources.map((src) => {
    const extra = getRuntimeLogEvents(src.id);
    const lines = [...extra, ...src.lines].sort((a, b) =>
      b.timestamp.localeCompare(a.timestamp),
    );
    const svc = targetMap.get(src.id);
    const newest = lines[0] ?? src.lines[0]!;
    return {
      ...src,
      status: svc?.status === 'Stopped' ? ('Idle' as const) : src.status,
      eventCount: lines.length,
      errorCount: lines.filter((l) => l.level === 'ERROR').length,
      lastTimestamp: newest.timestamp,
      lastLine: `[${newest.level}] ${newest.message}`,
      lines,
    };
  });

  if (!targetId) {
    return { sources: merged, isFallback: res.isFallback };
  }

  const resolved = resolveTargetId(targetId);
  const filtered = resolved?.logSourceId
    ? merged.filter((s) => s.id === resolved.logSourceId)
    : [];
  return { sources: filtered, isFallback: res.isFallback };
}
