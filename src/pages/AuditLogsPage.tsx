import { DEV_AUDIT_PREVIEW } from '../api/audit.api';

export function AuditLogsPage() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Audit Stream (Read-Only)</h1>
          <p className="page-subtitle">Immutable operational log inspection</p>
        </div>
      </div>
      <div tabIndex={0} role="region" aria-labelledby="dev-aud-cap" className="table-wrapper">
        <table>
          <caption id="dev-aud-cap" style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}>Recent Events</caption>
          <thead><tr><th>ID</th><th>Action</th><th>Actor</th><th>Timestamp</th></tr></thead>
          <tbody>
            {DEV_AUDIT_PREVIEW.map((e) => (
              <tr key={e.id}><td className="mono">#{e.id}</td><td className="mono">{e.action}</td><td>{e.actor}</td><td className="mono">{e.ts}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
