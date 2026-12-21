import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FALLBACK_DIAGNOSTICS,
  FALLBACK_RUNTIME,
  fetchDiagnosticsOverview,
  fetchRuntimeTelemetry,
  triggerSeatLockSweep,
} from '../api/system.api';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  DiagnosticsOverview,
  Language,
  RuntimeTelemetry,
  TopLevelManager,
} from '../types';

interface DashboardPageProps {
  lang: Language;
  managers: TopLevelManager[];
}

export function DashboardPage({ lang, managers }: DashboardPageProps) {
  const t = TRANSLATIONS[lang];
  const [overview, setOverview] = useState<DiagnosticsOverview>(FALLBACK_DIAGNOSTICS);
  const [telemetry, setTelemetry] = useState<RuntimeTelemetry>(FALLBACK_RUNTIME);
  const [loading, setLoading] = useState(false);
  const [sweepNotice, setSweepNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([fetchDiagnosticsOverview(), fetchRuntimeTelemetry()]).then(
      ([diagRes, rtRes]) => {
        if (!cancelled) {
          setOverview(diagRes.overview);
          setTelemetry(rtRes.telemetry);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const [diagRes, rtRes] = await Promise.all([
        fetchDiagnosticsOverview(),
        fetchRuntimeTelemetry(),
      ]);
      setOverview(diagRes.overview);
      setTelemetry(rtRes.telemetry);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSweep = async () => {
    const res = await triggerSeatLockSweep();
    setSweepNotice(
      `Seat-lock sweep completed: ${res.expiredCount} stale hold(s) expired at ${new Date(
        res.executedAt,
      ).toLocaleTimeString()}.`,
    );
    await handleRefresh();
  };

  const healthyGateways = overview.gateways.filter((g) => g.status === 'Healthy').length;
  const totalAccounts = Object.values(overview.roleCounts).reduce((a, b) => a + b, 0) || 1;
  const heapPct = Math.min(
    100,
    Math.round((telemetry.memory.heapUsedMb / Math.max(1, telemetry.memory.heapTotalMb)) * 100),
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.dashboard.title}</h1>
          <p className="page-subtitle">{t.dashboard.subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={loading}
            onClick={() => void handleRefresh()}
          >
            {t.dashboard.refresh}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void handleQuickSweep()}
          >
            {t.dashboard.runSweepQuick}
          </button>
        </div>
      </div>

      {sweepNotice && (
        <div className="alert-banner alert-success" role="status">
          <span>{sweepNotice}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSweepNotice(null)}
          >
            ×
          </button>
        </div>
      )}

      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.apiStatus}</span>
            <span className="kpi-icon mono">API</span>
          </div>
          <div className="kpi-value">
            <span
              className={`badge ${
                overview.serviceStatus === 'Healthy' ? 'badge-approved' : 'badge-flagged'
              }`}
              style={{ fontSize: '0.95rem', padding: '4px 12px' }}
            >
              {overview.serviceStatus}
            </span>
          </div>
          <div className="kpi-hint mono">
            {overview.apiMetrics.totalRequests} req · {overview.apiMetrics.totalErrors} err
          </div>
        </div>

        <div className="card kpi-card amber">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.seatLockCron}</span>
            <span className="kpi-icon mono">TTL</span>
          </div>
          <div className="kpi-value tabular">{overview.config.seatLockTtlMinutes}m TTL</div>
          <div className="kpi-hint mono">
            Sweep every {overview.config.seatLockSweepIntervalSeconds}s
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.activeGateways}</span>
            <span className="kpi-icon mono">GW</span>
          </div>
          <div className="kpi-value tabular">
            {healthyGateways}/{overview.gateways.length}
          </div>
          <div className="kpi-hint">
            <Link to="/gateways" style={{ color: 'var(--safar-teal)', fontWeight: 600 }}>
              Telebirr · CBE · *842# →
            </Link>
          </div>
        </div>

        <div className="card kpi-card slate">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.activeSeatLocks}</span>
            <span className="kpi-icon mono">DB</span>
          </div>
          <div className="kpi-value tabular">{overview.activeSeatLocks}</div>
          <div className="kpi-hint mono">
            PG {telemetry.database.latencyMs}ms · {telemetry.auditLogCount} audits
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: 14 }}>
            {t.dashboard.runtimeTitle}
          </h2>
          <div style={{ display: 'grid', gap: 12, fontSize: '0.86rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Heap Memory ({telemetry.memory.heapUsedMb} / {telemetry.memory.heapTotalMb} MB)</span>
                <strong className="mono">{heapPct}%</strong>
              </div>
              <div className="meter-track">
                <div
                  className={`meter-fill ${heapPct > 85 ? 'danger' : heapPct > 70 ? 'amber' : ''}`}
                  style={{ width: `${heapPct}%` }}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              <div style={{ padding: 10, borderRadius: 8, background: '#F8FAFC', border: '1px solid var(--safar-border)' }}>
                <div style={{ fontSize: '0.74rem', color: '#64748B' }}>Node Runtime</div>
                <div className="mono" style={{ fontWeight: 700 }}>{telemetry.nodeVersion}</div>
              </div>
              <div style={{ padding: 10, borderRadius: 8, background: '#F8FAFC', border: '1px solid var(--safar-border)' }}>
                <div style={{ fontSize: '0.74rem', color: '#64748B' }}>Process RSS</div>
                <div className="mono" style={{ fontWeight: 700 }}>{telemetry.memory.rssMb} MB</div>
              </div>
              <div style={{ padding: 10, borderRadius: 8, background: '#F8FAFC', border: '1px solid var(--safar-border)' }}>
                <div style={{ fontSize: '0.74rem', color: '#64748B' }}>Rate Limit Policy</div>
                <div className="mono" style={{ fontWeight: 700 }}>
                  {telemetry.rateLimitPolicy.apiRequestsPerMinute}/min
                </div>
              </div>
              <div style={{ padding: 10, borderRadius: 8, background: '#F8FAFC', border: '1px solid var(--safar-border)' }}>
                <div style={{ fontSize: '0.74rem', color: '#64748B' }}>Uptime</div>
                <div className="mono" style={{ fontWeight: 700 }}>{telemetry.uptimeSeconds}s</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: 14 }}>
            {t.dashboard.roleDistributionTitle}
          </h2>
          <div style={{ display: 'grid', gap: 9 }}>
            {Object.entries(overview.roleCounts).map(([roleKey, count]) => {
              const pct = Math.max(4, Math.round((count / totalAccounts) * 100));
              return (
                <div key={roleKey}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span className="mono">{roleKey}</span>
                    <strong className="tabular">{count}</strong>
                  </div>
                  <div className="meter-track" style={{ height: 5 }}>
                    <div className="meter-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: 16,
        }}
      >
        <div tabIndex={0} role="region" aria-labelledby="top-acc-cap" className="table-wrapper">
          <table>
            <caption
              id="top-acc-cap"
              style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}
            >
              {t.dashboard.topAccountsTitle}
            </caption>
            <thead>
              <tr>
                <th>{t.accounts.name}</th>
                <th>{t.accounts.role}</th>
                <th>{t.accounts.region}</th>
                <th>{t.accounts.status}</th>
              </tr>
            </thead>
            <tbody>
              {managers.slice(0, 5).map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.name}</strong>
                    <div className="mono" style={{ fontSize: '0.75rem', color: '#475569' }}>
                      {m.email}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-boarding">{m.role}</span>
                  </td>
                  <td>{m.scope}</td>
                  <td>
                    <span className={`badge ${m.isActive ? 'badge-approved' : 'badge-flagged'}`}>
                      {m.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div tabIndex={0} role="region" aria-labelledby="latency-cap" className="table-wrapper">
          <table>
            <caption
              id="latency-cap"
              style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}
            >
              {t.dashboard.latencyTableTitle}
            </caption>
            <thead>
              <tr>
                <th>{t.dashboard.routeGroup}</th>
                <th>{t.dashboard.requests}</th>
                <th>{t.dashboard.errors}</th>
                <th>{t.dashboard.avgLatency}</th>
                <th>{t.dashboard.lastStatus}</th>
              </tr>
            </thead>
            <tbody>
              {overview.apiMetrics.endpoints.map((ep) => (
                <tr key={ep.routeGroup}>
                  <td className="mono">{ep.routeGroup}</td>
                  <td className="tabular">{ep.requestCount}</td>
                  <td className="tabular">{ep.errorCount}</td>
                  <td className="mono tabular">{ep.avgLatencyMs} ms</td>
                  <td>
                    <span
                      className={`badge ${
                        ep.lastStatus < 400 ? 'badge-approved' : 'badge-flagged'
                      }`}
                    >
                      {ep.lastStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
