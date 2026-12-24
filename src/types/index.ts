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
  failedAttempts?: number;
  lockedUntil?: string | null;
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

export type ManagedServiceId =
  | 'Safar_Developer_Web'
  | 'Safar_StationOperator_Web'
  | 'Safar_StationManager_Web'
  | 'Safar_RegionalManager_Web'
  | 'Safar_FederalManager_Web'
  | 'Safar_Backend'
  | 'PostgreSQL';

export type ServiceCategory = 'frontend' | 'backend' | 'database';
export type ServiceStatusValue = 'Running' | 'Stopped' | 'API Paused' | 'Degraded';

export interface ManagedServiceView {
  id: ManagedServiceId;
  name: string;
  category: ServiceCategory;
  status: ServiceStatusValue;
  running: boolean;
  apiGateEnabled: boolean;
  pids: number[];
  ports: number[];
  defaultPort: number;
  url: string | null;
  repoExists: boolean;
  isSelf: boolean;
  canStartFromUi: boolean;
  canStopFromUi: boolean;
  note?: string;
}

export interface ServicesOverviewResponse {
  services: ManagedServiceView[];
  operationalApiPaused: boolean;
  stoppedPortals: ManagedServiceId[];
}

export type BackupEntityName =
  | 'Region'
  | 'Developer'
  | 'FederalManager'
  | 'RegionalManager'
  | 'Station'
  | 'StationManager'
  | 'StationOperator'
  | 'Driver'
  | 'Vehicle'
  | 'Passenger'
  | 'Route'
  | 'Trip'
  | 'TripRequest'
  | 'Reservation'
  | 'Approval'
  | 'Payment'
  | 'DriverSettlement'
  | 'AuditLog';

export type BackupRestoreMode = 'override' | 'merge' | 'add';

export interface BackupEntityInfo {
  name: BackupEntityName;
  label: string;
  group: 'Infrastructure' | 'Governance' | 'Operations' | 'Audit';
  rowCount: number | null;
  dependsOn: BackupEntityName[];
}

export interface BackupDocument {
  format: 'safar-backup-v1';
  backupId: string;
  label: string;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
  };
  selectionMode: 'all' | 'selected';
  selectedEntities: BackupEntityName[];
  counts: Partial<Record<BackupEntityName, number>>;
  data: Partial<Record<BackupEntityName, Array<Record<string, unknown>>>>;
}

export interface SavedBackupSummary {
  backupId: string;
  filename: string;
  label: string;
  createdAt: string;
  selectionMode: 'all' | 'selected';
  selectedEntities: BackupEntityName[];
  totalRecords: number;
  sizeBytes: number;
}

export interface EntityRestoreSummary {
  entity: BackupEntityName;
  deleted: number;
  inserted: number;
  updated: number;
  skipped: number;
}

export interface RestoreBackupResult {
  mode: BackupRestoreMode;
  restoredEntities: BackupEntityName[];
  summary: EntityRestoreSummary[];
  totals: {
    deleted: number;
    inserted: number;
    updated: number;
    skipped: number;
  };
  restoredAt: string;
}
