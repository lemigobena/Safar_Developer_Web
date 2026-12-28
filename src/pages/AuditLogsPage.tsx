import { useEffect, useMemo, useRef, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchAuditLogs, type AuditQueryFilters } from '../api/audit.api';
import { readStorage, writeStorage } from '../utils/storage';
import { TRANSLATIONS } from '../i18n/translations';
import { CustomSelect, type SelectOption } from '../components/CustomSelect';
import type { AuditLogEntry, Language } from '../types';
import './AuditLogsPage.css';
import '../components/FilterBar.css';

const ROLE_OPTIONS = [
  'DEVELOPER',
  'FEDERAL_MANAGER',
  'REGIONAL_MANAGER',
  'STATION_MANAGER',
  'STATION_OPERATOR',
  'DRIVER',
  'PASSENGER',
  'SYSTEM',
  'USSD_GUEST',
];

const ENTITY_OPTIONS = [
  'Developer',
  'FederalManager',
  'RegionalManager',
  'StationManager',
  'StationOperator',
  'Driver',
  'Passenger',
  'Trip',
  'Reservation',
  'Payment',
  'Approval',
  'DriverSettlement',
  'Route',
  'Station',
  'Vehicle',
  'SystemConfig',
  'Job',
  'Service',
];

const CHANNEL_OPTIONS = ['Web', 'Mobile', 'USSD', 'WalkIn', 'System', 'Cron'];

const KNOWN_ACTIONS = [
  'ACCOUNT_LOCKOUT_CLEARED',
  'ACCOUNT_STATUS_TOGGLED',
  'APPROVE_DEPARTURE',
  'CORRIDOR_CAPACITY_REVIEWED',
  'DEMAND_SPLIT_CHECKED',
  'DEVELOPER_CONFIG_UPDATED',
  'DEVELOPER_LOGGED_IN',
  'DEVELOPER_LOGGED_OUT',
  'DEVELOPER_SEAT_LOCK_SWEEP_TRIGGERED',
  'DRIVER_SETTLEMENT_PAID',
  'FEDERAL_MANAGER_PROVISIONED',
  'FLAGGED_DEPARTURE_REVIEWED',
  'OPERATOR_SHIFT_ASSIGNED',
  'PASSENGER_LOGGED_IN',
  'PASSENGER_LOGIN_FAILED',
  'PASSENGER_REGISTERED',
  'PAYMENT_CONFIRMED',
  'PAYMENT_INITIATED',
  'PAYMENT_LATE_REFUND_PENDING',
  'PAYMENT_METHOD_BLOCKED',
  'REGIONAL_MANAGER_PROVISIONED',
  'REGIONAL_STATION_AUDITED',
  'REJECT_DEPARTURE',
  'RESERVATION_CONFIRMED',
  'RESERVATION_EXPIRED',
  'RESERVATION_HELD',
  'RESERVATION_RELEASED',
  'ROUTE_CORRIDOR_VERIFIED',
  'STATION_MANAGER_PROVISIONED',
  'SYSTEM_ADMIN_ACCOUNT_DEACTIVATED',
  'SYSTEM_ADMIN_ACCOUNT_DELETED',
  'SYSTEM_ADMIN_CREATED',
  'SYSTEM_ADMIN_PASSWORD_CHANGED',
  'TRIP_ANNOUNCED',
  'TRIP_ARRIVED',
  'TRIP_DELAY_RECORDED',
  'TRIP_DEPARTED',
  'TRIP_REQUEST_CREATED',
  'UPDATE_OFFICIAL_FARE',
  'WALKIN_RESERVATION_CREATED',
];

function getActionTone(action: string): 'blue' | 'teal' | 'red' | 'amber' {
  const upper = action.toUpperCase();
  if (
    upper.includes('FAILED') ||
    upper.includes('LOCKED') ||
    upper.includes('BLOCKED') ||
    upper.includes('FLAG') ||
    upper.includes('DELETE') ||
    upper.includes('REJECT') ||
    upper.includes('DEACTIVATED')
  ) {
    return 'red';
  }
  if (
    upper.includes('APPROVE') ||
    upper.includes('CREATED') ||
    upper.includes('PROVISION') ||
    upper.includes('PAID') ||
    upper.includes('CONFIRMED') ||
    upper.includes('UNLOCK') ||
    upper.includes('CLEARED')
  ) {
    return 'teal';
  }
  if (
    upper.includes('DEVELOPER') ||
    upper.includes('CONFIG') ||
    upper.includes('SWEEP') ||
    upper.includes('TOGGLED')
  ) {
    return 'amber';
  }
  return 'blue';
}

