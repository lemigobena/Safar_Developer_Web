export type Language = 'EN' | 'AM' | 'AO';

export type ManagedAccountRole = 'FederalManager' | 'RegionalManager';

export interface DeveloperUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  preferredLang?: Language;
  readOnlyAccess: boolean;
  isActive?: boolean;
}

export interface TopLevelManager {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: ManagedAccountRole;
  scope: string;
  regionId: string | null;
  isActive: boolean;
  preferredLang: Language;
  createdAt: string;
}

export interface RegionOption {
  id: string;
  name: string;
  code: string;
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
  readOnlyOperationalAccess: true;
  updatedAt: string;
  updatedBy: string | null;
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
