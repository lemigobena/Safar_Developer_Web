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

export const GATEWAYS: GatewayHealth[] = [];

export const DEFAULT_CONFIG: SystemRuntimeConfig = {
  seatLockTtlMinutes: 10,
  seatLockSweepIntervalSeconds: 30,
  authMaxFailedAttempts: 5,
  authLockoutMinutes: 15,
  ussdShortcode: '*842#',
  maintenanceMode: false,
  readOnlyOperationalAccess: false,
  updatedAt: new Date(0).toISOString(),
  updatedBy: null,
  maxHoldsPerPassenger: 3,
  webhookGraceSeconds: 120,
  jwtAccessTtlMinutes: 30,
  apiRateLimitPerMin: 120,
  authRateLimitPer15m: 20,
  corsOrigins: '',
  defaultLanguage: 'EN',
  gatewayMode: 'simulated',
  smsRetryAttempts: 2,
  allowWalkInBookings: true,
  enforceHmacSignatures: true,
  verboseRequestLogging: false,
  auditRetentionDays: 365,
  logRetentionDays: 30,
  metricsIntervalSeconds: 30,
  slowQueryThresholdMs: 500,
};

export const FALLBACK_DIAGNOSTICS: DiagnosticsOverview = {
  serviceStatus: 'Healthy',
  uptimeSeconds: 0,
  config: DEFAULT_CONFIG,
  gateways: [],
  roleCounts: {
    DEVELOPER: 0,
    FEDERAL_MANAGER: 0,
    REGIONAL_MANAGER: 0,
    STATION_MANAGER: 0,
    STATION_OPERATOR: 0,
    DRIVER: 0,
    PASSENGER: 0,
  },
  activeSeatLocks: 0,
  regionsCount: 0,
  apiMetrics: {
    uptimeSeconds: 0,
    totalRequests: 0,
    totalErrors: 0,
    endpoints: [],
  },
};

export const FALLBACK_RUNTIME: RuntimeTelemetry = {
  nodeVersion: '-',
  platform: '-',
  environment: '-',
  uptimeSeconds: 0,
  memory: { rssMb: 0, heapUsedMb: 0, heapTotalMb: 1 },
  database: { status: 'Healthy', latencyMs: 0 },
  auditLogCount: 0,
  activeSeatLocks: 0,
  rateLimitPolicy: { apiRequestsPerMinute: 0, authRequestsPer15Minutes: 0 },
  corsOrigin: '-',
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

export function withGatewayStats(
  gateways: GatewayHealth[],
  _simulateTimeout = false,
): GatewayHealth[] {
  return gateways.map((g) => ({
    ...g,
    stats: g.stats ?? {
      totalRequests: 0,
      succeededRequests: 0,
      failedRequests: 0,
      history: [],
    },
  }));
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
    return {
      gateways: withGatewayStats(data.gateways, simulateTimeout),
      isFallback: false,
    };
  } catch {
    return {
      gateways: [],
      isFallback: true,
    };
  }
}

export async function fetchSystemConfig(): Promise<{
  config: SystemRuntimeConfig;
  isFallback: boolean;
}> {
  const { data } = await apiRequest<SystemRuntimeConfig>('/developers/config');
  return { config: { ...DEFAULT_CONFIG, ...data }, isFallback: false };
}

export async function updateSystemConfig(
  patch: Partial<SystemRuntimeConfig>,
): Promise<SystemRuntimeConfig> {
  const payload = {
    ...(patch.seatLockTtlMinutes !== undefined ? { seatLockTtlMinutes: patch.seatLockTtlMinutes } : {}),
    ...(patch.seatLockSweepIntervalSeconds !== undefined
      ? { seatLockSweepIntervalSeconds: patch.seatLockSweepIntervalSeconds }
      : {}),
    ...(patch.authMaxFailedAttempts !== undefined
      ? { authMaxFailedAttempts: patch.authMaxFailedAttempts }
      : {}),
    ...(patch.authLockoutMinutes !== undefined ? { authLockoutMinutes: patch.authLockoutMinutes } : {}),
    ...(patch.ussdShortcode !== undefined ? { ussdShortcode: patch.ussdShortcode } : {}),
    ...(patch.maintenanceMode !== undefined ? { maintenanceMode: patch.maintenanceMode } : {}),
    ...(patch.maxHoldsPerPassenger !== undefined ? { maxHoldsPerPassenger: patch.maxHoldsPerPassenger } : {}),
    ...(patch.webhookGraceSeconds !== undefined ? { webhookGraceSeconds: patch.webhookGraceSeconds } : {}),
    ...(patch.jwtAccessTtlMinutes !== undefined ? { jwtAccessTtlMinutes: patch.jwtAccessTtlMinutes } : {}),
    ...(patch.apiRateLimitPerMin !== undefined ? { apiRateLimitPerMin: patch.apiRateLimitPerMin } : {}),
    ...(patch.authRateLimitPer15m !== undefined ? { authRateLimitPer15m: patch.authRateLimitPer15m } : {}),
    ...(patch.corsOrigins !== undefined ? { corsOrigins: patch.corsOrigins } : {}),
    ...(patch.defaultLanguage !== undefined ? { defaultLanguage: patch.defaultLanguage } : {}),
    ...(patch.gatewayMode !== undefined ? { gatewayMode: patch.gatewayMode } : {}),
    ...(patch.smsRetryAttempts !== undefined ? { smsRetryAttempts: patch.smsRetryAttempts } : {}),
    ...(patch.allowWalkInBookings !== undefined ? { allowWalkInBookings: patch.allowWalkInBookings } : {}),
    ...(patch.enforceHmacSignatures !== undefined ? { enforceHmacSignatures: patch.enforceHmacSignatures } : {}),
    ...(patch.verboseRequestLogging !== undefined ? { verboseRequestLogging: patch.verboseRequestLogging } : {}),
    ...(patch.auditRetentionDays !== undefined ? { auditRetentionDays: patch.auditRetentionDays } : {}),
    ...(patch.logRetentionDays !== undefined ? { logRetentionDays: patch.logRetentionDays } : {}),
    ...(patch.metricsIntervalSeconds !== undefined ? { metricsIntervalSeconds: patch.metricsIntervalSeconds } : {}),
    ...(patch.slowQueryThresholdMs !== undefined ? { slowQueryThresholdMs: patch.slowQueryThresholdMs } : {}),
  };

  const { data } = await apiRequest<SystemRuntimeConfig>('/developers/config', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return { ...DEFAULT_CONFIG, ...data };
}

export async function triggerSeatLockSweep(): Promise<SeatLockSweepResult> {
  try {
    const { data } = await apiRequest<SeatLockSweepResult>(
      '/developers/jobs/seat-lock-sweep',
      { method: 'POST' },
    );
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
