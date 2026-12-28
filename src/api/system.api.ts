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
import { apiRequest } from './client';

export const DEFAULT_CONFIG: SystemRuntimeConfig = {
  seatLockTtlMinutes: 10,
  seatLockSweepIntervalSeconds: 30,
  authMaxFailedAttempts: 5,
  authLockoutMinutes: 15,
  ussdShortcode: '*842#',
  maintenanceMode: false,
  readOnlyOperationalAccess: true,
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

export async function fetchDiagnosticsOverview(): Promise<DiagnosticsOverview> {
  const { data } = await apiRequest<DiagnosticsOverview>('/developers/diagnostics');
  return data;
}

export async function fetchRuntimeTelemetry(): Promise<RuntimeTelemetry> {
  const { data } = await apiRequest<RuntimeTelemetry>('/developers/runtime');
  return data;
}

export function withGatewayStats(gateways: GatewayHealth[]): GatewayHealth[] {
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

export async function fetchGatewayHealth(): Promise<GatewayHealth[]> {
  const { data } = await apiRequest<{ gateways: GatewayHealth[] }>('/developers/gateways');
  return withGatewayStats(data.gateways);
}

// System Config is strictly read-only (GET only).
export async function fetchSystemConfig(): Promise<SystemRuntimeConfig> {
  const { data } = await apiRequest<SystemRuntimeConfig>('/developers/config');
  return { ...DEFAULT_CONFIG, ...data };
}

export async function triggerSeatLockSweep(): Promise<SeatLockSweepResult> {
  const { data } = await apiRequest<SeatLockSweepResult>(
    '/developers/jobs/seat-lock-sweep',
    { method: 'POST' },
  );
  return data;
}

export async function fetchSmsOutbox(): Promise<SimulatedSmsItem[]> {
  const { data } = await apiRequest<{ messages: SimulatedSmsItem[] }>(
    '/developers/sms-outbox',
  );
  return data.messages;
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
