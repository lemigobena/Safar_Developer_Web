export type Language = 'EN' | 'AM' | 'AO';

export type AnyAccountRole =
  | 'Developer'
  | 'FederalManager'
  | 'RegionalManager'
  | 'StationManager'
  | 'StationOperator'
  | 'Driver'
  | 'Passenger';

export type ManageableAccountRole = 'Passenger' | 'Driver' | 'Developer';

export interface DeveloperUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  preferredLang?: Language;
  readOnlyAccess?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ManagedAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: AnyAccountRole;
  scope: string;
  regionId: string | null;
  isActive: boolean;
  failedAttempts: number;
  lockedUntil: string | null;
  preferredLang: Language;
  createdAt: string;
  canManage: boolean;
  isPrimaryAdmin?: boolean;
}

export interface RegionOption {
  id: string;
  name: string;
  code: string;
}

export interface ServiceHealthInfo {
  id:
    | 'backend'
    | 'postgres'
    | 'developer-web'
    | 'station-operator'
    | 'station-manager'
    | 'regional-manager'
    | 'federal-manager'
    | 'passenger-mobile'
    | 'driver-mobile';
  name: string;
  kind: 'Backend' | 'Database' | 'Web Frontend' | 'Mobile App';
  port: number | null;
  url: string | null;
  status: 'Healthy' | 'Down';
  latencyMs: number | null;
  httpStatus: number | null;
  error: string | null;
  note: string | null;
  lastCheckedAt: string;
}

export interface ServicesHealthReport {
  services: ServiceHealthInfo[];
  summary: {
    total: number;
    healthy: number;
    down: number;
  };
  checkedAt: string;
}

export interface GatewayBucketStat {
  label: string;
  succeeded: number;
  failed: number;
}

export interface GatewayRequestStats {
  totalRequests: number;
  succeededRequests: number;
  failedRequests: number;
  history: GatewayBucketStat[];
}

export interface GatewayHealth {
  id: string;
  name: string;
  provider?: string;
  shortcode?: string;
  supportedLanguages?: readonly Language[];
  mode: 'simulated' | 'live';
  status: 'Healthy' | 'Degraded';
  latencyMs: number;
  webhookConfigured?: boolean;
  recentSmsCount?: number;
  lastCheckedAt: string;
  stats?: GatewayRequestStats;
}

export interface EndpointMetricSummary {
  routeGroup: string;
  requestCount: number;
  errorCount: number;
  avgLatencyMs: number;
  maxLatencyMs: number;
  lastStatus: number;
}

export interface SystemRuntimeConfig {
  seatLockTtlMinutes: number;
  seatLockSweepIntervalSeconds: number;
  authMaxFailedAttempts: number;
  authLockoutMinutes: number;
  ussdShortcode: string;
  maintenanceMode: boolean;
  readOnlyOperationalAccess?: boolean;
  updatedAt: string;
  updatedBy: string | null;
  maxHoldsPerPassenger?: number;
  webhookGraceSeconds?: number;
  jwtAccessTtlMinutes?: number;
  apiRateLimitPerMin?: number;
  authRateLimitPer15m?: number;
  corsOrigins?: string;
  defaultLanguage?: Language;
  gatewayMode?: 'simulated' | 'live';
  smsRetryAttempts?: number;
  allowWalkInBookings?: boolean;
  enforceHmacSignatures?: boolean;
  verboseRequestLogging?: boolean;
  auditRetentionDays?: number;
  logRetentionDays?: number;
  metricsIntervalSeconds?: number;
  slowQueryThresholdMs?: number;
}

export interface DiagnosticsOverview {
  serviceStatus: 'Healthy' | 'Degraded';
  uptimeSeconds: number;
  config: SystemRuntimeConfig;
  gateways: GatewayHealth[];
  roleCounts: {
    DEVELOPER: number;
    FEDERAL_MANAGER: number;
    REGIONAL_MANAGER: number;
    STATION_MANAGER: number;
    STATION_OPERATOR: number;
    DRIVER: number;
    PASSENGER: number;
  };
  activeSeatLocks: number;
  regionsCount: number;
  apiMetrics: {
    uptimeSeconds: number;
    totalRequests: number;
    totalErrors: number;
    endpoints: EndpointMetricSummary[];
  };
}

export interface RuntimeTelemetry {
  nodeVersion: string;
  platform: string;
  environment: string;
  uptimeSeconds: number;
  memory: {
    rssMb: number;
    heapUsedMb: number;
    heapTotalMb: number;
  };
  database: {
    status: 'Healthy' | 'Degraded';
    latencyMs: number;
  };
  auditLogCount: number;
  activeSeatLocks: number;
  rateLimitPolicy: {
    apiRequestsPerMinute: number;
    authRequestsPer15Minutes: number;
  };
  corsOrigin: string;
}

export interface SeatLockSweepResult {
  expiredCount: number;
  expiredIds: string[];
  executedAt: string;
}

export interface SimulatedSmsItem {
  providerMessageId: string;
  to: string;
  lang: Language;
  message: string;
  delivered: true;
  mode: 'simulated';
  sentAt: string;
}

export interface UssdSimResponse {
  sessionId: string;
  type: 'CON' | 'END';
  message: string;
  response: string;
  lang?: Language;
  bookingCode?: string;
}

export interface WebhookVerifyResult {
  provider: 'TELEBIRR' | 'CBE_BIRR';
  signatureValid: boolean;
  expectedSignature: string;
  payloadValid: boolean;
  normalized: Record<string, unknown> | null;
  issues: string[];
}

export interface AuditLogEntry {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  oldValue: unknown;
  newValue: unknown;
  actorId: string;
  actorRole: string;
  channel: string;
  createdAt: string;
}

export type ThemeMode = 'dark' | 'light';
