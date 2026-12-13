import { GATEWAYS } from '../api/system.api';

export function DashboardPage() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Diagnostics</h1>
          <p className="page-subtitle">Read-only endpoint health &amp; adapter status (no operational data tampering)</p>
        </div>
      </div>
      <div className="kpi-grid">
        <div className="card"><div className="kpi-label">API Status</div><div className="kpi-value">99.98%</div></div>
        <div className="card"><div className="kpi-label">Seat-Lock Cron</div><div className="kpi-value">Active (10m TTL)</div></div>
        <div className="card"><div className="kpi-label">Active Gateways</div><div className="kpi-value">{GATEWAYS.length}</div></div>
      </div>
    </div>
  );
}