function ChannelIcon({ channel }: { channel: string }) {
  const lower = channel.toLowerCase();
  const common = {
    width: 14,
    height: 14,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  if (lower.includes('cron') || lower.includes('system')) {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z" />
      </svg>
    );
  }
  if (lower.includes('ussd') || lower.includes('sms') || lower.includes('mobile')) {
    return (
      <svg {...common}>
        <rect x="6" y="2" width="12" height="20" rx="2" />
        <path d="M10 18h4" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function downloadBlob(filename: string, mime: string, content: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const AUDIT_FILTERS_KEY = 'safar_admin_audit_filters_v3';

type SeverityFilter = '' | 'error' | 'warning' | 'success' | 'info';
type DatePreset = 'all' | '1h' | 'today' | '7d' | '30d' | 'custom';

interface PersistedAuditFilters {
  search: string;
  action: string;
  entityScope: string; // '', 'entity:X', 'role:X', or 'channel:X'
  severity: SeverityFilter;
  sort: 'desc' | 'asc';
  limit: number;
  from: string;
  to: string;
  preset: DatePreset;
}

const DEFAULT_AUDIT_FILTERS: PersistedAuditFilters = {
  search: '',
  action: '',
  entityScope: '',
  severity: '',
  sort: 'desc',
  limit: 25,
  from: '',
  to: '',
  preset: 'all',
};

const PRESET_LABELS: Record<DatePreset, string> = {
  all: 'All time',
  '1h': 'Last 1h',
  today: 'Today',
  '7d': 'Last 7d',
  '30d': 'Last 30d',
  custom: 'Custom',
};

export function AuditLogsPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const drawerRef = useRef<HTMLDialogElement>(null);
  const tvRef = useRef<HTMLDivElement>(null);

  const [saved] = useState<PersistedAuditFilters>(() => {
    const raw = readStorage<Partial<PersistedAuditFilters>>(AUDIT_FILTERS_KEY, {});
    return { ...DEFAULT_AUDIT_FILTERS, ...raw };
  });

  const [search, setSearch] = useState(saved.search);
  const [actionFilter, setActionFilter] = useState(saved.action);
  const [entityScope, setEntityScope] = useState(saved.entityScope);
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>(saved.severity);
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>(saved.sort);
  const [limit, setLimit] = useState<number>(saved.limit);
  const [fromDate, setFromDate] = useState(saved.from);
  const [toDate, setToDate] = useState(saved.to);
  const [datePreset, setDatePreset] = useState<DatePreset>(saved.preset);
  const [oneHourSinceIso, setOneHourSinceIso] = useState<string>(() =>
    new Date(Date.now() - 3600_000).toISOString(),
  );
  const [tvOpen, setTvOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(null);

  useEffect(() => {
    writeStorage<PersistedAuditFilters>(AUDIT_FILTERS_KEY, {
      search,
      action: actionFilter,
      entityScope,
      severity: severityFilter,
      sort: sortOrder,
      limit,
      from: fromDate,
      to: toDate,
      preset: datePreset,
    });
  }, [search, actionFilter, entityScope, severityFilter, sortOrder, limit, fromDate, toDate, datePreset]);

  useEffect(() => {
    if (!tvOpen) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        tvRef.current &&
        !tvRef.current.contains(target) &&
        !target.closest('[data-cselect-menu="true"]')
      ) {
        setTvOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [tvOpen]);

  const queryFilters = useMemo<AuditQueryFilters>(() => {
    const f: AuditQueryFilters = {
      limit,
      sort: sortOrder,
    };
    if (search.trim()) f.search = search.trim();
    if (actionFilter) f.action = actionFilter;
    if (entityScope.startsWith('entity:')) f.entityType = entityScope.slice(7);
    if (entityScope.startsWith('role:')) f.actorRole = entityScope.slice(5);
    if (entityScope.startsWith('channel:')) f.channel = entityScope.slice(8);
    if (severityFilter) f.severity = severityFilter;
    if (datePreset === '1h') {
      f.from = oneHourSinceIso;
    } else if (fromDate) {
      f.from = new Date(`${fromDate}T00:00:00.000Z`).toISOString();
    }
    if (toDate && datePreset !== '1h') {
      f.to = new Date(`${toDate}T23:59:59.999Z`).toISOString();
    }
    return f;
  }, [
    limit,
    sortOrder,
    search,
    actionFilter,
    entityScope,
    severityFilter,
    datePreset,
    oneHourSinceIso,
    fromDate,
    toDate,
  ]);

  const { data } = useQuery({
    queryKey: ['audit-logs', queryFilters],
    queryFn: () => fetchAuditLogs(queryFilters),
    refetchInterval: 1000,
    placeholderData: keepPreviousData,
  });

  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const total = data?.total ?? items.length;
  const hasMore = data?.hasMore ?? false;

  const actionOptions = useMemo(() => {
    const set = new Set<string>(KNOWN_ACTIONS);
    for (const item of items) {
      if (item.action) set.add(item.action);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const entitySelectOptions = useMemo<SelectOption[]>(
    () => [
      { value: '', label: 'All Entities' },
      ...ENTITY_OPTIONS.map((ent) => ({
        value: `entity:${ent}`,
        label: t.auditEntities[ent] ?? ent,
        group: 'Entities',
      })),
      ...ROLE_OPTIONS.map((r) => ({
        value: `role:${r}`,
        label: t.roles[r] ?? r,
        group: 'Roles',
      })),
      ...CHANNEL_OPTIONS.map((ch) => ({
        value: `channel:${ch}`,
        label: t.auditChannels[ch] ?? ch,
        group: 'Channels',
      })),
    ],
    [t.auditEntities, t.roles, t.auditChannels],
  );

  const handlePresetChange = (preset: DatePreset) => {
    setDatePreset(preset);
    const now = new Date();
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    if (preset === 'all') {
      setFromDate('');
      setToDate('');
    } else if (preset === '1h') {
      setFromDate('');
      setToDate('');
      setOneHourSinceIso(new Date(Date.now() - 3600_000).toISOString());
    } else if (preset === 'today') {
      setFromDate(fmt(now));
      setToDate(fmt(now));
    } else if (preset === '7d') {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      setFromDate(fmt(d));
      setToDate(fmt(now));
    } else if (preset === '30d') {
      const d = new Date(now);
      d.setDate(d.getDate() - 30);
      setFromDate(fmt(d));
      setToDate(fmt(now));
    }
    // For 'custom', keep existing dates and let user edit inline inside the popover.
  };

  const handleResetFilters = () => {
    setSearch('');
    setActionFilter('');
    setEntityScope('');
    setSeverityFilter('');
    setSortOrder('desc');
    setLimit(25);
    setFromDate('');
    setToDate('');
    setDatePreset('all');
  };

  const activeChips: Array<{ key: string; label: string; value: string; onClear: () => void }> = [];
  if (search.trim()) activeChips.push({ key: 'search', label: 'Search', value: search.trim(), onClear: () => setSearch('') });
  if (actionFilter) activeChips.push({ key: 'action', label: 'Action', value: t.auditActions[actionFilter] ?? actionFilter, onClear: () => setActionFilter('') });
  if (severityFilter) activeChips.push({ key: 'severity', label: 'Outcome', value: severityFilter, onClear: () => setSeverityFilter('') });
  if (entityScope) {
    const [kind, val] = entityScope.split(':');
    const prettyKind = kind === 'role' ? 'Role' : kind === 'channel' ? 'Channel' : 'Entity';
    const prettyVal =
      kind === 'role'
        ? t.roles[val ?? ''] ?? val ?? ''
        : kind === 'channel'
          ? t.auditChannels[val ?? ''] ?? val ?? ''
          : t.auditEntities[val ?? ''] ?? val ?? '';
    activeChips.push({ key: 'scope', label: prettyKind, value: prettyVal, onClear: () => setEntityScope('') });
  }
  if (datePreset !== 'all') {
    const rangeText =
      datePreset === 'custom'
        ? `${fromDate || '…'} → ${toDate || '…'}`
        : PRESET_LABELS[datePreset];
    activeChips.push({
      key: 'range',
      label: 'Time',
      value: rangeText,
      onClear: () => handlePresetChange('all'),
    });
  }

  const timeViewLabel =
    datePreset === 'custom' && (fromDate || toDate)
      ? `${fromDate || '…'}–${toDate || '…'}`
      : PRESET_LABELS[datePreset];

  const handleExportJson = () => {
    downloadBlob(
      `safar-audit-stream-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json',
      JSON.stringify(items, null, 2),
    );
  };

  const handleExportCsv = () => {
    const header = ['id', 'action', 'entityType', 'entityId', 'actorRole', 'actorId', 'channel', 'createdAt'];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = items.map((e) =>
      [e.id, e.action, e.entityType, e.entityId, e.actorRole, e.actorId, e.channel, e.createdAt]
        .map(escapeCell)
        .join(','),
    );
    downloadBlob(
      `safar-audit-stream-${new Date().toISOString().slice(0, 10)}.csv`,
      'text/csv;charset=utf-8',
      [header.join(','), ...rows].join('\n'),
    );
  };

  const openDrawer = (entry: AuditLogEntry) => {
    setSelectedEntry(entry);
    drawerRef.current?.showModal();
  };

  const hasNonDefault = activeChips.length > 0 || sortOrder !== 'desc' || limit !== 25;
  const rangeStart = items.length > 0 ? 1 : 0;

  return (
    <div className="aud-page">
      <div className="page-header">
        <div className="aud-header-left">
          <div className="aud-shield-badge" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <div>
            <h1 className="page-title">{t.audit.title}</h1>
            <p className="page-subtitle">{t.audit.subtitle}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline aud-export-btn"
            disabled={items.length === 0}
            onClick={handleExportCsv}
          >
            {t.audit.exportCsv}
          </button>
          <button
            type="button"
            className="btn btn-outline aud-export-btn"
            disabled={items.length === 0}
            onClick={handleExportJson}
          >
            {t.audit.exportJson}
          </button>
        </div>
      </div>

      {/* Bare borderless single-row filters (no background card) */}
      <div className="fb-bare-strip" aria-label="Audit Stream Filters">
        <div className="fb-bare-row">
          <div className="fb-bare-search">
            <span className="fb-input-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              id="aud-search"
              className="fb-bare-ctrl search-compact"
              style={{ width: '100%', paddingLeft: 31, paddingRight: search ? 26 : 10, cursor: 'text' }}
              placeholder="Search events & payload..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button type="button" className="fb-clear-x" onClick={() => setSearch('')}>
                ×
              </button>
            )}
          </div>

          <CustomSelect
            id="aud-action"
            ariaLabel="Action"
            compact
            inline
            searchable
            searchPlaceholder="Search actions..."
            value={actionFilter}
            onChange={setActionFilter}
            options={[
              { value: '', label: 'All Actions' },
              ...actionOptions.map((act) => ({
                value: act,
                label: t.auditActions[act] ?? act,
              })),
            ]}
          />

          <CustomSelect
            id="aud-severity"
            ariaLabel="Severity"
            compact
            inline
            value={severityFilter}
            onChange={(val) => setSeverityFilter(val as SeverityFilter)}
            options={[
              { value: '', label: 'All Outcomes' },
              { value: 'error', label: 'Errors / Failed' },
              { value: 'warning', label: 'Warnings / Config' },
              { value: 'success', label: 'Success / Paid' },
              { value: 'info', label: 'Info' },
            ]}
          />

          {/* Single combined custom dropdown: Entities + Roles + Channels */}
          <CustomSelect
            id="aud-entity"
            ariaLabel="All Entities"
            compact
            inline
            searchable
            searchPlaceholder="Search entities, roles, channels..."
            value={entityScope}
            onChange={setEntityScope}
            options={entitySelectOptions}
          />

          {/* Single combined Time & View component (presets + Custom + Sort + Rows) */}
          <div className="fb-tv-wrap" ref={tvRef}>
            <button
              type="button"
              className={`fb-tv-trigger${tvOpen || datePreset !== 'all' || sortOrder !== 'desc' || limit !== 25 ? ' active' : ''}`}
              aria-expanded={tvOpen}
              onClick={() => setTvOpen((prev) => !prev)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>
                {timeViewLabel} · {sortOrder === 'desc' ? 'Newest' : 'Oldest'} · {limit}
              </span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {tvOpen && (
              <div className="fb-tv-popover" role="dialog" aria-label="Time & View settings">
                <div className="fb-field">
                  <label htmlFor="aud-time-preset">Time Range</label>
                  <CustomSelect
                    id="aud-time-preset"
                    ariaLabel="Time Range"
                    compact
                    value={datePreset}
                    onChange={(val) => handlePresetChange(val as DatePreset)}
                    options={[
                      { value: 'all', label: 'All time' },
                      { value: '1h', label: 'Last 1 hour' },
                      { value: 'today', label: 'Today' },
                      { value: '7d', label: 'Last 7 days' },
                      { value: '30d', label: 'Last 30 days' },
                      { value: 'custom', label: 'Custom' },
                    ]}
                  />
                </div>

                {datePreset === 'custom' && (
                  <div className="fb-tv-grid">
                    <div className="fb-field">
                      <label htmlFor="aud-from">{t.audit.fromLabel}</label>
                      <input
                        id="aud-from"
                        type="date"
                        className="fb-bare-ctrl"
                        style={{ cursor: 'text', padding: '0 7px' }}
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                      />
                    </div>
                    <div className="fb-field">
                      <label htmlFor="aud-to">{t.audit.toLabel}</label>
                      <input
                        id="aud-to"
                        type="date"
                        className="fb-bare-ctrl"
                        style={{ cursor: 'text', padding: '0 7px' }}
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="fb-tv-grid">
                  <div className="fb-field">
                    <label htmlFor="aud-sort">Sort Order</label>
                    <CustomSelect
                      id="aud-sort"
                      ariaLabel="Sort Order"
                      compact
                      value={sortOrder}
                      onChange={(val) => setSortOrder(val as 'desc' | 'asc')}
                      options={[
                        { value: 'desc', label: 'Newest' },
                        { value: 'asc', label: 'Oldest' },
                      ]}
                    />
                  </div>

                  <div className="fb-field">
                    <label htmlFor="aud-limit">Rows</label>
                    <CustomSelect
                      id="aud-limit"
                      ariaLabel="Rows"
                      compact
                      value={String(limit)}
                      onChange={(val) => setLimit(Number(val))}
                      options={[
                        { value: '25', label: '25 rows' },
                        { value: '50', label: '50 rows' },
                        { value: '100', label: '100 rows' },
                      ]}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setTvOpen(false)}
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>

          {hasNonDefault && (
            <button type="button" className="fb-reset-btn" onClick={handleResetFilters}>
              {t.audit.resetBtn}
            </button>
          )}
        </div>

        {activeChips.length > 0 && (
          <div className="fb-bare-chips">
            {activeChips.map((chip) => (
              <span key={chip.key} className="fb-chip">
                <strong>{chip.label}:</strong> {chip.value}
                <button type="button" aria-label={t.audit.clearWord} onClick={chip.onClear}>
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Immutable Audit Stream Card */}
      <section className="card aud-table-card" aria-labelledby="dev-aud-cap">
        <div className="aud-table-head">
          <div id="dev-aud-cap" className="aud-table-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            <span>
              {t.audit.tableCaption} ({items.length} / {total})
            </span>
          </div>

          <span className="aud-live-pill">
            <span className="aud-live-dot" aria-hidden="true" />
            Live · 1s
          </span>
        </div>

        <div className="aud-table-scroll" tabIndex={0} role="region" aria-labelledby="dev-aud-cap">
          <table className="aud-table">
            <thead>
              <tr>
                <th>{t.audit.colId}</th>
                <th>{t.audit.colAction}</th>
                <th>{t.audit.colEntity}</th>
                <th>{t.audit.colActorRole}</th>
                <th>{t.audit.colChannel}</th>
                <th>{t.audit.colTimestamp}</th>
                <th>{t.audit.colDetail}</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 28 }}>
                    {t.audit.noEvents}
                  </td>
                </tr>
              ) : (
                items.map((e) => (
                  <tr key={e.id}>
                    <td className="aud-id">#{e.id}</td>
                    <td>
                      <span
                        className={`aud-action-pill ${getActionTone(e.action)}`}
                        title={e.action}
                      >
                        {t.auditActions[e.action] ?? e.action}
                      </span>
                    </td>
                    <td>
                      <div className="aud-entity-type" title={e.entityType}>
                        {t.auditEntities[e.entityType] ?? e.entityType}
                      </div>
                      <div className="aud-entity-id">{e.entityId}</div>
                    </td>
                    <td>
                      <span className="aud-role-pill">{t.roles[e.actorRole] ?? e.actorRole}</span>
                    </td>
                    <td>
                      <span className="aud-channel" title={e.channel}>
                        <ChannelIcon channel={e.channel} />
                        <span>{t.auditChannels[e.channel] ?? e.channel}</span>
                      </span>
                    </td>
                    <td className="mono tabular" style={{ color: 'var(--ink-secondary)', fontSize: '0.81rem' }}>
                      {new Date(e.createdAt).toLocaleString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="aud-inspect-btn"
                        onClick={() => openDrawer(e)}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        {t.audit.inspect}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="aud-table-footer">
          <span>
            {t.audit.showingPrefix} {rangeStart}–{items.length} {t.audit.ofWord} {total}{' '}
            {t.audit.entriesSuffix}
          </span>
          {hasMore && limit < 100 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setLimit((prev) => Math.min(100, prev + 25))}
            >
              Show More (+25)
            </button>
          )}
        </div>
      </section>

      <dialog ref={drawerRef} className="drawer" aria-labelledby="aud-drawer-title">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <h1 id="aud-drawer-title" style={{ fontSize: '1.15rem' }}>
            {t.audit.drawerTitle}
          </h1>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => drawerRef.current?.close()}
          >
            {t.audit.close}
          </button>
        </div>

        {selectedEntry && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card">
              <p>
                <strong>{t.audit.drawerId}:</strong> <span className="mono">#{selectedEntry.id}</span>
              </p>
              <p>
                <strong>{t.audit.drawerAction}:</strong>{' '}
                <span className="mono" title={selectedEntry.action}>
                  {t.auditActions[selectedEntry.action] ?? selectedEntry.action}
                </span>
              </p>
              <p>
                <strong>{t.audit.drawerEntity}:</strong>{' '}
                <span className="mono" title={selectedEntry.entityType}>
                  {t.auditEntities[selectedEntry.entityType] ?? selectedEntry.entityType} ({selectedEntry.entityId})
                </span>
              </p>
              <p>
                <strong>{t.audit.drawerActor}:</strong>{' '}
                <span className="mono">
                  {t.roles[selectedEntry.actorRole] ?? selectedEntry.actorRole} · {selectedEntry.actorId}
                </span>
              </p>
              <p>
                <strong>{t.audit.drawerChannel}:</strong>{' '}
                <span className="mono" title={selectedEntry.channel}>
                  {t.auditChannels[selectedEntry.channel] ?? selectedEntry.channel}
                </span>
              </p>
              <p>
                <strong>{t.audit.drawerTimestamp}:</strong>{' '}
                <span className="mono">{selectedEntry.createdAt}</span>
              </p>
            </div>

            <div>
              <h2 style={{ fontSize: '0.9rem', marginBottom: 6 }}>{t.audit.previousValue}</h2>
              <pre className="json-pre">
                {JSON.stringify(selectedEntry.oldValue ?? null, null, 2)}
              </pre>
            </div>

            <div>
              <h2 style={{ fontSize: '0.9rem', marginBottom: 6 }}>{t.audit.newValue}</h2>
              <pre className="json-pre">
                {JSON.stringify(selectedEntry.newValue ?? null, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
