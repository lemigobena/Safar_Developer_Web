import type {
  DiagnosticsOverview,
  GatewayHealth,
  RuntimeTelemetry,
  SeatLockSweepResult,
  SimulatedSmsItem,
  SystemRuntimeConfig,
  UssdSimResponse,
  WebhookVerifyResult,
} from '../types';
import { ApiClientError, apiRequest } from './client';

export const GATEWAYS: GatewayHealth[] = [
  {
    id: 'telebirr',
    name: 'Telebirr Mobile Money',
    provider: 'TELEBIRR',
    mode: 'simulated',
    status: 'Healthy',
    latencyMs: 22,
    webhookConfigured: true,
    lastCheckedAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: 'cbe_birr',
    name: 'CBE Birr Mobile Money',
    provider: 'CBE_BIRR',
    mode: 'simulated',
    status: 'Healthy',
    latencyMs: 28,
    webhookConfigured: true,
    lastCheckedAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: 'ussd_sms',
    name: 'USSD (*842#) & Multilingual SMS',
    shortcode: '*842#',
    supportedLanguages: ['EN', 'AM', 'AO'],
    mode: 'simulated',
    status: 'Healthy',
    latencyMs: 14,
    recentSmsCount: 12,
    lastCheckedAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: 'postgres_cron',
    name: 'PostgreSQL 18 Primary + Seat-Lock Cron',
    mode: 'live',
    status: 'Healthy',
    latencyMs: 6,
    lastCheckedAt: '2026-12-20T10:00:00.000Z',
  },
];

export const DEFAULT_CONFIG: SystemRuntimeConfig = {
  seatLockTtlMinutes: 10,
  seatLockSweepIntervalSeconds: 30,
  authMaxFailedAttempts: 5,
  authLockoutMinutes: 15,
  ussdShortcode: '*842#',
  maintenanceMode: false,
  readOnlyOperationalAccess: true,
  updatedAt: '2026-12-20T10:00:00.000Z',
  updatedBy: null,
};

export const FALLBACK_DIAGNOSTICS: DiagnosticsOverview = {
  serviceStatus: 'Healthy',
  uptimeSeconds: 14820,
  config: DEFAULT_CONFIG,
  gateways: GATEWAYS,
  roleCounts: {
    DEVELOPER: 1,
    FEDERAL_MANAGER: 1,
    REGIONAL_MANAGER: 4,
    STATION_MANAGER: 6,
    STATION_OPERATOR: 14,
    DRIVER: 42,
    PASSENGER: 318,
  },
  activeSeatLocks: 7,
  regionsCount: 4,
  apiMetrics: {
    uptimeSeconds: 14820,
    totalRequests: 4280,
    totalErrors: 14,
    endpoints: [
      { routeGroup: '/api/passengers', requestCount: 1840, errorCount: 4, avgLatencyMs: 24.5, maxLatencyMs: 88.2, lastStatus: 200 },
      { routeGroup: '/api/reservations', requestCount: 910, errorCount: 6, avgLatencyMs: 31.2, maxLatencyMs: 112.0, lastStatus: 201 },
      { routeGroup: '/api/payments', requestCount: 620, errorCount: 2, avgLatencyMs: 42.8, maxLatencyMs: 145.3, lastStatus: 200 },
      { routeGroup: '/api/ussd', requestCount: 510, errorCount: 1, avgLatencyMs: 18.4, maxLatencyMs: 54.0, lastStatus: 200 },
      { routeGroup: '/api/developers', requestCount: 240, errorCount: 1, avgLatencyMs: 14.1, maxLatencyMs: 39.6, lastStatus: 200 },
      { routeGroup: '/api/audit', requestCount: 160, errorCount: 0, avgLatencyMs: 16.9, maxLatencyMs: 44.2, lastStatus: 200 },
    ],
  },
};

export const FALLBACK_RUNTIME: RuntimeTelemetry = {
  nodeVersion: 'v22.x',
  platform: 'linux',
  environment: 'development',
  uptimeSeconds: 14820,
  memory: { rssMb: 94.2, heapUsedMb: 42.6, heapTotalMb: 68.0 },
  database: { status: 'Healthy', latencyMs: 6 },
  auditLogCount: 34,
  activeSeatLocks: 0,
  rateLimitPolicy: { apiRequestsPerMinute: 120, authRequestsPer15Minutes: 20 },
  corsOrigin: '*',
};

