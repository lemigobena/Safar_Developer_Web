import { GATEWAYS } from '../api/system.api';

export function GatewayStatusPage() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">External Gateway Adapters</h1>
          <p className="page-subtitle">Mobile Money &amp; USSD (*842#) / SMS adapter diagnostics</p>
        </div>
      </div>
      <div className="kpi-grid">
        {GATEWAYS.map((g) => (
          <div key={g.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="badge badge-approved">{g.status}</span>
              <span className="mono">{g.latencyMs}ms</span>
            </div>
            <h2 style={{ fontSize: '1rem', marginBottom: 4 }}>{g.name}</h2>
            <p style={{ fontSize: '0.84rem', color: '#475569' }}>Mode: {g.mode}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
