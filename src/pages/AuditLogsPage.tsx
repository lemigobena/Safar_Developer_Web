import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DEV_AUDIT_PREVIEW, fetchAuditLogs } from '../api/audit.api';
import { readStorage, writeStorage } from '../utils/storage';
import { TRANSLATIONS } from '../i18n/translations';
import { CustomSelect } from '../components/CustomSelect';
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
];

function getActionTone(action: string): 'blue' | 'teal' | 'red' | 'amber' {
  const upper = action.toUpperCase();
  if (
    upper.includes('FAILED') ||
    upper.includes('LOCKED') ||
    upper.includes('FLAG') ||
    upper.includes('DELETE') ||
    upper.includes('REJECT')
  ) {
    return 'red';
  }
  if (upper.includes('APPROVE') || upper.includes('PROVISION') || upper.includes('PAID')) {
    return 'teal';
  }
  if (upper.includes('DEVELOPER') || upper.includes('CONFIG') || upper.includes('SWEEP')) {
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

function FilterIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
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

const AUDIT_FILTERS_KEY = 'safar_dev_audit_filters';

interface PersistedAuditFilters {
  action: string;
  role: string;
  entity: string;
  from: string;
  to: string;
  preset: 'all' | 'today' | '7d' | '30d';
}

export function AuditLogsPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const drawerRef = useRef<HTMLDialogElement>(null);

  const [savedFilters] = useState<PersistedAuditFilters>(() => {
    const raw = readStorage<Partial<PersistedAuditFilters>>(AUDIT_FILTERS_KEY, {});
    return {
      action: typeof raw.action === 'string' ? raw.action : '',
      role: typeof raw.role === 'string' ? raw.role : '',
      entity: typeof raw.entity === 'string' ? raw.entity : '',
      from: typeof raw.from === 'string' ? raw.from : '',
      to: typeof raw.to === 'string' ? raw.to : '',
      preset:
        raw.preset === 'today' || raw.preset === '7d' || raw.preset === '30d'
          ? raw.preset
          : 'all',
    };
  });

  const [items, setItems] = useState<AuditLogEntry[]>(DEV_AUDIT_PREVIEW);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);

  const [actionFilter, setActionFilter] = useState(savedFilters.action);
  const [roleFilter, setRoleFilter] = useState(savedFilters.role);
  const [entityFilter, setEntityFilter] = useState(savedFilters.entity);
  const [fromDate, setFromDate] = useState(savedFilters.from);
  const [toDate, setToDate] = useState(savedFilters.to);
  const [datePreset, setDatePreset] = useState<'all' | 'today' | '7d' | '30d'>(
    savedFilters.preset,
  );
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(null);

  useEffect(() => {
    writeStorage<PersistedAuditFilters>(AUDIT_FILTERS_KEY, {
      action: actionFilter,
      role: roleFilter,
      entity: entityFilter,
      from: fromDate,
      to: toDate,
      preset: datePreset,
    });
  }, [actionFilter, roleFilter, entityFilter, fromDate, toDate, datePreset]);

  useEffect(() => {
    let cancelled = false;
    const payload = {
      limit: 25,
      ...(savedFilters.action.trim() ? { action: savedFilters.action.trim() } : {}),
      ...(savedFilters.role ? { actorRole: savedFilters.role } : {}),
      ...(savedFilters.entity.trim() ? { entityType: savedFilters.entity.trim() } : {}),
      ...(savedFilters.from
        ? { from: new Date(`${savedFilters.from}T00:00:00.000Z`).toISOString() }
        : {}),
      ...(savedFilters.to
        ? { to: new Date(`${savedFilters.to}T23:59:59.999Z`).toISOString() }
        : {}),
    };
    void fetchAuditLogs(payload).then((res) => {
      if (!cancelled) {
        setItems(res.items);
        setNextCursor(res.nextCursor);
        setHasMore(res.hasMore);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [savedFilters]);

  const applyWithValues = async (
    next: {
      action: string;
      role: string;
      entity: string;
      from: string;
      to: string;
    },
    cursor?: string,
  ) => {
    setLoading(true);
    try {
      const payload = {
        limit: 25,
        ...(cursor ? { cursor } : {}),
        ...(next.action.trim() ? { action: next.action.trim() } : {}),
        ...(next.role ? { actorRole: next.role } : {}),
        ...(next.entity.trim() ? { entityType: next.entity.trim() } : {}),
        ...(next.from ? { from: new Date(`${next.from}T00:00:00.000Z`).toISOString() } : {}),
        ...(next.to ? { to: new Date(`${next.to}T23:59:59.999Z`).toISOString() } : {}),
      };
      const res = await fetchAuditLogs(payload);
      setItems((prev) => (cursor ? [...prev, ...res.items] : res.items));
      setNextCursor(res.nextCursor);
      setHasMore(res.hasMore);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = async (e: FormEvent) => {
    e.preventDefault();
    await applyWithValues({
      action: actionFilter,
      role: roleFilter,
      entity: entityFilter,
      from: fromDate,
      to: toDate,
    });
  };

  const handleResetFilters = async () => {
    setActionFilter('');
    setRoleFilter('');
    setEntityFilter('');
    setFromDate('');
    setToDate('');
    setDatePreset('all');
    await applyWithValues({ action: '', role: '', entity: '', from: '', to: '' });
  };

  const handlePreset = async (preset: 'all' | 'today' | '7d' | '30d') => {
    setDatePreset(preset);
    const now = new Date();
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    let nextFrom = '';
    let nextTo = '';
    if (preset === 'today') {
      nextFrom = fmt(now);
      nextTo = fmt(now);
    } else if (preset === '7d') {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      nextFrom = fmt(d);
      nextTo = fmt(now);
    } else if (preset === '30d') {
      const d = new Date(now);
      d.setDate(d.getDate() - 30);
      nextFrom = fmt(d);
      nextTo = fmt(now);
    }
    setFromDate(nextFrom);
    setToDate(nextTo);
    await applyWithValues({
      action: actionFilter,
      role: roleFilter,
      entity: entityFilter,
      from: nextFrom,
      to: nextTo,
    });
  };

  const handleLoadMore = async () => {
    if (!nextCursor) return;
    await applyWithValues(
      {
        action: actionFilter,
        role: roleFilter,
        entity: entityFilter,
        from: fromDate,
        to: toDate,
      },
      nextCursor,
    );
  };

  const activeChips: { key: string; label: string; value: string; onClear: () => void }[] = [];
  if (actionFilter.trim()) {
    activeChips.push({
      key: 'action',
      label: t.audit.actionLabel,
      value: actionFilter.trim(),
      onClear: () => {
        setActionFilter('');
        void applyWithValues({ action: '', role: roleFilter, entity: entityFilter, from: fromDate, to: toDate });
      },
    });
  }
  if (entityFilter.trim()) {
    activeChips.push({
      key: 'entity',
      label: t.audit.entityLabel,
      value: entityFilter.trim(),
      onClear: () => {
        setEntityFilter('');
        void applyWithValues({ action: actionFilter, role: roleFilter, entity: '', from: fromDate, to: toDate });
      },
    });
  }
  if (roleFilter) {
    activeChips.push({
      key: 'role',
      label: t.audit.filterRole,
      value: t.roles[roleFilter] ?? roleFilter,
      onClear: () => {
        setRoleFilter('');
        void applyWithValues({ action: actionFilter, role: '', entity: entityFilter, from: fromDate, to: toDate });
      },
    });
  }
  if (fromDate) {
    activeChips.push({
      key: 'from',
      label: t.audit.fromLabel,
      value: fromDate,
      onClear: () => {
        setFromDate('');
        setDatePreset('all');
        void applyWithValues({ action: actionFilter, role: roleFilter, entity: entityFilter, from: '', to: toDate });
      },
    });
  }
  if (toDate) {
    activeChips.push({
      key: 'to',
      label: t.audit.toLabel,
      value: toDate,
      onClear: () => {
        setToDate('');
        setDatePreset('all');
        void applyWithValues({ action: actionFilter, role: roleFilter, entity: entityFilter, from: fromDate, to: '' });
      },
    });
  }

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
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {t.audit.exportCsv}
          </button>
          <button
            type="button"
            className="btn btn-outline aud-export-btn"
            disabled={items.length === 0}
            onClick={handleExportJson}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1" />
              <path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1" />
            </svg>
            {t.audit.exportJson}
          </button>
        </div>
      </div>

      {/* Grouped Unified Filters Card */}
      <form className="card fb-card" onSubmit={handleApplyFilters}>
        <div className="fb-head">
          <div className="fb-head-left">
            <span className="fb-title">
              <FilterIcon size={14} />
              {t.audit.filtersTitle}
            </span>
            {activeChips.length > 0 && (
              <span className="fb-active-count">
                {activeChips.length} {t.audit.activeWord}
              </span>
            )}
          </div>
          <div className="fb-head-actions">
            <button
              type="button"
              className="fb-reset-btn"
              disabled={loading || activeChips.length === 0}
              onClick={() => void handleResetFilters()}
            >
              {t.audit.resetBtn}
            </button>
            <button type="submit" className="btn btn-primary fb-apply-btn" disabled={loading}>
              <FilterIcon size={13} />
              {t.audit.applyFilters}
            </button>
          </div>
        </div>

        <div className="fb-body">
          {/* Group 1: Event Criteria (Action, Entity, Actor Role together) */}
          <div className="fb-group grow">
            <div className="fb-group-head">
              <span className="fb-group-label">{t.audit.groupEvent}</span>
            </div>
            <div className="fb-fields-row cols-3">
              <div className="fb-field">
                <label htmlFor="aud-action">{t.audit.actionLabel}</label>
                <div className="fb-input-wrap">
                  <input
                    id="aud-action"
                    className={`fb-input${actionFilter ? ' has-clear' : ''}`}
                    placeholder={t.audit.filterAction}
                    value={actionFilter}
                    onChange={(e) => setActionFilter(e.target.value)}
                  />
                  {actionFilter && (
                    <button
                      type="button"
                      className="fb-clear-x"
                      aria-label={t.audit.clearWord}
                      onClick={() => setActionFilter('')}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>

              <div className="fb-field">
                <label htmlFor="aud-entity">{t.audit.entityLabel}</label>
                <div className="fb-input-wrap">
                  <input
                    id="aud-entity"
                    className={`fb-input${entityFilter ? ' has-clear' : ''}`}
                    placeholder={t.audit.filterEntity}
                    value={entityFilter}
                    onChange={(e) => setEntityFilter(e.target.value)}
                  />
                  {entityFilter && (
                    <button
                      type="button"
                      className="fb-clear-x"
                      aria-label={t.audit.clearWord}
                      onClick={() => setEntityFilter('')}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>

              <div className="fb-field">
                <label htmlFor="aud-role">{t.audit.filterRole}</label>
                <CustomSelect
                  id="aud-role"
                  ariaLabel={t.audit.filterRole}
                  compact
                  value={roleFilter}
                  onChange={setRoleFilter}
                  options={[
                    { value: '', label: t.audit.allRoles },
                    ...ROLE_OPTIONS.map((r) => ({
                      value: r,
                      label: t.roles[r] ?? r,
                    })),
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Group 2: Time Range (From, To & Quick Presets together) */}
          <div className="fb-group time">
            <div className="fb-group-head">
              <span className="fb-group-label">{t.audit.groupTime}</span>
              <div className="fb-preset-row">
                {(
                  [
                    { key: 'all', label: t.audit.presetAll },
                    { key: 'today', label: t.audit.presetToday },
                    { key: '7d', label: t.audit.preset7d },
                    { key: '30d', label: t.audit.preset30d },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    className={`fb-preset-btn${datePreset === p.key ? ' active' : ''}`}
                    onClick={() => void handlePreset(p.key)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="fb-fields-row cols-2">
              <div className="fb-field">
                <label htmlFor="aud-from">{t.audit.fromLabel}</label>
                <input
                  id="aud-from"
                  type="date"
                  className="fb-input"
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    setDatePreset('all');
                  }}
                />
              </div>

              <div className="fb-field">
                <label htmlFor="aud-to">{t.audit.toLabel}</label>
                <input
                  id="aud-to"
                  type="date"
                  className="fb-input"
                  value={toDate}
                  onChange={(e) => {
                    setToDate(e.target.value);
                    setDatePreset('all');
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {activeChips.length > 0 && (
          <div className="fb-chips-row">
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
      </form>

      {/* Immutable Audit Stream Card */}
      <section className="card aud-table-card" aria-labelledby="dev-aud-cap">
        <div className="aud-table-head">
          <div id="dev-aud-cap" className="aud-table-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            <span>
              {t.audit.tableCaption} ({items.length})
            </span>
          </div>

          <span className="aud-live-pill">
            <span className="aud-live-dot" aria-hidden="true" />
            {t.audit.liveUpdates}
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
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
            {t.audit.showingPrefix} {rangeStart}–{items.length} {t.audit.ofWord} {items.length}{' '}
            {t.audit.entriesSuffix}
          </span>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            {hasMore && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={loading}
                onClick={() => void handleLoadMore()}
              >
                {t.audit.loadMore}
              </button>
            )}
            <div className="aud-pagination" aria-label="Pagination">
              <button type="button" className="aud-page-btn" disabled aria-label="Previous page">
                ‹
              </button>
              <button type="button" className="aud-page-btn active" aria-current="page">
                1
              </button>
              <button
                type="button"
                className="aud-page-btn"
                disabled={!hasMore || loading}
                onClick={() => void handleLoadMore()}
                aria-label="Next page"
              >
                ›
              </button>
            </div>
          </div>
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