export async function fetchDiagnosticsOverview(): Promise<{
  overview: DiagnosticsOverview;
  isFallback: boolean;
}> {
  try {
    const { data } = await apiRequest<DiagnosticsOverview>('/developers/diagnostics');
    return { overview: data, isFallback: false };
  } catch (err) {
    if (err instanceof ApiClientError && (err.isNetworkError || err.status === 0)) {
      return { overview: FALLBACK_DIAGNOSTICS, isFallback: true };
    }
    return { overview: FALLBACK_DIAGNOSTICS, isFallback: true };
  }
}

export async function fetchRuntimeTelemetry(): Promise<{
  telemetry: RuntimeTelemetry;
  isFallback: boolean;
}> {
  try {
    const { data } = await apiRequest<RuntimeTelemetry>('/developers/runtime');
    return { telemetry: data, isFallback: false };
  } catch {
    return { telemetry: FALLBACK_RUNTIME, isFallback: true };
  }
}

export async function fetchGatewayHealth(simulateTimeout = false): Promise<{
  gateways: GatewayHealth[];
  isFallback: boolean;
}> {
  try {
    const qs = simulateTimeout ? '?simulateTimeout=true' : '';
    const { data } = await apiRequest<{ gateways: GatewayHealth[] }>(
      `/developers/gateways${qs}`,
    );
    return { gateways: data.gateways, isFallback: false };
  } catch {
    const fallback = simulateTimeout
      ? GATEWAYS.map((g) =>
          g.id === 'telebirr' || g.id === 'cbe_birr'
            ? { ...g, status: 'Degraded' as const, latencyMs: 5000 }
            : g,
        )
      : GATEWAYS;
    return { gateways: fallback, isFallback: true };
  }
}

export async function fetchSystemConfig(): Promise<{
  config: SystemRuntimeConfig;
  isFallback: boolean;
}> {
  try {
    const { data } = await apiRequest<SystemRuntimeConfig>('/developers/config');
    return { config: data, isFallback: false };
  } catch {
    return { config: DEFAULT_CONFIG, isFallback: true };
  }
}

export async function updateSystemConfig(
  patch: Partial<
    Pick<
      SystemRuntimeConfig,
      | 'seatLockTtlMinutes'
      | 'seatLockSweepIntervalSeconds'
      | 'authMaxFailedAttempts'
      | 'authLockoutMinutes'
      | 'ussdShortcode'
      | 'maintenanceMode'
    >
  >,
): Promise<SystemRuntimeConfig> {
  try {
    const { data } = await apiRequest<SystemRuntimeConfig>('/developers/config', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    return data;
  } catch (err) {
    if (err instanceof ApiClientError && !err.isNetworkError && err.status !== 0) {
      throw err;
    }
    return {
      ...DEFAULT_CONFIG,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
  }
}

export async function triggerSeatLockSweep(): Promise<SeatLockSweepResult> {
  try {
    const { data } = await apiRequest<SeatLockSweepResult>(
      '/developers/jobs/seat-lock-sweep',
      { method: 'POST' },
    );
    return data;
  } catch (err) {
    if (err instanceof ApiClientError && !err.isNetworkError && err.status !== 0) {
      throw err;
    }
    return { expiredCount: 0, expiredIds: [], executedAt: new Date().toISOString() };
  }
}

export async function fetchSmsOutbox(): Promise<SimulatedSmsItem[]> {
  try {
    const { data } = await apiRequest<{ messages: SimulatedSmsItem[] }>(
      '/developers/sms-outbox',
    );
    return data.messages;
  } catch {
    return [];
  }
}

export async function simulateUssdSession(payload: {
  sessionId: string;
  phoneNumber: string;
  text: string;
}): Promise<UssdSimResponse> {
  const { data } = await apiRequest<UssdSimResponse>('/developers/ussd/simulate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data;
}

export async function verifyGatewayWebhook(payload: {
  provider: 'TELEBIRR' | 'CBE_BIRR';
  rawPayload: string;
  signature?: string;
}): Promise<WebhookVerifyResult> {
  const { data } = await apiRequest<WebhookVerifyResult>(
    '/developers/gateways/verify-webhook',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return data;
}
