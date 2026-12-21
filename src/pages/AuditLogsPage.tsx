import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DEV_AUDIT_PREVIEW, fetchAuditLogs } from '../api/audit.api';
import { TRANSLATIONS } from '../i18n/translations';
import type { AuditLogEntry, Language } from '../types';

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

function getActionBadgeClass(action: string): string {
  const upper = action.toUpperCase();
  if (upper.includes('FAILED') || upper.includes('LOCKED') || upper.includes('FLAG')) {
    return 'badge-flagged';
  }
  if (upper.includes('PROVISIONED') || upper.includes('APPROVED') || upper.includes('PAID')) {
    return 'badge-approved';
  }
  if (upper.includes('UPDATED') || upper.includes('UNLOCK') || upper.includes('SWEEP')) {
    return 'badge-locked';
  }
  return 'badge-boarding';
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

export function AuditLogsPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const drawerRef = useRef<HTMLDialogElement>(null);

  const [items, setItems] = useState<AuditLogEntry[]>(DEV_AUDIT_PREVIEW);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);

  const [actionFilter, setActionFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchAuditLogs({ limit: 25 }).then((res) => {
      if (!cancelled) {
        setItems(res.items);
        setNextCursor(res.nextCursor);
        setHasMore(res.hasMore);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const buildFilterPayload = (cursor?: string) => ({
    limit: 25,
    ...(cursor ? { cursor } : {}),
    ...(actionFilter.trim() ? { action: actionFilter.trim() } : {}),
    ...(roleFilter ? { actorRole: roleFilter } : {}),
    ...(entityFilter.trim() ? { entityType: entityFilter.trim() } : {}),
    ...(fromDate ? { from: new Date(`${fromDate}T00:00:00.000Z`).toISOString() } : {}),
    ...(toDate ? { to: new Date(`${toDate}T23:59:59.999Z`).toISOString() } : {}),
  });

  const handleApplyFilters = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetchAuditLogs(buildFilterPayload());
      setItems(res.items);
      setNextCursor(res.nextCursor);
      setHasMore(res.hasMore);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = async () => {
    if (!nextCursor) return;
    setLoading(true);
    try {
      const res = await fetchAuditLogs(buildFilterPayload(nextCursor));
      setItems((prev) => [...prev, ...res.items]);
      setNextCursor(res.nextCursor);
      setHasMore(res.hasMore);
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.audit.title}</h1>
          <p className="page-subtitle">{t.audit.subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={items.length === 0}
            onClick={handleExportCsv}
          >
            {t.audit.exportCsv}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            disabled={items.length === 0}
            onClick={handleExportJson}
          >
            {t.audit.exportJson}
          </button>
        </div>
      </div>

      <form className="card filter-bar" onSubmit={handleApplyFilters}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="aud-action">Action</label>
          <input
            id="aud-action"
            placeholder={t.audit.filterAction}
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="aud-role">{t.audit.filterRole}</label>
          <select
            id="aud-role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">{t.audit.allRoles}</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="aud-entity">Entity</label>
          <input
            id="aud-entity"
            placeholder={t.audit.filterEntity}
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="aud-from">From</label>
          <input
            id="aud-from"
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="aud-to">To</label>
          <input
            id="aud-to"
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {t.audit.applyFilters}
        </button>
      </form>

      <div tabIndex={0} role="region" aria-labelledby="dev-aud-cap" className="table-wrapper">
        <table>
          <caption
            id="dev-aud-cap"
            style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}
          >
            Immutable Audit Stream ({items.length})
          </caption>
          <thead>
            <tr>
              <th>ID</th>
              <th>Action</th>
              <th>Entity</th>
              <th>Actor Role</th>
              <th>Channel</th>
              <th>Timestamp</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: '#64748B', padding: 20 }}>
                  {t.audit.noEvents}
                </td>
              </tr>
            ) : (
              items.map((e) => (
                <tr key={e.id}>
                  <td className="mono">#{e.id}</td>
                  <td>
                    <span className={`badge ${getActionBadgeClass(e.action)} mono`}>
                      {e.action}
                    </span>
                  </td>
                  <td>
                    <strong>{e.entityType}</strong>
                    <div className="mono" style={{ fontSize: '0.75rem', color: '#64748B' }}>
                      {e.entityId}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-departed">{e.actorRole}</span>
                  </td>
                  <td className="mono">{e.channel}</td>
                  <td className="mono">{new Date(e.createdAt).toLocaleString()}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => openDrawer(e)}
                    >
                      {t.audit.inspect}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={loading}
            onClick={() => void handleLoadMore()}
          >
            {t.audit.loadMore}
          </button>
        </div>
      )}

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
                <strong>ID:</strong> <span className="mono">#{selectedEntry.id}</span>
              </p>
              <p>
                <strong>Action:</strong>{' '}
                <span className="mono">{selectedEntry.action}</span>
              </p>
              <p>
                <strong>Entity:</strong>{' '}
                <span className="mono">
                  {selectedEntry.entityType} ({selectedEntry.entityId})
                </span>
              </p>
              <p>
                <strong>Actor:</strong>{' '}
                <span className="mono">
                  {selectedEntry.actorRole} · {selectedEntry.actorId}
                </span>
              </p>
              <p>
                <strong>Channel:</strong>{' '}
                <span className="mono">{selectedEntry.channel}</span>
              </p>
              <p>
                <strong>Timestamp:</strong>{' '}
                <span className="mono">{selectedEntry.createdAt}</span>
              </p>
            </div>

            <div>
              <h2 style={{ fontSize: '0.9rem', marginBottom: 6 }}>Previous Value</h2>
              <pre className="json-pre">
                {JSON.stringify(selectedEntry.oldValue ?? null, null, 2)}
              </pre>
            </div>

            <div>
              <h2 style={{ fontSize: '0.9rem', marginBottom: 6 }}>New Value</h2>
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
